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
- ⚠️ Migration files not created (use db push for this setup)

## Troubleshooting

If migrations hang or timeout:
1. Use `DIRECT_URL` instead of `DATABASE_URL` in schema.prisma
2. Run `npx prisma db push` instead of `prisma migrate dev`
3. After successful push, revert schema.prisma to use `DATABASE_URL`
4. Run `npx prisma generate`

This approach works around Supabase pooler limitations with migrations.
