# AGENTS.md - Import Store Project

This document contains project-specific guidelines, commands, and best practices for AI agents working on this import store monorepo.

## Project Overview

Monorepo with TypeScript API (Bun + Hono + Prisma + PostgreSQL/Supabase) and React Native mobile app (Expo + TypeScript) implementing a complete import store flow: catalog → cart → checkout → order confirmation.

## Architecture

- **Backend**: `apps/api/` - Bun runtime, Hono framework, Prisma ORM, PostgreSQL via Supabase
- **Frontend**: `apps/mobile/` - Expo managed workflow, TypeScript, React Navigation, Zustand
- **No monorepo tooling** - Simple sibling folders with independent package.json files

## Development Commands

### Backend (apps/api)
```bash
cd apps/api
bun install                    # Install dependencies
bun run dev                    # Start development server
bun run test                    # Run unit tests (Vitest)
bun run test:watch              # Run tests in watch mode
bun run test:e2e                # Run E2E tests against local test Postgres (requires test DB)
bun run test:all                # Run unit + E2E tests
bun run build                   # Build for production
bun run migrate:dev            # Run Prisma migrations in dev
bun run migrate:deploy         # Run Prisma migrations in production
bun run seed                    # Seed database with sample data
bun run docker:build            # Build Docker image
bun run docker:run              # Run Docker container
```

### Frontend (apps/mobile)
```bash
cd apps/mobile
npm install                     # Install dependencies
npx expo start                  # Start Expo development server
npx expo start --ios            # Start iOS simulator
npx expo start --android        # Start Android emulator
npm test                        # Run tests (jest + React Native Testing Library)
npm run test:watch              # Run tests in watch mode
npm run test:integration        # Run API client integration tests (requires live API)
npm run typecheck               # Run TypeScript type checking
```

### Test Database (Docker)
```bash
docker compose -f docker-compose.test.yml up -d   # Start test Postgres on port 5433
export DATABASE_URL="postgresql://postgres:postgres@localhost:5433/store_test"
export DIRECT_URL="postgresql://postgres:postgres@localhost:5433/store_test"
cd apps/api && bun run migrate:deploy             # Apply migrations once per new DB
```

### Database
```bash
cd apps/api
npx prisma studio               # Open Prisma Studio (database GUI)
npx prisma migrate dev          # Create and apply migration
npx prisma migrate deploy       # Apply migrations in production
npx prisma generate             # Generate Prisma Client
npx prisma db seed              # Seed database
```

## Code Conventions

### Backend (TypeScript + Hono)
- **Route structure**: `src/routes/` - separate files for each resource (products.route.ts, orders.route.ts)
- **Middleware**: `src/middleware/` - error handling, validation, auth
- **Database access**: `src/db/prisma.ts` - single Prisma client instance
- **Clean Code layers**: Route → Service → Data access (no business logic in routes)
- **Error handling**: Centralized error handler middleware with proper HTTP status codes
- **Validation**: Use Zod or similar for request validation
- **Type safety**: Strict TypeScript configuration, no `any` types

### Frontend (React Native + Expo)
- **Screen structure**: `src/screens/` - one file per screen
- **Components**: `src/components/` - reusable UI components
- **State management**: `src/store/` - Zustand stores (cartStore.ts)
- **API client**: `src/api/client.ts` - centralized HTTP client
- **Navigation**: `src/navigation/AppNavigator.tsx` - React Navigation setup
- **Clean Code layers**: Component → Hook/Store → Screen (no business logic in components)
- **Type safety**: Strict TypeScript, proper prop types

### Testing (TDD Approach)
- **Write tests before or alongside code** - never as afterthought
- **Backend**: Vitest for unit and integration tests
- **Frontend**: Jest + React Native Testing Library for component tests
- **Test coverage**: Aim for >80% coverage on business logic
- **Integration tests**: Test API endpoints with real database (test environment)

## Git Workflow

### Branch Naming
- Feature branches: `slice/a1-scaffold-api`, `slice/b1-products-crud`, etc.
- Follow the roadmap in `roadmap_imports.md`
- Each roadmap slice = one branch + one PR

### Commit Guidelines
- **Conventional commits**: `feat:`, `fix:`, `test:`, `refactor:`, `docs:`
- **Atomic commits**: One logical change per commit
- **Commit messages**: Focus on "why" not "what"
- **No sensitive data**: Never commit API keys, secrets, or env files

### Pull Request Process
- Each slice = individual PR
- Include tests in the same PR
- Update AGENTS.md if adding new commands or patterns
- PR description should reference the roadmap slice
- Main branch is protected - requires PR for changes

## Best Practices

### Code Quality
- **TypeScript strict mode** enabled in both apps
- **ESLint** configuration with consistent rules
- **Prettier** for code formatting (if added)
- **No console.log** in production code (use proper logging)
- **Error boundaries** in React Native components
- **Proper error handling** in API routes

### Database
- **Always use migrations** - never manual schema changes
- **Seed data** for development and testing
- **Environment variables** for database credentials
- **Connection pooling** for production
- **Backup strategy** for production database

