# Import Store

A full-stack import store application with a TypeScript API and React Native mobile app implementing a complete e-commerce flow: catalog → cart → checkout → order confirmation.

## 🚀 Quick Start

### Option 1: Docker (Recommended for Production)

```bash
# Clone the repository
git clone git@github.com:gilbertoesp/store.git
cd store

# Set up environment variables
cp apps/api/.env.example apps/api/.env
# Add your Supabase DATABASE_URL to apps/api/.env

# Run with Docker Compose
docker-compose up --build
```

The API will be available at `http://localhost:3000`

### Option 2: Local Development

**Backend Setup:**
```bash
cd apps/api
bun install
cp .env.example .env
# Add your Supabase DATABASE_URL to .env
bun run prisma:generate
bun run migrate:deploy
bun run seed
bun run dev
```

**Mobile App Setup:**
```bash
cd apps/mobile
bun install
cp .env.example .env
# Add your API_URL to .env (default: http://localhost:3000)
bun start
```

## 🛠 Tech Stack

**Backend (`apps/api`):**
- **Runtime**: Bun - Fast JavaScript runtime
- **Framework**: Hono - Lightweight web framework
- **Database**: PostgreSQL via Supabase
- **ORM**: Prisma - Type-safe database access
- **Testing**: Vitest - Fast unit testing
- **Deployment**: Docker with multi-stage builds

**Frontend (`apps/mobile`):**
- **Framework**: Expo - React Native development platform
- **Language**: TypeScript
- **Navigation**: React Navigation (native-stack)
- **State Management**: Zustand (planned for cart)
- **Testing**: React Native Testing Library (planned)

## 📁 Project Structure

```
import-store/
├── apps/
│   ├── api/                 # Backend API
│   │   ├── src/
│   │   │   ├── routes/     # API endpoints (products, orders)
│   │   │   ├── middleware/  # Error handling, validation
│   │   │   ├── db/         # Prisma client
│   │   │   └── index.ts    # Server entry point
│   │   ├── prisma/
│   │   │   ├── schema.prisma  # Database schema
│   │   │   └── seed.ts        # Sample data
│   │   ├── tests/            # Unit and integration tests
│   │   ├── Dockerfile        # Docker configuration
│   │   └── package.json
│   └── mobile/              # React Native app
│       ├── src/
│       │   ├── api.ts       # API client
│       │   ├── navigation/  # React Navigation setup
│       │   └── screens/     # App screens (planned)
│       ├── App.tsx          # Root component
│       ├── app.json         # Expo configuration
│       └── package.json
├── .github/
│   └── workflows/
│       └── ci.yml           # GitHub Actions CI/CD
├── docker-compose.yml       # Docker orchestration
├── AGENTS.md                # Development guidelines
├── initial_setup_imports.md # Detailed setup documentation
└── roadmap_imports.md       # Development roadmap
```

## 🔧 Configuration

### Supabase Setup

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Sign up and create a new project
   - Choose a database password (save it securely)

2. **Get Database Connection String**
   - Go to Project Settings → Database
   - Find "Connection string" under "Connection info"
   - Copy the "URI" format
   - Replace `[YOUR-PASSWORD]` with your database password

3. **Configure Environment Variables**
   ```bash
   # apps/api/.env
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
   PORT=3000
   NODE_ENV=development
   ```

4. **Apply Row Level Security (RLS) Policies**
   - After database setup, apply RLS policies for security
   - See `apps/api/prisma/RLS_SETUP_INSTRUCTIONS.md` for detailed steps
   - Run the SQL commands in `apps/api/prisma/rls-policies.sql` via Supabase SQL Editor
   - This fixes Supabase security warnings about exposed tables

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Sign up and create a new project
   - Choose a database password (save it securely)

2. **Get Database Connection String**
   - Go to Project Settings → Database
   - Find "Connection string" under "Connection info"
   - Copy the "URI" format
   - Replace `[YOUR-PASSWORD]` with your database password

3. **Configure Environment Variables**
   ```bash
   # apps/api/.env
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
   PORT=3000
   NODE_ENV=development
   ```

### Mobile App Configuration

```bash
# apps/mobile/.env
API_URL=http://localhost:3000  # For local development
# API_URL=https://your-api-domain.com  # For production
```

