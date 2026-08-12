# Prisma Database Setup

## Database Schema

This project uses Prisma ORM with PostgreSQL via Supabase. The schema includes:

- **Product**: Import products with details like name, description, origin country, category, price, stock, and image URL
- **Order**: Customer orders with customer details, status, and total amount
- **OrderItem**: Line items connecting orders to products with quantity and unit price

## Connection Strings

The project uses two different connection strings for different purposes:

### DATABASE_URL (Application Runtime)
- Uses transaction mode pooler (port 6543)
- Configured with `pgbouncer=true`
- Used by the application at runtime
- Format: `postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true`

### DIRECT_URL (Migrations)
- Uses session mode pooler (port 5432)
- Direct connection without pgbouncer
- Required for running Prisma migrations
- Format: `postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres`

## Running Migrations

### For Development (db push)
When the database is empty or you want to sync schema without migration history:

```bash
# Temporarily update schema.prisma to use DIRECT_URL
# Then run:
npx prisma db push
```

### For Production (migrate deploy)
When you have proper migration files:

```bash
npx prisma migrate deploy
```

## Seeding the Database

To populate the database with sample products:

```bash
bun run seed
```

This will add 12 sample products from various countries and categories.

## Regenerating Prisma Client

After schema changes, regenerate the Prisma Client:

```bash
npx prisma generate
```

## Current Status

- ✅ Database schema deployed to Supabase using `prisma db push`
- ✅ Database seeded with 12 sample products
- ✅ Prisma Client generated
- ✅ Development server tested and running successfully
- ✅ RLS policies created in `rls-policies.sql` (ready to apply)
- ⚠️ Migration files not created (use db push for this setup)
- ⚠️ RLS policies need to be applied via Supabase SQL Editor

## Row Level Security (RLS)

Supabase detected that the `Order` table is exposed to PostgREST without RLS enabled, which is a security vulnerability. We've created RLS policies to fix this.

### Applying RLS Policies

1. **Open Supabase SQL Editor**
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Create a new query

2. **Run the RLS Policies File**
   - Open `apps/api/prisma/rls-policies.sql`
   - Copy the entire contents
   - Paste into Supabase SQL Editor
   - Click "Run" to execute

3. **Verify RLS is Enabled**
   - The security warning should disappear from Supabase dashboard
   - Run the verification queries at the bottom of the SQL file
   - Check that RLS is enabled on all tables

### Current RLS Configuration

**Development Setup (Current):**
- Authenticated users can manage all orders, products, and order items
- Service role has full access for backend API operations
- This enables RLS (fixing the security warning) but doesn't restrict user access yet

**Production Setup (Recommended):**
- Uncomment the user-specific policies in `rls-policies.sql`
- Ensure proper user authentication is implemented
- Add a userId field to Order table if not using customerPhone as identifier
- Test thoroughly with multiple users to verify data isolation

### RLS Policy Details

The policies are designed with three approaches:

1. **Approach 1**: Using customerPhone as user identifier (Supabase Auth)
2. **Approach 2**: Using a dedicated userId field (recommended for production)
3. **Approach 3**: Current development setup (authenticated users can manage all data)

Choose the appropriate approach based on your authentication setup and uncomment the corresponding policies in the SQL file.

## Troubleshooting

If migrations hang or timeout:
1. Use `DIRECT_URL` instead of `DATABASE_URL` in schema.prisma
2. Run `npx prisma db push` instead of `prisma migrate dev`
3. After successful push, revert schema.prisma to use `DATABASE_URL`
4. Run `npx prisma generate`

This approach works around Supabase pooler limitations with migrations.

If RLS policies cause API errors:
1. Check that your authentication is properly configured
2. Verify the service role key is used for backend API operations
3. Test policies with different user roles in Supabase dashboard
4. Temporarily disable RLS for testing: `ALTER TABLE "table_name" DISABLE ROW LEVEL SECURITY`
