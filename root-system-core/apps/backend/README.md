# AI Architect Platform - Backend API Service

## Overview

Enterprise-grade backend API service for the AI Architect Platform, implementing a modular L1-L5 tier architecture with built-in authentication, AI governance, and observability.

## Features

### 🔐 Authentication & Authorization
- JWT-based authentication
- Bcrypt password hashing
- Session management
- Role-based access control (RBAC)
- Token validation middleware

### 🏗️ Modular Architecture
- **01-core**: Identity, lifecycle management
- **02-intelligence**: AI agents, model registry
- **03-ai-governance**: Policy evaluation, auto-remediation
- **04-platform**: Gateway, runtime
- **05-applications**: Services and apps

### 📊 Observability
- Request logging
- Health check endpoints
- Module status monitoring
- Redis event publishing

### 🔄 Event-Driven
- Redis pub/sub for system events
- Module lifecycle events
- User authentication events

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- TypeScript 5+

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### Development

```bash
# Start development server
npm run dev

# Type check
npm run type-check

# Lint code
npm run lint

# Build for production
npm run build
```

### Docker

```bash
# Build image
docker build -t ai-architect-backend:2.0.0 .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL=postgresql://postgres:postgres@host:5432/gitops \
  -e REDIS_URL=redis://host:6379 \
  -e JWT_SECRET=your-secret \
  ai-architect-backend:2.0.0
```

### Docker Compose

```bash
# Start all services (from repo root)
docker-compose up -d

# Check backend logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

## API Documentation

### Base URL

- Development: `http://localhost:3000`
- Production: `https://api.your-domain.com`

### Core Endpoints

#### System Information

**GET** `/`
```bash
curl http://localhost:3000/
```

Response:
```json
{
  "service": "GitOps Autopilot Backend",
  "version": "2.0.0",
  "architecture": "modular",
  "features": [...],
  "endpoints": {...}
}
```

#### Health Check

**GET** `/health`
```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "healthy",
  "service": "backend",
  "database": "connected",
  "redis": "connected",
  "modules": "initialized"
}
```

#### System Health

**GET** `/api/system/health`
```bash
curl http://localhost:3000/api/system/health
```

#### Module List

**GET** `/api/system/modules`
```bash
curl http://localhost:3000/api/system/modules
```

#### Dependency Graph

**GET** `/api/system/dependencies`
```bash
curl http://localhost:3000/api/system/dependencies
```

### Authentication Endpoints

See [AUTHENTICATION.md](./AUTHENTICATION.md) for detailed authentication API documentation.

**Base Path**: `/api/core/identity`

- `POST /register` - Register new user
- `POST /login` - User login
- `GET /me` - Get current user (authenticated)
- `POST /logout` - User logout (authenticated)
- `GET /health` - Identity service health

## Environment Variables

Required environment variables:

```bash
# Server
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://postgres:postgres@database:5432/gitops

# Redis
REDIS_URL=redis://event-bus:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h
BCRYPT_SALT_ROUNDS=12

# CORS
CORS_ORIGIN=*

# Logging
LOG_LEVEL=info
```

See [.env.example](./.env.example) for all available options.

## Module System

### Module Registration

Modules are automatically registered and initialized in dependency order:

```typescript
// Module definition
{
  id: '01-core-identity',
  name: 'Identity Management',
  version: '1.0.0',
  tier: '01-core',
  dependencies: []
}
```

### Module Lifecycle

1. **Registration** - Module is registered with registry
2. **Dependency Check** - Dependencies are validated
3. **Initialization** - Module is instantiated and initialized
4. **Route Mounting** - Routes are mounted at tier-specific paths
5. **Health Monitoring** - Module health is tracked
6. **Graceful Shutdown** - Module is shut down in reverse order

### Creating a New Module

1. Create module file in `src/modules/`:
```typescript
// src/modules/my-module.ts
export class MyModule {
  constructor(private pool: Pool, private redis: RedisClientType) {}
  
  getRouter(): Router {
    // Return Express router
  }
  
  async healthCheck() {
    // Return health status
  }
}
```

