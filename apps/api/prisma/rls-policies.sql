-- Row Level Security (RLS) Policies for Import Store
-- This file contains SQL commands to enable RLS and create security policies
-- Run these commands in Supabase SQL Editor to fix the security warning

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on Order table
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;

-- Enable RLS on Product table (for consistency and security)
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- ORDER TABLE POLICIES
-- ============================================================================

-- IMPORTANT: Choose one of the following approaches based on your authentication setup

-- APPROACH 1: If using Supabase Auth with customerPhone as user identifier
-- Uncomment these policies if customerPhone contains the user's phone/ID:
/*
CREATE POLICY "Users can view own orders"
ON "Order" FOR SELECT
USING (auth.uid()::text = customerPhone);

CREATE POLICY "Users can create own orders"
ON "Order" FOR INSERT
WITH CHECK (auth.uid()::text = customerPhone);

CREATE POLICY "Users can update own orders"
ON "Order" FOR UPDATE
USING (auth.uid()::text = customerPhone)
WITH CHECK (auth.uid()::text = customerPhone);
*/

-- APPROACH 2: If using a different user identifier (e.g., userId field)
-- You would need to add a userId field to the Order table first:
-- ALTER TABLE "Order" ADD COLUMN userId TEXT;
/*
CREATE POLICY "Users can view own orders"
ON "Order" FOR SELECT
USING (auth.uid()::text = userId);

CREATE POLICY "Users can create own orders"
ON "Order" FOR INSERT
WITH CHECK (auth.uid()::text = userId);

CREATE POLICY "Users can update own orders"
ON "Order" FOR UPDATE
USING (auth.uid()::text = userId)
WITH CHECK (auth.uid()::text = userId);
*/

-- APPROACH 3: For current development/testing without full auth integration
-- Allow authenticated users to manage all orders (less secure but functional)
CREATE POLICY "Authenticated users can manage orders"
ON "Order" FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- Policy: Service role can manage all orders
-- This allows the backend API (using service role key) to access all orders
CREATE POLICY "Service role can manage all orders"
ON "Order" FOR ALL
USING (auth.role() = 'service_role')
WITH CHECK (auth.role() = 'service_role');

-- ============================================================================
-- PRODUCT TABLE POLICIES
-- ============================================================================

-- For development: Allow authenticated users to view products
CREATE POLICY "Authenticated users can view products"
ON "Product" FOR SELECT
USING (auth.role() = 'authenticated');

-- For production with public catalog (uncomment for public access):
-- CREATE POLICY "Anonymous users can view products"
-- ON "Product" FOR SELECT
-- USING (true);

-- Policy: Service role can manage products
CREATE POLICY "Service role can manage products"
ON "Product" FOR ALL
USING (auth.role() = 'service_role')
WITH CHECK (auth.role() = 'service_role');

-- ============================================================================
-- ORDERITEM TABLE POLICIES
-- ============================================================================

-- Enable RLS on OrderItem table
ALTER TABLE "OrderItem" ENABLE ROW LEVEL SECURITY;

-- For development: Allow authenticated users to manage order items
CREATE POLICY "Authenticated users can manage order items"
ON "OrderItem" FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- For production with proper user isolation (uncomment and modify based on auth):
/*
CREATE POLICY "Users can view own order items"
ON "OrderItem" FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM "Order"
    WHERE "Order".id = OrderItem.orderId
    AND auth.uid()::text = "Order".customerPhone -- or userId, depending on your setup
  )
);

CREATE POLICY "Users can create order items for own orders"
ON "OrderItem" FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM "Order"
    WHERE "Order".id = OrderItem.orderId
    AND auth.uid()::text = "Order".customerPhone -- or userId, depending on your setup
  )
);
*/

-- Policy: Service role can manage all order items
CREATE POLICY "Service role can manage all order items"
ON "OrderItem" FOR ALL
USING (auth.role() = 'service_role')
WITH CHECK (auth.role() = 'service_role');

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Check if RLS is enabled on tables
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('Order', 'Product', 'OrderItem');

-- View all RLS policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('Order', 'Product', 'OrderItem')
ORDER BY tablename, policyname;

-- ============================================================================
-- NOTES
-- ============================================================================

-- IMPORTANT: The current policies are configured for DEVELOPMENT/TESTING:
-- - Authenticated users can manage all orders, products, and order items
-- - Service role has full access for backend API operations
-- - This enables RLS (fixing the security warning) but doesn't restrict user access yet

-- FOR PRODUCTION SECURITY:
-- 1. Uncomment the user-specific policies in APPROACH 1 or 2 above
-- 2. Ensure proper user authentication is implemented
-- 3. Add a userId field to Order table if not using customerPhone as identifier
-- 4. Test thoroughly with multiple users to verify data isolation

-- To test these policies:
-- 1. Run this entire SQL file in Supabase SQL Editor
-- 2. Verify the security warning disappears in Supabase dashboard
-- 3. Test API endpoints with different authenticated users
-- 4. Verify service role can still access all data

-- To modify or remove policies:
-- DROP POLICY "policy_name" ON "table_name";
-- ALTER POLICY "policy_name" ON "table_name" TO ...;

-- To disable RLS (not recommended for production):
-- ALTER TABLE "table_name" DISABLE ROW LEVEL SECURITY;