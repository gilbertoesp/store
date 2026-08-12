# 🚨 CRITICAL: Apply RLS Policies Before Going Live

## ⚠️ SECURITY WARNING - MUST FIX BEFORE DEPLOYMENT

Your Supabase project has a critical security warning:
```
public.Order is exposed to PostgREST but RLS is not enabled
```

**This means anyone with Data API access can read/write ALL orders - this is a security vulnerability that must be fixed before going live.**

## 🚀 Quick Steps to Fix (5 minutes)

### 1. Open Supabase SQL Editor
- **Direct Link**: https://supabase.com/dashboard/project/your-project-id/sql/new
- Or: Go to https://supabase.com/dashboard → Select your project → SQL Editor → New Query

### 2. Apply RLS Policies
- Open file: `apps/api/prisma/rls-policies.sql`
- Copy the entire contents (Ctrl+A, Ctrl+C)
- Paste into Supabase SQL Editor (Ctrl+V)
- Click: "Run" button

### 3. Verify the Fix
- The security warning should disappear from Supabase dashboard
- Check that RLS is enabled on Order, Product, and OrderItem tables
- Test that your API still works correctly

## ✅ What This Does

- Enables Row Level Security on all your database tables
- Fixes the Supabase security warning
- Allows authenticated users to manage data (development-friendly setup)
- Grants service role full access for your backend API
- Makes your database secure for production deployment

## 🎯 After Applying RLS

Once you've applied the RLS policies:
1. Test your local API: `curl http://localhost:3000/health`
2. Verify products endpoint still works: `curl http://localhost:3000/products`
3. Check Supabase dashboard - security warning should be gone
4. Then proceed with Railway deployment

## 📚 Need Help?

- Detailed guide: `apps/api/prisma/RLS_SETUP_INSTRUCTIONS.md`
- RLS documentation: `apps/api/prisma/README.md`
- Troubleshooting: `README.md` (Troubleshooting section)

## 🚦 Deployment Status

**RLS Status:** ⏳ PENDING YOUR ACTION
**Railway Deployment:** Ready after RLS is applied
**Go Live:** Blocked until RLS is fixed