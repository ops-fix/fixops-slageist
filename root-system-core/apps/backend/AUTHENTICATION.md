# Backend Authentication System

## Overview

This document describes the enterprise-grade authentication system implemented in the AI Architect Platform backend.

## Architecture

### Components

1. **Identity Service** (`01-core-identity.ts`)
   - User registration and management
   - JWT token generation and validation
   - Session management with PostgreSQL
   - Event-driven architecture with Redis pub/sub

2. **Authentication Middleware** (`AuthMiddleware`)
   - Bearer token validation
   - Role-based access control (RBAC)
   - Request authentication

3. **Database Schema**
   - `users` table: User profiles and credentials
   - `user_sessions` table: Active session tracking

## Features

### 🔐 Security Features

- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT Tokens**: Signed tokens with configurable expiration
- **Session Management**: Database-backed session tracking
- **IP Address Tracking**: Audit trail for security
- **User Agent Logging**: Device tracking for sessions

### 🎯 Core Functionality

- User registration with email validation
- Secure login with credential verification
- Token-based authentication
- Session management and logout
- User profile retrieval
- Role-based permissions

## API Endpoints

### Base Path: `/api/core/identity`

### 1. User Registration

**POST** `/api/core/identity/register`

Request:
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

Response (201):
```json
{
  "user": {
    "id": "uuid",
    "username": "john_doe",
    "email": "john@example.com",
    "roles": ["user"],
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### 2. User Login

**POST** `/api/core/identity/login`

Request:
```json
{
  "username": "john_doe",
  "password": "SecurePassword123!"
}
```

Response (200):
```json
{
  "user": {
    "id": "uuid",
    "username": "john_doe",
    "email": "john@example.com",
    "roles": ["user"]
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 3. Get Current User

**GET** `/api/core/identity/me`

Headers:
```
Authorization: Bearer <token>
```

Response (200):
```json
{
  "user": {
    "id": "uuid",
    "username": "john_doe",
    "email": "john@example.com",
    "roles": ["user"],
    "created_at": "2024-01-01T00:00:00.000Z",
    "last_login": "2024-01-15T10:30:00.000Z"
  }
}
```

### 4. Logout

**POST** `/api/core/identity/logout`

Headers:
```
Authorization: Bearer <token>
```

Response (200):
```json
{
  "message": "Logged out successfully"
}
```

### 5. Health Check

**GET** `/api/core/identity/health`

Response (200):
```json
{
  "module": "01-core/identity",
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Using Authentication Middleware

### Protect Routes

```typescript
import { IdentityModule } from './modules/01-core-identity';

const identityModule = new IdentityModule(pool, redis);
const authMiddleware = identityModule.middleware;

// Protect a route
router.get('/protected', authMiddleware.authenticate, (req, res) => {
  // req.user contains the authenticated user
  res.json({ message: 'Access granted', user: req.user });
});
```

### Require Specific Roles

```typescript
// Require admin role
router.post(
  '/admin/action',
  authMiddleware.authenticate,
  authMiddleware.requireRole(['admin']),
  (req, res) => {
    res.json({ message: 'Admin action performed' });
  }
);

// Require either admin or moderator role
router.put(
  '/moderate',
  authMiddleware.authenticate,
  authMiddleware.requireRole(['admin', 'moderator']),
  (req, res) => {
    res.json({ message: 'Moderation action performed' });
  }
);
```

## Environment Configuration

Required environment variables in `.env`:

```bash
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# Database
DATABASE_URL=postgresql://user:password@host:5432/database

# Redis
REDIS_URL=redis://host:6379

# Security
BCRYPT_SALT_ROUNDS=12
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

CREATE INDEX idx_user_sessions_token ON user_sessions(token_hash);
CREATE INDEX idx_user_sessions_expiry ON user_sessions(expires_at);
```

## Event Publishing

The identity service publishes events to Redis for system-wide notification:

### Events

1. **user_registered**
```json
{
  "type": "user_registered",
  "userId": "uuid",
  "username": "john_doe",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

2. **user_login**
```json
{
  "type": "user_login",
  "userId": "uuid",
  "username": "john_doe",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

3. **user_logout**
```json
{
  "type": "user_logout",
  "userId": "uuid",
  "timestamp": "2024-01-15T18:00:00.000Z"
}
```

## Security Best Practices

### 1. Token Management

- Store tokens securely on the client (httpOnly cookies recommended)
- Never expose tokens in URLs or logs
- Implement token refresh mechanism for long-lived sessions
- Revoke tokens on logout

### 2. Password Policy

- Minimum 8 characters
- Require mix of uppercase, lowercase, numbers, and special characters
- Implement password strength meter on client
- Hash passwords with bcrypt (never store plain text)

### 3. Rate Limiting

Implement rate limiting on authentication endpoints:
- Login: 5 attempts per 15 minutes
- Registration: 3 attempts per hour
- Password reset: 3 attempts per hour

### 4. HTTPS Only

- Always use HTTPS in production
- Set secure flag on cookies
- Implement HSTS headers

### 5. Session Management

- Implement session timeout (default: 24 hours)
- Clean up expired sessions regularly
- Allow users to view active sessions
- Provide "logout all devices" functionality

## Testing

### Unit Tests

```bash
npm run test:unit
```

Test coverage:
- Password hashing and verification
- JWT token generation and validation
- Session creation and management
- User registration validation
- Authentication middleware

### Integration Tests

```bash
npm run test:integration
```

Test scenarios:
- Complete registration flow
- Login with valid credentials
- Login with invalid credentials
- Token validation
- Protected route access
- Role-based access control

## Deployment

### Docker Configuration

The authentication system is integrated into the docker-compose setup:

```yaml
backend:
  environment:
    - JWT_SECRET=${JWT_SECRET}
    - DATABASE_URL=postgresql://postgres:postgres@database:5432/gitops
    - REDIS_URL=redis://event-bus:6379
```

### Kubernetes Deployment

For production Kubernetes deployment:

1. Store JWT_SECRET in Kubernetes Secret
2. Configure resource limits
3. Set up health checks
4. Enable monitoring and logging

Example Secret:
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: backend-auth-secret
type: Opaque
stringData:
  jwt-secret: "your-production-secret-key"
```

## Monitoring and Logging

### Metrics

Track these metrics:
- Login success/failure rate
- Active sessions count
- Token validation latency
- Registration rate

### Logs

Log these events:
- Successful logins (INFO)
- Failed login attempts (WARN)
- Session creation/deletion (INFO)
- Token validation failures (WARN)
- Password change attempts (INFO)

### Alerts

Set up alerts for:
- Unusual login activity
- High failure rate
- Token validation errors
- Session table growth

## Troubleshooting

### Common Issues

#### 1. "Invalid credentials" on login

- Verify username exists in database
- Check password is correct
- Ensure user account is active (`is_active = true`)

#### 2. "Invalid token" errors

- Token may have expired (check JWT_EXPIRES_IN)
- JWT_SECRET mismatch between environments
- Session may have been deleted

#### 3. Database connection errors

- Verify DATABASE_URL is correct
- Check PostgreSQL is running
- Ensure database exists

#### 4. Redis connection errors

- Verify REDIS_URL is correct
- Check Redis is running
- Test Redis connectivity

## Future Enhancements

- [ ] Two-factor authentication (2FA)
- [ ] OAuth 2.0 / OpenID Connect integration
- [ ] Social login (GitHub, Google, etc.)
- [ ] Password reset via email
- [ ] Email verification on registration
- [ ] Account lockout after failed attempts
- [ ] Session device management
- [ ] Audit log for security events
- [ ] LDAP/AD integration for enterprise
- [ ] Biometric authentication support

## Support

For issues or questions:
- Create issue in GitHub repository
- Tag with `authentication` label
- Include relevant logs and environment details

## References

- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)
- [Express.js Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
