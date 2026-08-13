# Import Store

A full-stack import store application with a TypeScript API and React Native mobile app implementing a complete e-commerce flow: **catalog → cart → checkout → order confirmation**.

- **Backend**: Bun + Hono + Prisma + PostgreSQL (Supabase)
- **Mobile**: Expo + React Native + TypeScript, React Navigation, Zustand

## ✨ Features

- Product catalog with loading and error states
- Product detail screen
- Cart with quantity controls, subtotals and totals
- Checkout form with validation
- Order creation via the API (stock managed transactionally)
- Order confirmation screen
- Production API deployed and configured in the mobile app

## 🚀 Quick Start

### Backend (apps/api)

```bash
cd apps/api
bun install
cp .env.example .env
# Add your Supabase DATABASE_URL to apps/api/.env
bun run prisma:generate
bun run migrate:deploy
bun run seed
bun run dev
```

The API runs at `http://localhost:3000` (health check: `GET /health`).

### Mobile (apps/mobile)

```bash
cd apps/mobile
npm install
cp .env.example .env
# Set API_URL (default points to localhost; uncomment the production URL to use Railway)
npx expo start
```

Then scan the QR code with Expo Go, or press `i`/`a` for the iOS simulator / Android emulator.

### Run everything with Docker

```bash
docker-compose up --build
```

## 🛠 Tech Stack

**Backend (`apps/api`):**
- **Runtime**: Bun
- **Framework**: Hono
- **Database**: PostgreSQL via Supabase
- **ORM**: Prisma
- **Testing**: Vitest
- **CI/CD**: GitHub Actions

**Frontend (`apps/mobile`):**
- **Framework**: Expo (React Native)
- **Language**: TypeScript (strict mode)
- **Navigation**: React Navigation (native-stack)
- **State Management**: Zustand (`cartStore`)
- **Testing**: Jest + React Native Testing Library

## 📁 Project Structure

```
import-store/
├── apps/
│   ├── api/                     # Backend API
│   │   ├── src/
│   │   │   ├── routes/          # API endpoints (products, orders)
│   │   │   ├── middleware/      # Error handling
│   │   │   ├── db/              # Prisma client
│   │   │   └── index.ts         # Server entry point
│   │   ├── prisma/
│   │   │   ├── schema.prisma    # Database schema
│   │   │   ├── seed.ts          # Sample data
│   │   │   └── rls-policies.sql # Supabase RLS policies
│   │   ├── tests/               # Unit and integration tests
│   │   ├── Dockerfile
│   │   └── package.json
│   └── mobile/                  # React Native app
│       ├── src/
│       │   ├── api.ts           # Typed API client
│       │   ├── components/      # ProductCard, CartButton
│       │   ├── navigation/      # AppNavigator + route types
│       │   ├── screens/         # Catalog, ProductDetail, Cart, Checkout, OrderConfirmation
│       │   ├── store/           # cartStore (Zustand)
│       │   └── utils/           # checkout validation
│       ├── tests/               # Jest + RNTL tests
│       └── package.json
├── .github/workflows/ci.yml     # GitHub Actions CI/CD
├── docker-compose.yml
├── AGENTS.md                    # Development guidelines
├── docs/ARCHITECTURE.md         # App architecture overview
├── initial_setup_imports.md     # Detailed setup documentation
└── roadmap_imports.md           # Development roadmap
```

## 🔧 Configuration

### Supabase Setup