### API Design
- **RESTful conventions** for endpoints
- **Proper HTTP status codes** (200, 201, 400, 404, 500, etc.)
- **Consistent response format** - JSON with error/success structure
- **Pagination** for list endpoints
- **Validation** on all input data
- **CORS** configured for mobile app origin

### Mobile App
- **Responsive design** for different screen sizes
- **Loading states** for async operations
- **Error handling** with user-friendly messages
- **Offline considerations** (basic error handling for network issues)
- **Performance** - avoid unnecessary re-renders
- **Accessibility** - proper labels and contrast

### Docker
- **Multi-stage Dockerfile** for API only
- **Minimal image size** - use alpine base
- **Environment variables** for configuration
- **Health check** endpoint
- **Non-root user** in container

## Environment Setup

### Required Environment Variables
Create `.env` files in both `apps/api/` and `apps/mobile/`:

**apps/api/.env:**
```
DATABASE_URL="postgresql://user:password@host:port/database"
PORT=3000
NODE_ENV=development
```

**apps/mobile/.env:**
```
API_URL=http://localhost:3000
```

### Supabase Setup
1. Create Supabase project
2. Get connection string
3. Add to `apps/api/.env`
4. Run migrations: `bun run migrate:dev`

## Testing Strategy

### Backend Tests
- **Unit tests**: Services, utilities, validation (`bun run test`)
- **E2E tests**: Real HTTP through `createApp()` against a real Postgres test database (`bun run test:e2e`) — stock decrement, totals, 400/404 paths, transaction rollback
- **Test database**: Docker Postgres via `docker-compose.test.yml` (port 5433); committed Prisma migrations; E2E tests refuse to run against non-localhost databases
- **Mock external services**: Only if necessary

### Frontend Tests
- **Component tests**: Screen and component rendering
- **User interaction tests**: Button presses, navigation
- **Store tests**: Zustand state management
- **API client tests**: Mock HTTP responses
- **API client integration tests**: `npm run test:integration` — real `fetch` (no mocks) against a live API; guarded to only run against localhost (never mutates production)
- **Setup**: Jest with `preset: "react-native"` (not jest-expo). jest-expo requires expo + react-native versions to match the SDK (the app currently pairs expo 57 with react-native 0.76, which breaks jest-expo's module loading). Navigation component tests rely on `react-native-screens` and `react-native-safe-area-context` mocks in `tests/setup.ts`. Integration tests live in `tests/integration/` and are excluded from the default `npm test` run.

## Deployment

### Production Status
- **API**: Deployed to Railway at https://store-production-3bdc.up.railway.app
- **Database**: Supabase with RLS policies applied
- **Mobile**: Configured to use production API

### Backend
1. Build Docker image: `bun run docker:build`
2. Push to container registry
3. Deploy to hosting platform (Railway, Render, etc.)
4. Run migrations: `bun run migrate:deploy`
5. Set environment variables

### Frontend
1. Build with Expo: `eas build` (if using EAS)
2. Deploy to app stores (iOS/Android)
3. Or use Expo Go for development/testing

## Common Issues & Solutions

### Database Connection Issues
- Check DATABASE_URL in .env
- Verify Supabase project is active
- Run `npx prisma generate` after schema changes

### Type Errors
- Run `npx prisma generate` after schema changes
- Restart TypeScript server in IDE
- Check imports are correct

### Mobile App Build Issues
- Clear Expo cache: `npx expo start -c`
- Check Node.js version compatibility
- Verify environment variables are set

### Expo export fails with "Cannot find module 'hermes-compiler/package.json'"
- This machine's dependency tree (expo 57 + react-native 0.76.6) has no `hermes-compiler` package, but `@expo/metro-config` resolves it unconditionally during `expo export`.
- Workaround for local QA only: `npm install --no-save hermes-compiler@latest --cache <writable-cache>` (keeps package.json/package-lock.json untouched; CI never runs `expo export`).
- Note: the default `~/.npm` cache contains root-owned files (EACCES on any npm install). Use `--cache` with a writable dir (e.g. the opencode temp dir).

## Project Files Reference

- `initial_setup_imports.md` - Complete project setup and architecture
- `roadmap_imports.md` - Development roadmap with slices
- `AGENTS.md` - This file (best practices and commands)
- `README.md` - Project overview and getting started
- `DEPLOYMENT.md` - Deployment guide for production
- `apps/api/prisma/rls-policies.sql` - RLS security policies for Supabase
- `apps/api/prisma/RLS_SETUP_INSTRUCTIONS.md` - RLS setup guide

## Additional Notes

- **No third-party integrations** in initial scope (Shopify/Meta documented as future steps)
- **Checkout flow** uses `status: "pending"` to simulate payment confirmation
- **Focus on fundamentals**: CRUD, REST endpoints, mobile screens, tests, migrations, deploy
- **Minimal dependencies** - avoid unnecessary packages to keep surface area small