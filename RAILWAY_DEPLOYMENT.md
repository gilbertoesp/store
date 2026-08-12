# 🚂 Railway Deployment Guide

Complete guide to deploy the Import Store API to Railway for production.

## 🎯 Why Railway?

- ✅ Perfect for long-running API servers (Bun + Hono)
- ✅ Automatic SSL certificates
- ✅ Built-in monitoring and logs
- ✅ Easy GitHub integration
- ✅ Free tier available for testing
- ✅ Simple environment variable management

## 📋 Prerequisites

Before starting, ensure you have:

- [ ] Railway account (free at https://railway.app)
- [ ] GitHub repository connected to Railway
- [ ] Supabase DATABASE_URL available (from your local .env file)
- [ ] RLS policies applied to Supabase (see APPLY_RLS_NOW.md)
- [ ] Current branch pushed to GitHub

## 🚀 Deployment Steps

### Step 1: Connect GitHub Repository

1. **Go to Railway**: https://railway.app
2. **Click "New Project"** → "Deploy from GitHub repo"
3. **Authorize Railway** to access your GitHub if needed
4. **Select repository**: `gilbertoesp/store`
5. **Select branch**: `slice/epic-a-api-foundation` (or `main` if ready)

### Step 2: Configure Service Settings

**Root Directory:**
```
apps/api
```

**Build Command:**
```bash
bun install && bun run build
```

**Start Command:**
```bash
bun run start
```

### Step 3: Add Environment Variables

Go to the "Variables" tab in Railway and add:

```env
DATABASE_URL=your_database_url_from_supabase
DIRECT_URL=your_direct_url_from_supabase
PORT=3000
NODE_ENV=production
```

**Important:** 
- Get your DATABASE_URL and DIRECT_URL from your `apps/api/.env` file
- Keep your DATABASE_URL secure - never commit it to git!
- Copy the values from your local .env file (don't share them)

### Step 4: Deploy

1. Click **"Deploy"** button
2. Wait for the build to complete (2-3 minutes)
3. Railway will provide a production URL like: `https://your-app-name.up.railway.app`
4. Copy this URL for the next steps

### Step 5: Verify Deployment

Test your production API:

```bash
# Health check
curl https://your-app-name.up.railway.app/health

# Products endpoint
curl https://your-app-name.up.railway.app/products

# Create test order
curl -X POST https://your-app-name.up.railway.app/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Production Test",
    "customerPhone": "9999999999",
    "items": [
      {
        "productId": "99e24832-b257-49b6-acb0-79a93c3f7044",
        "quantity": 1
      }
    ]
  }'
```

## 📱 Step 6: Update Mobile App

### Update API URL in Mobile App

**File:** `apps/mobile/src/api.ts`

```typescript
// Change from:
const API_URL = process.env.API_URL || 'http://localhost:3000';

// To:
const API_URL = process.env.API_URL || 'https://your-app-name.up.railway.app';
```

**File:** `apps/mobile/.env`

```env
API_URL=https://your-app-name.up.railway.app
```

## 🔧 Step 7: Configure Custom Domain (Optional)

### Get a Custom Domain

1. Go to your Railway project
2. Click **"Settings"** → "Networking"
3. Click **"Generate Domain"** or add your own domain
4. Follow Railway's DNS instructions

### Update Mobile App with Custom Domain

Update the API URL to your custom domain:
```env
API_URL=https://api.yourdomain.com
```

## 📊 Step 8: Set Up Monitoring

### Enable Railway Metrics

1. Go to **"Settings"** → "Metrics"
2. Enable **"Deployments"** metrics
3. Enable **"CPU & Memory"** metrics
4. Set up alerting if desired

### Check Logs

- Go to **"Logs"** tab in Railway
- Monitor for any errors or warnings
- Check database connection logs
- Monitor API response times

## 🔄 Step 9: Continuous Deployment

Railway automatically deploys when you push to GitHub:

```bash
# Make changes locally
git add .
git commit -m "feat: update API"
git push origin slice/epic-a-api-foundation

# Railway automatically detects the push and redeploys
```

## 💰 Step 10: Upgrade to Paid (Optional)

Railway free tier includes:
- $5 free credit per month
- 512MB RAM
- Shared CPU
- 1GB storage

For production, consider upgrading:
- $20/month: 1GB RAM, dedicated CPU
- $40/month: 2GB RAM, dedicated CPU
- Custom domains included

## 🐛 Troubleshooting

### Build Fails

**Problem:** Build fails during deployment

**Solutions:**
1. Check Railway logs for specific error
2. Ensure `bun install` works locally
3. Verify build command: `bun run build`
4. Check that all dependencies are in package.json

### Database Connection Fails

**Problem:** API can't connect to Supabase

**Solutions:**
1. Verify DATABASE_URL is correct in Railway variables
2. Check Supabase project is not paused
3. Ensure RLS policies are applied
4. Test connection locally first

### App Responds Slowly

**Problem:** API has slow response times

**Solutions:**
1. Check Railway metrics for CPU/memory usage
2. Consider upgrading to a paid plan
3. Optimize database queries
4. Enable Supabase connection pooling

### Mobile App Can't Connect

**Problem:** Mobile app can't reach production API

**Solutions:**
1. Verify API_URL is correct in mobile app
2. Check Railway service is running
3. Test API URL in browser
4. Check for CORS issues

## 🎯 Production Checklist

Before going live, ensure:

- [ ] RLS policies applied to Supabase
- [ ] Railway deployment successful
- [ ] All API endpoints tested in production
- [ ] Mobile app updated with production URL
- [ ] Environment variables secured
- [ ] Monitoring enabled
- [ ] Error tracking configured (optional)
- [ ] Custom domain configured (optional)
- [ ] Backup strategy in place
- [ ] Documentation updated

## 📞 Additional Resources

- Railway Documentation: https://docs.railway.app
- Railway Pricing: https://railway.app/pricing
- Supabase Dashboard: https://supabase.com/dashboard/project/your-project-id
- RLS Setup: `apps/api/prisma/RLS_SETUP_INSTRUCTIONS.md`

## 🎉 Success!

Once deployed, your Import Store API will be:
- ✅ Live on Railway with automatic SSL
- ✅ Connected to your Supabase database
- ✅ Accessible via HTTPS URL
- ✅ Ready for mobile app integration
- ✅ Monitored with Railway metrics
- ✅ Automatically deploying on git push