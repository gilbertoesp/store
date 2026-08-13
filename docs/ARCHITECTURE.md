# Architecture Overview

Import store monorepo implementing a complete purchase flow: catalog → cart → checkout → order confirmation.

Two independent apps with no shared tooling — each has its own `package.json`, dependencies, and test setup:

- **`apps/api`** — TypeScript API (Bun runtime, Hono framework, Prisma ORM, PostgreSQL via Supabase)
- **`apps/mobile`** — React Native app (Expo, TypeScript, React Navigation, Zustand)

## System Scheme

```
┌────────────────────────── apps/mobile (Expo / React Native) ─────────────────────────┐
│                                                                                      │
│  Navigation (react-navigation native-stack)                                          │
│  ┌────────────┐  ┌────────────────┐  ┌──────────┐  ┌──────────┐  ┌─────────────────┐ │
│  │ Catalog    │→ │ ProductDetail  │→ │ Cart     │→ │ Checkout │→ │ OrderConfirmation│ │
│  │ (List)     │  │                │  │          │  │          │  │ (read-only)      │ │
│  └─────▲──────┘  └────────────────┘  └──────────┘  └──────────┘  └─────────────────┘ │
│        │ headerRight: CartButton (badge = item count)                                │
│                                                                                      │
│  Components:  ProductCard ──→ CartButton                                            │
│  State:       cartStore (Zustand)  items[]. add/remove/updateQuantity/getTotal/clear │
│  Utils:       checkout.ts  validateCheckout / isValidCheckout (name + phone)         │
│  API client:  ApiClient (src/api.ts)  fetch-based, EXPO_PUBLIC_API_URL (prod fallback)│
│               .getProducts() .getProduct(id) .createOrder(order) .getOrder(id)       │
│                                                                                      │
│  Screens ──►  catalog = fetch products → ProductCard grid/list                       │
│               productDetail = fetch by id → add-to-cart (+badge updates)             │
│               cart = list + quantity steppers + total → "Confirm order"              │
│               checkout = form (name/phone) + validation → POST /orders → navigate    │
│               confirmation = orderId + total → "Back to Catalog" (clears cart)       │
└──────────────────────────────────────────┬───────────────────────────────────────────┘
                                           │ HTTP/JSON (localhost:3000 dev / Railway prod)
┌──────────────────────────── apps/api (Bun + Hono + Prisma) ──────────────────────────┐
│  src/index.ts ── boot Bun.serve                                                     │
│  src/app.ts ──── createApp(): app.onError(errorHandler)                              │
│                 /health       GET  → 200 { status: "ok" }                           │
│                 /products     GET  → list all                                       │
│                 /products/:id GET  → one or 404 { error }                           │
│                 /orders       POST → create (201) or 400/404 { error }              │
│                 /orders/:id   GET  → order + items + product (or 404)               │
│  routes ──► thin HTTP layer: parse body, validate shape, map errors → status codes   │
│  services ──► order.service.ts: createOrder() — domain errors (OrderValidationError, │
│               ProductNotFoundError, InsufficientStockError), prisma.$transaction     │
│               (stock decrement + order creation, rollback on failure), no business   │
│               logic in routes                                                        │
│  middleware ──► errorHandler.ts: app.onError → JSON { error } + correct status       │
│  db ──► prisma.ts: single Prisma client instance                                     │
└──────────────────────────────┬──────────────────────────────────────────────────────┘
                               │ Prisma ORM
                    ┌──────────▼──────────┐
                    │      PostgreSQL     │  prod: Supabase
                    │                     │  test: Docker postgres:16 (:5433)
                    │  Product ──┐        │
                    │           OrderItem │
                    │  Order ────┘        │
                    └─────────────────────┘
```

## Monorepo Layout

```
importaciones/
├── apps/
│   ├── api/
│   │   └── src/
│   │       ├── index.ts                # Boots Bun.serve on createApp()
│   │       ├── app.ts                  # Hono app factory (testable via app.request())
│   │       ├── db/prisma.ts            # Single Prisma client instance
│   │       ├── middleware/errorHandler.ts
│   │       ├── routes/products.route.ts
│   │       ├── routes/orders.route.ts
│   │       └── services/order.service.ts
│   └── mobile/
│       └── src/
│           ├── api.ts                  # ApiClient + types + singleton
│           ├── components/             # ProductCard, CartButton
│           ├── navigation/             # AppNavigator, RootStackParamList types
│           ├── screens/                # Catalog, ProductDetail, Cart, Checkout, OrderConfirmation
│           ├── store/cartStore.ts      # Zustand cart state
│           └── utils/checkout.ts       # Checkout form validation
├── .github/workflows/ci.yml            # Full CI: api, mobile, integration, docker, smoke
└── docker-compose.test.yml             # Test Postgres for E2E/integration tests
```