2. Register in module registry:
```typescript
// src/modules/module-registry.ts
import MyModule from './my-module';

// Add to createModuleInstance()
case 'my-module-id':
  return new MyModule(this.pool, this.redis);
```

3. Add to default configuration:
```typescript
// ModuleConfigurator.createDefaultConfiguration()
{
  id: 'my-module-id',
  name: 'My Module',
  version: '1.0.0',
  tier: '01-core',
  dependencies: []
}
```

## Database Schema

### Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  roles TEXT[] DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT true
);
```

### User Sessions Table

```sql
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  ip_address INET,
  user_agent TEXT
);
```

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test
npm test -- auth.test.ts
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for comprehensive deployment guide covering:

- Docker deployment
- Kubernetes deployment
- Security hardening
- Monitoring setup
- Backup and recovery
- Scaling strategies

## Security

### Best Practices

- All passwords are hashed with bcrypt (12 salt rounds)
- JWT tokens are signed and validated
- Sessions are tracked in database
- CORS is configurable
- Input validation on all endpoints
- SQL injection prevention with parameterized queries
- XSS protection with proper content-type headers

### Security Headers

The application should be deployed behind a reverse proxy (nginx/traefik) with:
- HTTPS/TLS encryption
- HSTS headers
- CSP headers
- X-Frame-Options
- X-Content-Type-Options

## Monitoring

### Metrics

Track these key metrics:
- Request rate and latency
- Error rate by endpoint
- Database connection pool usage
- Redis connection status
- Module health status
- Active user sessions

### Logging

Structured logging with:
- Request/response logging
- Error logging with stack traces
- Module lifecycle events
- Authentication events
- Database query logging (debug mode)

### Health Checks

- `/health` - Basic health check
- `/api/system/health` - Detailed system health
- Module-specific health endpoints

## Troubleshooting

### Database Connection Issues

```bash
# Test connection
psql $DATABASE_URL

# Check pool status
# Add endpoint: /api/system/db-pool-status
```

### Redis Connection Issues

```bash
# Test connection
redis-cli -u $REDIS_URL ping

# Check Redis info
redis-cli -u $REDIS_URL info
```

### Module Initialization Failures

Check logs for:
- Circular dependency errors
- Missing dependencies
- Database/Redis connectivity
- Configuration errors

### Authentication Issues

- Verify JWT_SECRET is set
- Check token expiration
- Verify user exists and is active
- Check session table for active sessions

## Development Guidelines

### Code Style

- Follow ESLint configuration
- Use Prettier for formatting
- TypeScript strict mode enabled
- Maximum line length: 100 characters

### Commit Messages

Follow conventional commits:
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `refactor:` - Code refactoring
- `test:` - Test additions/changes
- `chore:` - Maintenance tasks

### Pull Requests

- Create feature branch from main
- Write descriptive PR description
- Ensure all tests pass
- Request code review
- Squash commits before merge

## Architecture Decisions

### Why Modular Design?

- **Separation of Concerns**: Each module has a single responsibility
- **Scalability**: Modules can be scaled independently
- **Maintainability**: Easier to understand and modify
- **Testability**: Modules can be tested in isolation
- **Reusability**: Modules can be reused across projects

### Why JWT + Sessions?

- **Stateless**: JWT tokens are self-contained
- **Auditable**: Sessions tracked in database
- **Revocable**: Sessions can be invalidated
- **Scalable**: Redis for distributed session storage

### Why Event-Driven?

- **Decoupling**: Modules communicate via events
- **Extensibility**: New modules can subscribe to events
- **Auditability**: All events are logged
- **Real-time**: Updates propagate immediately

## Contributing

See [CONTRIBUTING.md](../../CONTRIBUTING.md) for contribution guidelines.

## License

Apache-2.0 License - see [LICENSE](../../LICENSE) for details.

## Support

- GitHub Issues: Report bugs and request features
- Documentation: [docs/](../../docs/)
- Email: support@ai-architect-platform.com

## Changelog

See [CHANGELOG.md](../../CHANGELOG.md) for version history.

## Related Documentation

- [Authentication Guide](./AUTHENTICATION.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Operations Manual](../../OPERATIONS_MANUAL.md)
- [API Reference](../../docs/api/)
- [Architecture Guide](../../docs/architecture/)
