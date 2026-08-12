# Initial Setup — [Empresa Beauty-AI] / Junior Software Engineer
Goal: Construir un monorepo con una API en TypeScript (Bun + Hono + Prisma + PostgreSQL/Supabase) y una app móvil en React Native (Expo + TypeScript) que implementen el flujo completo de una tienda de importaciones: catálogo → carrito → checkout → confirmación de pedido.

## Por qué "tienda de importaciones"

Dominio simple y sin ambigüedad de negocio: productos con origen, precio, stock. No requiere lógica de recomendación ni IA — el foco está 100% en los fundamentos que pide la oferta: CRUD relacional, endpoints REST, pantallas móviles, pruebas, migraciones, deploy. Cero distracción de dominio complejo.

## Stack objetivo

**Backend (`apps/api`):**
- Bun como runtime
- Hono como framework web (ligero, nativo de Bun)
- Prisma ORM
- PostgreSQL vía Supabase
- Vitest para tests unitarios e integración

**Frontend (`apps/mobile`):**
- Expo (managed workflow) — mínimas dependencias nativas, sin configuración de Xcode/Android Studio para arrancar
- TypeScript
- React Navigation (native-stack) para navegación
- Zustand para el estado del carrito (mínimo boilerplate frente a Redux)
- React Native Testing Library para tests de componentes

**Sin integración de terceros por ahora** (Shopify/Meta quedan fuera del alcance de este demo — se documenta como "próximo paso" en el README si se quiere extender).

## Arquitectura propuesta

Monorepo simple, sin tooling de monorepo (sin Turborepo/Nx) — dos carpetas hermanas, cada una con su propio `package.json` y ciclo de vida independiente. Esto reduce la superficie de dependencias, consistente con la recomendación de "minimal project dependencies".

```mermaid
graph TD
    Mobile[App Expo / React Native] -->|fetch REST| API[API Bun + Hono]
    API --> Prisma[Prisma Client]
    Prisma --> DB[(PostgreSQL / Supabase)]
    Mobile --> Cart[Zustand: estado local del carrito]
```

**Estructura de carpetas:**

```
import-store/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── routes/
│   │   │   │   ├── products.route.ts
│   │   │   │   └── orders.route.ts
│   │   │   ├── db/
│   │   │   │   └── prisma.ts
│   │   │   ├── middleware/
│   │   │   │   └── errorHandler.ts
│   │   │   └── index.ts
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   ├── seed.ts
│   │   │   └── migrations/
│   │   ├── tests/
│   │   │   ├── unit/
│   │   │   └── integration/
│   │   ├── Dockerfile
│   │   └── package.json
│   └── mobile/
│       ├── src/
│       │   ├── screens/
│       │   │   ├── CatalogScreen.tsx
│       │   │   ├── ProductDetailScreen.tsx
│       │   │   ├── CartScreen.tsx
│       │   │   ├── CheckoutScreen.tsx
│       │   │   └── OrderConfirmationScreen.tsx
│       │   ├── components/
│       │   │   └── ProductCard.tsx
│       │   ├── store/
│       │   │   └── cartStore.ts
│       │   ├── api/
│       │   │   └── client.ts
│       │   └── navigation/
│       │       └── AppNavigator.tsx
│       ├── App.tsx
│       └── package.json
├── .github/
│   └── workflows/
│       └── ci.yml
└── README.md
```

## Modelo de datos (Prisma)

```prisma
model Product {
  id             String   @id @default(uuid())
  name           String
  description    String
  originCountry  String
  category       String
  price          Decimal
  stock          Int
  imageUrl       String
  createdAt      DateTime @default(now())
  orderItems     OrderItem[]
}

model Order {
  id            String      @id @default(uuid())
  customerName  String
  customerPhone String
  status        String      @default("pending")
  total         Decimal
  createdAt     DateTime    @default(now())
  items         OrderItem[]
}

model OrderItem {
  id        String  @id @default(uuid())
  orderId   String
  productId String
  quantity  Int
  unitPrice Decimal
  order     Order   @relation(fields: [orderId], references: [id])
  product   Product @relation(fields: [productId], references: [id])
}
```

## Restricciones fijas

- **Docker:** solo la API se dockeriza (Dockerfile multi-stage). La app móvil no corre en contenedor — se ejecuta con Expo Go o simulador.
- **GitHub:** repo público. `main` protegida, cada slice del roadmap = un branch (`slice/a1-scaffold-api`) + un PR individual. Esto genera un historial de commits granular y fácil de revisar — justo lo que pide la oferta ("participate actively in code review").
- **TDD:** cada slice que toca lógica (servicios, stores, endpoints) escribe el test antes o junto con el código, nunca como afterthought.
- **Clean Code:** separación estricta ruta → lógica → acceso a datos en la API; componente → hook/store → pantalla en el móvil. Sin lógica de negocio dentro de un componente visual.
- **Checkout sin pasarela de pago real:** el pedido se crea con `status: "pending"` — simula el flujo real de una tienda de importaciones que confirma el pago por WhatsApp/transferencia, sin necesidad de integrar Stripe en este alcance.

## Primer entregable ejecutable

Tras el primer bloque de slices: `GET /products` responde con productos reales desde PostgreSQL vía Prisma, corriendo con `bun run dev`, verificable con `curl` o Postman — sin necesidad de tener la app móvil lista todavía.

## Decisiones abiertas

- Nombre público del repo.
- Si se agrega Sentry o se documenta solo como "próximo paso" (se decide en el último slice si el tiempo lo permite).
- Si se extiende luego con una integración real (pasarela de pago o tipo de cambio) — queda fuera de este alcance pero mencionado en el README como roadmap futuro.
