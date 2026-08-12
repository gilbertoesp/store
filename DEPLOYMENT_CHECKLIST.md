# 🚀 Production Deployment Checklist

## 🔒 Step 1: Apply RLS Policies (CRITICAL - Do Before Deployment)

**⚠️ SECURITY WARNING MUST BE FIXED BEFORE GOING LIVE**

1. Open Supabase SQL Editor: https://supabase.com/dashboard/project/your-project-id/sql/new
2. Copy contents from: `apps/api/prisma/rls-policies.sql`
3. Paste and run the SQL
4. Verify security warning disappears from Supabase dashboard

**Current RLS Status:** ⏳ PENDING YOUR ACTION

## 🚂 Step 2: Railway Deployment Setup

### Prerequisites
- [ ] Railway account: https://railway.app
- [ ] GitHub repository connected
- [ ] Supabase DATABASE_URL ready (from your local .env file)
- [ ] RLS policies applied to Supabase

### Deployment Steps

1. **Connect GitHub Repository**
   - Go to https://railway.app
   - Click "New Project" → "Deploy from GitHub repo"
   - Select: `gilbertoesp/store`
   - Select branch: `slice/epic-a-api-foundation` (or `main` if merged)

2. **Configure Service**
   - Root directory: `apps/api`
   - Build Command: `bun install && bun run build`
   - Start Command: `bun run start`

3. **Add Environment Variables**
   ```
   DATABASE_URL=your_database_url_from_local_env
   DIRECT_URL=your_direct_url_from_local_env
   PORT=3000
   NODE_ENV=production
   ```

   **Note:** Copy the values from your `apps/api/.env` file

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Railway will provide a production URL

## 📱 Step 3: Update Mobile App

1. **Update API URL**
   - File: `apps/mobile/src/api.ts`
   - Change: `const API_URL = process.env.API_URL || 'https://your-railway-url.railway.app';`

2. **Add Environment Variable**
   - File: `apps/mobile/.env`
   - Add: `API_URL=https://your-railway-url.railway.app`

## 🧪 Step 4: Test Production

1. **Test API Health**
   ```bash
   curl https://your-railway-url.railway.app/health
   ```

2. **Test Products Endpoint**
   ```bash
   curl https://your-railway-url.railway.app/products
   ```

3. **Test Orders Endpoint**
   ```bash
   curl -X POST https://your-railway-url.railway.app/orders \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Test","customerPhone":"123","items":[]}'
   ```

## 📊 Step 5: Monitor and Verify

- [ ] Check Railway logs for errors
- [ ] Verify Supabase connection is stable
- [ ] Test mobile app can connect to production API
- [ ] Monitor API response times
- [ ] Check error rates

## 🎯 Step 6: Finalize

- [ ] Update README.md with production URL
- [ ] Update DEPLOYMENT.md with Railway-specific notes
- [ ] Commit and push any configuration changes
- [ ] Set up Railway monitoring/alerts
- [ ] Configure custom domain (optional)

## 🚨 Critical Security Notes

- ⚠️ **RLS MUST BE APPLIED** before public access
- ⚠️ **Never commit real DATABASE_URL** to git
- ⚠️ **Use Railway's environment variables** for secrets
- ⚠️ **Enable Railway's metrics** for monitoring
- ⚠️ **Set up error tracking** (Sentry, etc.)

## 📞 Support Links

- Railway Docs: https://docs.railway.app
- Supabase Dashboard: https://supabase.com/dashboard/project/your-project-id
- RLS Instructions: `apps/api/prisma/RLS_SETUP_INSTRUCTIONS.md`