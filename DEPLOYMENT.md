# Deployment Guide

This guide covers deploying the Import Store application to production environments.

## Table of Contents

- [API Deployment](#api-deployment)
  - [Docker Deployment](#docker-deployment)
  - [Platform as a Service](#platform-as-a-service)
- [Mobile App Deployment](#mobile-app-deployment)
- [Environment Variables](#environment-variables)
- [Database Migration](#database-migration)
- [Monitoring and Maintenance](#monitoring-and-maintenance)

## API Deployment

### Docker Deployment

#### Prerequisites
- Docker installed on target server
- Supabase project with DATABASE_URL
- SSL certificate (recommended for production)

#### Step 1: Build the Docker Image

```bash
cd apps/api
docker build -t import-store-api:latest .
```

#### Step 2: Tag for Registry

```bash
# For Docker Hub
docker tag import-store-api:latest yourusername/import-store-api:latest

# For GitHub Container Registry
docker tag import-store-api:latest ghcr.io/yourusername/import-store-api:latest
```

#### Step 3: Push to Registry

```bash
# Docker Hub
docker push yourusername/import-store-api:latest

# GitHub Container Registry
docker push ghcr.io/yourusername/import-store-api:latest
```

#### Step 4: Deploy to Server

**Using Docker Compose:**
```bash
# On production server
git clone git@github.com:gilbertoesp/store.git
cd store

# Create production .env file
cp apps/api/.env.example apps/api/.env
# Add production DATABASE_URL and other variables

# Deploy
docker-compose up -d
```

**Using Docker directly:**
```bash
docker run -d \
  --name import-store-api \
  -p 3000:3000 \
  --env-file apps/api/.env \
  --restart unless-stopped \
  yourusername/import-store-api:latest
```

#### Step 5: Configure Reverse Proxy (Recommended)

**Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Platform as a Service

#### Railway

1. **Connect Repository**
   - Go to [railway.app](https://railway.app)
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository

2. **Configure Variables**
   - Add `DATABASE_URL` from Supabase
   - Set `PORT=3000`
   - Set `NODE_ENV=production`

3. **Deploy**
   - Railway will automatically detect the Dockerfile
   - Click "Deploy" to start the process

#### Render

1. **Create Web Service**
   - Go to [render.com](https://render.com)
   - Click "New" → "Web Service"
   - Connect your GitHub repository

2. **Configure**
   - Build Command: `cd apps/api && bun install && bun run build`
   - Start Command: `bun run start`
   - Add environment variables

3. **Deploy**
   - Render will build and deploy automatically

## Mobile App Deployment

### Expo Development Build

#### Prerequisites
- Expo account
- EAS CLI installed: `npm install -g eas-cli`
- Apple Developer account (for iOS)
- Google Play Developer account (for Android)

#### Step 1: Configure EAS

```bash
cd apps/mobile
eas build:configure
```

#### Step 2: Update app.json

```json
{
  "expo": {
    "name": "Import Store",
    "slug": "import-store",
    "version": "1.0.0",
    "extra": {
      "apiUrl": "https://your-api-domain.com"
    }
  }
}
```

#### Step 3: Build for iOS

```bash
eas build --platform ios
```

#### Step 4: Build for Android

```bash
eas build --platform android
```

#### Step 5: Submit to Stores

```bash
# iOS
eas submit --platform ios

# Android
eas submit --platform android
```

### Expo Go (Development)

For testing without app store submission:

```bash
cd apps/mobile
npx expo start
```

Scan the QR code with Expo Go app on your device.

## Environment Variables

### Production API Variables

```bash
# apps/api/.env (production)
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
PORT=3000
NODE_ENV=production
```

### Production Mobile Variables

```bash
# apps/mobile/.env (production)
API_URL=https://your-api-domain.com
```

### Security Best Practices

1. **Never commit .env files** - They're in .gitignore
2. **Use different passwords** for development and production
3. **Rotate secrets regularly** - Update DATABASE_URL periodically
4. **Use secret management** - Railway/Render provide secret management
5. **Limit database access** - Use Supabase's connection pooling

## Database Migration

### Running Migrations in Production

```bash
cd apps/api
bun run migrate:deploy
```

### Rolling Back Migrations

```bash
# Create a new migration to revert changes
bun run migrate:dev --name revert_change

# Or manually execute SQL in Supabase SQL Editor
```

### Applying Row Level Security (RLS) Policies

After database setup, apply RLS policies for security:

1. **Open Supabase SQL Editor**
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Create a new query

2. **Apply RLS Policies**
   ```bash
   # Copy contents from apps/api/prisma/rls-policies.sql
   # Paste into Supabase SQL Editor and run
   ```

3. **Verify RLS is Enabled**
   - Check that security warnings disappear from Supabase dashboard
   - Run verification queries from the SQL file

See `apps/api/prisma/RLS_SETUP_INSTRUCTIONS.md` for detailed guidance.

### Database Backups

Supabase automatically backs up your database. To create manual backups:

1. Go to Supabase Dashboard
2. Navigate to Database → Backups
3. Click "Create backup"

## Monitoring and Maintenance

### Health Checks

The API includes a health check endpoint:

```bash
curl https://your-api-domain.com/health
```

Expected response:
```json
{
  "status": "ok"
}
```

### Logging

**Docker logs:**
```bash
docker logs -f import-store-api
```

**Docker Compose logs:**
```bash
docker-compose logs -f api
```

### Performance Monitoring

Consider integrating:
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **Supabase Dashboard** - Database performance

### Updates and Maintenance

**Updating the API:**
```bash
# Pull latest changes
git pull origin main

# Rebuild Docker image
docker-compose build

# Restart services
docker-compose up -d
```

**Database Schema Changes:**
1. Create migration: `bun run migrate:dev --name new_feature`
2. Test locally
3. Deploy migration: `bun run migrate:deploy`
4. Monitor for issues

## Troubleshooting

### API Not Responding

1. Check health endpoint: `curl https://your-api-domain.com/health`
2. Review logs: `docker logs import-store-api`
3. Verify DATABASE_URL is correct
4. Check Supabase status page

### Database Connection Issues

1. Verify Supabase project is not paused
2. Check DATABASE_URL format
3. Test connection locally first
4. Review Supabase connection logs

### Mobile App Can't Connect

1. Verify API_URL is correct
2. Check API is accessible from device
3. Ensure CORS is configured
4. Test with API documentation tools

## Scaling Considerations

### Horizontal Scaling

For high traffic, consider:

1. **Load Balancer** - Use Nginx or cloud load balancer
2. **Multiple API Instances** - Run multiple Docker containers
3. **Database Pooling** - Use Supabase connection pooling
4. **Caching** - Add Redis for API response caching

### Database Scaling

Supabase handles scaling automatically:
- Connection pooling included
- Auto-scaling based on usage
- Read replicas available on paid plans

## Cost Optimization

### Supabase
- Start with free tier
- Monitor database size
- Optimize queries with indexes
- Use connection pooling

### Hosting
- Railway/Render free tiers for testing
- Scale up based on traffic
- Consider reserved instances for consistent traffic

## Security Checklist

- [ ] DATABASE_URL stored securely
- [ ] SSL/TLS enabled for API
- [ ] Environment variables not committed
- [ ] Database access restricted
- [ ] Row Level Security (RLS) enabled on all tables
- [ ] RLS policies tested and verified
- [ ] API rate limiting configured
- [ ] Regular security updates applied
- [ ] Backup strategy in place
- [ ] Monitoring and alerting configured

## Support

For issues and questions:
- GitHub Issues: [github.com/gilbertoesp/store/issues](https://github.com/gilbertoesp/store/issues)
- Documentation: [README.md](./README.md)
- AGENTS.md: Development guidelines