## 🐳 Docker Deployment

### Build and Run Locally

```bash
# Build the Docker image
cd apps/api
docker build -t import-store-api .

# Run the container
docker run -p 3000:3000 --env-file .env import-store-api
```

### Using Docker Compose

```bash
# Start all services
docker-compose up --build

# Stop all services
docker-compose down

# View logs
docker-compose logs -f api
```

### Docker Health Checks

The Docker container includes health checks that monitor the `/health` endpoint:
- **Interval**: 30 seconds
- **Timeout**: 10 seconds  
- **Retries**: 3
- **Start period**: 40 seconds

## 🧪 Testing

### Backend Tests

```bash
cd apps/api
bun test              # Run all tests
bun test:watch        # Run tests in watch mode
```

### Mobile Tests

```bash
cd apps/mobile
bun test              # Run API client tests
```

### CI/CD

The project uses GitHub Actions for continuous integration:
- **Test Job**: Runs unit tests on every push/PR
- **Docker Job**: Builds and tests Docker image after tests pass

## 📡 API Endpoints

### Products
- `GET /products` - List all products
- `GET /products/:id` - Get single product by ID

### Orders
- `POST /orders` - Create new order
- `GET /orders/:id` - Get order by ID with items

### Health
- `GET /health` - Health check endpoint

## 🚧 Current Status

### ✅ Completed
- Backend API with Bun + Hono
- Products and Orders CRUD endpoints
- Prisma schema with Product, Order, OrderItem models
- React Navigation setup for mobile app
- Typed API client for mobile
- Docker configuration for API
- GitHub Actions CI/CD pipeline
- Environment configuration for Supabase

### 🔄 In Progress
- Database migrations and seeding
- Docker container testing
- Mobile app screens implementation

### 📋 Planned
- Mobile catalog screens
- Cart functionality with Zustand
- Checkout flow
- Order confirmation screens
- Production deployment

## 🐛 Troubleshooting

### Database Connection Issues

**Problem**: Prisma cannot connect to Supabase
```bash
Error: P1001: Can't reach database server
```

**Solutions**:
1. Verify DATABASE_URL is correct in `.env`
2. Check Supabase project is active (not paused)
3. Ensure database password is correct
4. Run `bun run prisma:validate` to check schema
5. Run `bun run prisma:generate` to regenerate client

### Row Level Security (RLS) Issues

**Problem**: API errors after applying RLS policies
```bash
Error: Permission denied for table "Order"
```

**Solutions**:
1. Ensure backend API uses service role key for database operations
2. Verify RLS policies are correctly applied via Supabase SQL Editor
3. Check that authentication is properly configured
4. Test with service role credentials to verify full access
5. See `apps/api/prisma/RLS_SETUP_INSTRUCTIONS.md` for troubleshooting steps

**Problem**: Supabase shows security warning about exposed tables
```
public.Order is exposed to PostgREST but RLS is not enabled
```

**Solutions**:
1. Apply RLS policies from `apps/api/prisma/rls-policies.sql`
2. Run the SQL commands in Supabase SQL Editor
3. Verify RLS is enabled on all tables
4. Check that policies are created correctly
5. The warning should disappear after applying policies

### Docker Build Issues

**Problem**: Docker build fails
```bash
Error: failed to solve: executor failed running
```

**Solutions**:
1. Ensure Docker daemon is running
2. Clear Docker cache: `docker system prune -a`
3. Check Dockerfile syntax
4. Verify all files are copied correctly

### Mobile App Development

**Problem**: Expo cannot connect to API
```bash
Network request failed
```

**Solutions**:
1. Ensure API server is running (`bun run dev`)
2. Check API_URL in mobile `.env`
3. For mobile devices, use your computer's IP instead of localhost
4. Check firewall settings

## 📚 Additional Documentation

- [AGENTS.md](./AGENTS.md) - Development guidelines and best practices
- [initial_setup_imports.md](./initial_setup_imports.md) - Detailed project setup
- [roadmap_imports.md](./roadmap_imports.md) - Development roadmap

## 🤝 Contributing

This is an open source project. Contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Built with [Bun](https://bun.sh)
- API framework by [Hono](https://hono.dev)
- Database powered by [Supabase](https://supabase.com)
- Mobile development with [Expo](https://expo.dev)