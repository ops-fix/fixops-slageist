# 05-applications - Application Layer

## Overview

Application layer containing web applications, frontend components, backend services, and reference implementations for the governance platform.

## Components

### Apps

Full-stack web applications for the platform.

**Location**: `apps/`

**Applications**:

- **governance-dashboard**: Main governance control panel
- **compliance-portal**: Compliance monitoring and reporting
- **audit-viewer**: Audit trail visualization
- **admin-console**: Administrative interface

### Frontend

React-based frontend applications and components.

**Location**: `frontend/`

**Stack**:

- React 18.2+
- TypeScript 5.3+
- Vite 5.0+
- TanStack Query
- Tailwind CSS

### Backend

Backend API services and microservices.

**Location**: `backend/`

**Stack**:

- Node.js 18+
- Express 4.18+
- TypeScript 5.3+
- Prisma ORM
- Redis caching

### Service Samples

Reference implementations and sample services.

**Location**: `services-samples/`

**Samples**:

- REST API service template
- GraphQL service template
- WebSocket service template
- gRPC service template

## Prerequisites

- Node.js 18+
- npm or pnpm
- Docker (for local development)
- PostgreSQL 15+ (for backend)
- Redis 7+ (for caching)

## Installation

```bash
# Install dependencies (monorepo root)
npm install

# Or using pnpm
pnpm install

# Setup environment
cp .env.example .env

# Run database migrations
npm run db:migrate
```

## Development

### Running Applications

```bash
# Start all applications (uses turbo)
npm run dev

# Start specific app
npm run dev --filter=governance-dashboard

# Start frontend only
cd frontend && npm run dev

# Start backend only
cd backend && npm run dev
```

### Building

```bash
# Build all applications
npm run build

# Build specific app
npm run build --filter=governance-dashboard

# Build for production
NODE_ENV=production npm run build
```

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run with coverage
npm test -- --coverage

# E2E tests
npm run test:e2e

# Visual regression tests
npm run test:visual
```

### Linting & Formatting

```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Type check
npm run type-check
```

## Project Structure

```
05-applications/
├── apps/
│   ├── governance-dashboard/
│   │   ├── src/
│   │   ├── public/
│   │   ├── package.json
│   │   └── vite.config.ts
│   ├── compliance-portal/
│   ├── audit-viewer/
│   └── admin-console/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── pages/
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── models/
│   │   └── routes/
│   ├── package.json
│   └── tsconfig.json
└── services-samples/
    ├── rest-api-template/
    ├── graphql-template/
    └── websocket-template/
```

## Configuration

### Frontend Configuration

```typescript
// frontend/vite.config.ts
export default defineConfig({
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
```

### Backend Configuration

```typescript
// backend/src/config.ts
export const config = {
  port: process.env.PORT || 8080,
  database: {
    url: process.env.DATABASE_URL,
  },
  redis: {
    url: process.env.REDIS_URL,
  },
  auth: {
    jwtSecret: process.env.JWT_SECRET,
  },
};
```

## API Documentation

### Backend API Endpoints

```
GET    /api/v1/policies          - List all policies
POST   /api/v1/policies          - Create policy
GET    /api/v1/policies/:id      - Get policy details
PUT    /api/v1/policies/:id      - Update policy
DELETE /api/v1/policies/:id      - Delete policy

GET    /api/v1/compliance        - Get compliance status
GET    /api/v1/compliance/:id    - Get compliance details

GET    /api/v1/audit             - List audit events
GET    /api/v1/audit/:id         - Get audit event details
```

### API Client Usage

```typescript
import { GovernanceClient } from '@/lib/api-client'

const client = new GovernanceClient({
  baseURL: '/api/v1'
})

// List policies
const policies = await client.policies.list()

// Create policy
const newPolicy = await client.policies.create({
  name: 'namespace-naming',
  rules: [...]
})
```

## Deployment

### Docker Deployment

```bash
# Build Docker images
docker build -t governance-dashboard:latest ./apps/governance-dashboard
docker build -t backend-api:latest ./backend

# Run containers
docker-compose up -d

# View logs
docker-compose logs -f
```

### Kubernetes Deployment

```bash
# Deploy to Kubernetes
kubectl apply -f deploy/k8s/

# Check status
kubectl get pods -n applications

# View logs
kubectl logs -n applications deployment/governance-dashboard
```

### Environment Variables

```bash
# Frontend
VITE_API_URL=https://api.example.com
VITE_AUTH_ISSUER=https://auth.example.com

# Backend
DATABASE_URL=postgresql://user:pass@host:5432/db
REDIS_URL=redis://host:6379
JWT_SECRET=your-secret-key
NODE_ENV=production
```

## Monitoring

### Application Metrics

- **Performance**: Core Web Vitals (LCP, FID, CLS)
- **Errors**: Error rate and stack traces
- **API**: Request latency and error rates
- **Resources**: Memory and CPU usage

View in Grafana: [Applications Dashboard](../08-observability/grafana/dashboards/applications.json)

### Real User Monitoring (RUM)

```typescript
// Initialize RUM
import { initRUM } from '@/lib/monitoring';

initRUM({
  applicationId: 'governance-dashboard',
  endpoint: '/api/v1/rum',
  sampleRate: 0.1,
});
```

## Security

### Frontend Security

- Content Security Policy (CSP)
- XSS protection
- CSRF tokens
- Secure cookies
- Input sanitization

### Backend Security

- Helmet.js middleware
- Rate limiting
- Input validation (Zod)
- SQL injection prevention
- JWT authentication

### Security Headers

```typescript
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
    },
  })
);
```

## Troubleshooting

### Common Issues

**Build Failures**

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear build cache
rm -rf dist .next .turbo
```

**Port Already in Use**

```bash
# Find and kill process
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

**Database Connection Issues**

```bash
# Check database connectivity
npm run db:ping

# Reset database
npm run db:reset

# View migration status
npm run db:status
```

## Performance Optimization

### Frontend Optimization

- Code splitting
- Lazy loading
- Image optimization
- Service worker caching
- CDN for static assets

### Backend Optimization

- Database connection pooling
- Redis caching
- Response compression
- Query optimization
- Load balancing

## Related Documentation

- [Frontend Architecture](frontend/README.md)
- [Backend Architecture](backend/README.md)
- [API Documentation](backend/docs/api.md)
- [Component Library](frontend/docs/components.md)

## Support

- **Team**: application-team
- **Email**: applications@ai-architect-platform.com
- **Slack**: #application-development
