# Import Store

A monorepo with a TypeScript API and React Native mobile app implementing a complete import store flow: catalog → cart → checkout → order confirmation.

## Tech Stack

**Backend (`apps/api`):**
- Bun runtime
- Hono web framework
- Prisma ORM
- PostgreSQL via Supabase
- Vitest for testing

**Frontend (`apps/mobile`):**
- Expo (managed workflow)
- TypeScript
- React Navigation (native-stack)
- Zustand for cart state management
- React Native Testing Library

## Getting Started

### Prerequisites
- Node.js 18+
- Bun
- Expo CLI
- Supabase account

### Setup

1. Clone the repository
2. Set up the backend:
   ```bash
   cd apps/api
   bun install
   cp .env.example .env
   # Add your Supabase DATABASE_URL to .env
   bun run migrate:dev
   bun run seed
   bun run dev
   ```

3. Set up the mobile app:
   ```bash
   cd apps/mobile
   npm install
   cp .env.example .env
   # Add your API_URL to .env
   npx expo start
   ```

## Project Structure

```
import-store/
├── apps/
│   ├── api/          # Backend API (Bun + Hono + Prisma)
│   └── mobile/       # Mobile app (Expo + React Native)
├── .github/
│   └── workflows/    # CI/CD configurations
├── AGENTS.md         # AI agent guidelines and best practices
├── initial_setup_imports.md  # Detailed project setup
└── roadmap_imports.md        # Development roadmap
```

## Development

See [AGENTS.md](./AGENTS.md) for detailed development commands, code conventions, and best practices.

## License

MIT