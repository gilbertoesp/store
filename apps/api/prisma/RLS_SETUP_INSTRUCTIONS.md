# RLS Setup Instructions

## Quick Setup Guide

### Step 1: Open Supabase SQL Editor
1. Go to https://supabase.com/dashboard
2. Select your project: `ijaoxjrmlolocibxgovd`
3. Navigate to SQL Editor in the left sidebar
4. Click "New Query"

### Step 2: Apply RLS Policies
1. Open the file: `apps/api/prisma/rls-policies.sql`
2. Copy the entire contents of the file
3. Paste into the Supabase SQL Editor
4. Click "Run" to execute the SQL commands

### Step 3: Verify RLS is Working
1. Check that the security warning disappears from Supabase dashboard
2. The verification queries at the bottom of the SQL file should show:
   - RLS enabled on Order, Product, and OrderItem tables
   - Policies created for each table
3. Test your API endpoints to ensure they still work correctly

## What This Does

The RLS policies will:
- ✅ Enable Row Level Security on Order, Product, and OrderItem tables
- ✅ Fix the Supabase security warning about exposed tables
- ✅ Allow authenticated users to manage data (current development setup)
- ✅ Grant service role full access for backend API operations

## Current vs Production Setup

**Current (Development):**
- All authenticated users can manage all data
- Suitable for testing and development
- Not recommended for production use

**Production (Recommended):**
- Uncomment user-specific policies in the SQL file
- Users can only access their own data
- Requires proper authentication implementation
- See comments in `rls-policies.sql` for details

## Troubleshooting

**If API stops working after applying RLS:**
- Check that your backend uses the service role key
- Verify authentication is properly configured
- Test with service role credentials

**If you need to remove RLS temporarily:**
```sql
ALTER TABLE "Order" DISABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" DISABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderItem" DISABLE ROW LEVEL SECURITY;
```

**If you need to remove specific policies:**
```sql
DROP POLICY "policy_name" ON "table_name";
```

## Next Steps

After applying RLS policies:
1. Test your API endpoints thoroughly
2. Verify data access works as expected
3. Consider implementing proper user authentication for production
4. Update to user-specific policies when ready for production deployment