## API Surface

| Method | Endpoint         | Success                 | Errors                                             |
|--------|------------------|-------------------------|----------------------------------------------------|
| GET    | `/health`        | `200 { status: "ok" }`  | —                                                  |
| GET    | `/products`      | `200 Product[]`         | —                                                  |
| GET    | `/products/:id`  | `200 Product`           | `404 { error }`                                    |
| POST   | `/orders`        | `201 Order`             | `400` invalid body / empty items / invalid item / insufficient stock; `404` unknown product |
| GET    | `/orders/:id`    | `200 Order` (+ items → product) | `404 { error }`                            |

Errors use a consistent `{ error: string }` JSON body. Business errors are mapped to status codes in the route layer; uncaught errors go through `app.onError` (500).

## Data Model

```prisma
model Product {
  id            String      @id @default(uuid())
  name          String
  description   String
  originCountry String
  category      String
  price         Decimal     @db.Decimal(10, 2)
  stock         Int
  imageUrl      String
  createdAt     DateTime    @default(now())
  orderItems    OrderItem[]
}

model Order {
  id            String      @id @default(uuid())
  customerName  String
  customerPhone String
  status        String      @default("pending")
  total         Decimal     @db.Decimal(10, 2)
  createdAt     DateTime    @default(now())
  items         OrderItem[]
}

model OrderItem {
  id        String  @id @default(uuid())
  orderId   String
  productId String
  quantity  Int
  unitPrice Decimal @db.Decimal(10, 2)
  order     Order   @relation(fields: [orderId], references: [id])
  product   Product @relation(fields: [productId], references: [id])
}
```

## Key Behaviors & Gotchas

- **Decimal prices are strings**: Prisma `Decimal` fields serialize to JSON strings (e.g. `"89.99"`). The cart computes totals with `parseFloat` (cartStore.ts:50).
- **Transactional order creation**: `createOrder` uses `prisma.$transaction` — stock decrement + order/items persist together and roll back on failure (e.g. insufficient stock leaves stock untouched).
- **Checkout simulates payment**: orders are created with `status: "pending"`; no real payment integration.
- **Error handler must be wired via `app.onError`**: `app.use('*', middleware)` does not catch errors thrown in handlers — Hono's default `onError` intercepts them. The app uses `app.onError(errorHandler)` (app.ts:9).
- **`EXPO_PUBLIC_API_URL`**: only variables with the `EXPO_PUBLIC_` prefix are inlined by Expo. `src/api.ts` falls back to the production Railway URL when unset.

## Layered Testing

| Layer                       | Command               | What it covers                                                        |
|-----------------------------|-----------------------|-----------------------------------------------------------------------|
| API unit (Vitest)           | `bun run test`        | Services, validation, error handler                                   |
| API E2E (Vitest)            | `bun run test:e2e`    | Real HTTP via `createApp()` against test Postgres — totals, stock decrement, 400/404 paths, transaction rollback |
| Mobile unit (Jest + RNTL)   | `npm test`            | Screens, components, Zustand store, API client (mocked HTTP)          |
| Mobile integration (Jest)   | `npm run test:integration` | Real `fetch` against a live API — guarded to localhost only       |
| CI (GitHub Actions)         | `ci.yml`              | Postgres-backed API, mobile, live-API integration, Docker, prod smoke |

Guards:
- E2E tests refuse to run against non-localhost `DATABASE_URL` (production data protected).
- Mobile integration tests skip unless the target API is localhost.

Dev URLs: API `http://localhost:3000` (test Postgres on `:5433`), Metro `http://localhost:8081`. Production API: `https://store-production-3bdc.up.railway.app`.

## Further Reading

- `README.md` — project overview, setup, E2E checklist
- `AGENTS.md` — commands, conventions, testing strategy