1. **Create a Supabase Project** at [supabase.com](https://supabase.com) (save the database password securely).
2. **Get the connection strings** in Project Settings → Database (session mode for migrations, transaction mode for the app).
3. **Configure environment variables**:
   ```bash
   # apps/api/.env
   DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
   PORT=3000
   NODE_ENV=development
   ```
4. **Apply Row Level Security (RLS) policies** so tables are not exposed to PostgREST:
   - Run the SQL from `apps/api/prisma/rls-policies.sql` in the Supabase SQL Editor.
   - See `apps/api/prisma/RLS_SETUP_INSTRUCTIONS.md` for details.

### Mobile App Configuration

```bash
# apps/mobile/.env
EXPO_PUBLIC_API_URL=http://localhost:3000  # Local development
# EXPO_PUBLIC_API_URL=https://store-production-3bdc.up.railway.app  # Production
```

For a physical device, use your computer's LAN IP instead of `localhost`.

## ☁️ Production Deployment

- **API**: deployed to Railway at `https://store-production-3bdc.up.railway.app`
- **Database**: Supabase with RLS policies applied
- **Mobile**: configured to use the production API via `API_URL`

Deployment steps:
1. Build the API image: `cd apps/api && bun run docker:build`
2. Push to a container registry and deploy to Railway (or any host)
3. Run migrations: `bun run migrate:deploy`
4. Set `DATABASE_URL` and `DIRECT_URL` environment variables

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/products` | List all products |
| `GET` | `/products/:id` | Get a product by ID |
| `POST` | `/orders` | Create an order (validates and decrements stock) |
| `GET` | `/orders/:id` | Get an order with its items |

## 🧪 Testing

### Backend

```bash
cd apps/api
bun run test          # Unit tests (Vitest)
bun run test:watch    # Watch mode
bun run test:e2e      # E2E tests against the local test Postgres
bun run test:all      # Unit + E2E tests
```

E2E tests run real HTTP requests through the app against a real Postgres database. Start the test database first:

```bash
docker compose -f docker-compose.test.yml up -d
export DATABASE_URL="postgresql://postgres:postgres@localhost:5433/store_test"
export DIRECT_URL="postgresql://postgres:postgres@localhost:5433/store_test"
cd apps/api && bun run migrate:deploy
```

E2E tests refuse to run against non-localhost databases, so they can never touch production data.

### Mobile

```bash
cd apps/mobile
npm test            # All tests (Jest + RNTL)
npm run test:watch  # Watch mode
npm run typecheck   # TypeScript type checking
npm run test:integration  # API client tests against a live API (needs one running)
```

The mobile integration tests use real `fetch` against a running API and are guarded to only execute against localhost.

## 📋 End-to-End Checklist

Manual verification of the complete flow against the production API:

- [ ] Open the app → catalog loads 12 products from the API
- [ ] Tap a product card → product detail shows full information
- [ ] Tap **Add to Cart** → header cart badge increments
- [ ] Open the cart → items show quantity, subtotal and correct total
- [ ] Adjust quantities with `+`/`-` → total updates
- [ ] Tap **Confirm order** → checkout form with validation
- [ ] Submit empty form → validation errors shown, no order created
- [ ] Fill name/phone and submit → order confirmation with order ID and total
- [ ] Cart is empty after a successful order
- [ ] API `GET /products` and `POST /orders` behave consistently with the app

## 🐛 Troubleshooting

### Database Connection Issues

**Problem**: Prisma cannot reach Supabase (`P1001: Can't reach database server`)
- Verify `DATABASE_URL` in `.env`
- Confirm the Supabase project is active (not paused)
- Ensure the password and project ref are correct
- Run `bun run prisma:validate` and `bun run prisma:generate`

### Row Level Security (RLS) Issues

**Problem**: API returns `Permission denied for table "Order"` or Supabase warns tables are exposed
- Ensure the backend uses the service role for database operations
- Apply the policies in `apps/api/prisma/rls-policies.sql` via the Supabase SQL Editor
- See `apps/api/prisma/RLS_SETUP_INSTRUCTIONS.md`

### Docker Build Issues

**Problem**: Docker build fails (`failed to solve: executor failed running`)
- Ensure the Docker daemon is running
- Clear the Docker cache: `docker system prune -a`
- Verify the `apps/api/Dockerfile` build context

### Mobile App Network Issues

**Problem**: `Network request failed`
- Confirm the API is running (`bun run dev`) or the production URL is reachable
- Check `API_URL` in `apps/mobile/.env`
- On a physical device use your computer's LAN IP, not `localhost`

## 📚 Additional Documentation

- [AGENTS.md](./AGENTS.md) — Development guidelines and best practices
- [initial_setup_imports.md](./initial_setup_imports.md) — Detailed project setup
- [roadmap_imports.md](./roadmap_imports.md) — Development roadmap
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Production deployment guide
- [SESSION_RETROSPECTIVE.md](./SESSION_RETROSPECTIVE.md) — Session retrospective

## 🤝 Contributing

This is an open source project. Contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b slice/<slice-name>`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin slice/<slice-name>`)
5. Open a Pull Request

## 📄 License

MIT License — see LICENSE file for details

## 🙏 Acknowledgments

- Built with [Bun](https://bun.sh)
- API framework by [Hono](https://hono.dev)
- Database powered by [Supabase](https://supabase.com)
- Mobile development with [Expo](https://expo.dev)
