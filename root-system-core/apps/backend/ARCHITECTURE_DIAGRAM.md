# Authentication System Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        AI Architect Platform                         │
│                      Enterprise Authentication                       │
└─────────────────────────────────────────────────────────────────────┘

┌────────────────┐         ┌────────────────┐         ┌────────────────┐
│   Web Client   │         │  Mobile Client │         │  API Client    │
└────────┬───────┘         └────────┬───────┘         └────────┬───────┘
         │                          │                          │
         └──────────────────────────┼──────────────────────────┘
                                    │
                          ┌─────────▼─────────┐
                          │   HTTPS/TLS       │
                          │   (Port 443)      │
                          └─────────┬─────────┘
                                    │
                          ┌─────────▼─────────┐
                          │  Ingress/Gateway  │
                          │  - Rate Limiting  │
                          │  - SSL Offload    │
                          └─────────┬─────────┘
                                    │
                          ┌─────────▼─────────┐
                          │  CORS Middleware  │
                          │  Security Headers │
                          └─────────┬─────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
         ┌──────────▼──────────┐       ┌───────────▼──────────┐
         │  Public Endpoints   │       │ Protected Endpoints  │
         │  - /register        │       │  - /me (GET)         │
         │  - /login           │       │  - /logout (POST)    │
         │  - /health          │       │  + Auth Middleware   │
         └──────────┬──────────┘       └───────────┬──────────┘
                    │                              │
                    └──────────┬───────────────────┘
                               │
                     ┌─────────▼─────────┐
                     │ Identity Module   │
                     │  (01-core)        │
                     │  - IdentityService│
                     │  - AuthMiddleware │
                     │  - IdentityRoutes │
                     └─────────┬─────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
    ┌─────────▼─────────┐  ┌──▼──────────┐  ┌─▼──────────┐
    │   PostgreSQL      │  │    Redis    │  │  Events    │
    │   - users table   │  │  - Session  │  │  - Login   │
    │   - sessions      │  │  - Cache    │  │  - Logout  │
    └───────────────────┘  └─────────────┘  └────────────┘
```

## Authentication Flow

### User Registration

```
┌──────┐                ┌─────────┐              ┌──────────┐
│Client│                │ Backend │              │PostgreSQL│
└──┬───┘                └────┬────┘              └────┬─────┘
   │                         │                        │
   │ POST /register          │                        │
   ├────────────────────────>│                        │
   │ {username, email, pwd}  │                        │
   │                         │                        │
   │                         │ Validate Input         │
   │                         │                        │
   │                         │ bcrypt.hash(pwd, 12)   │
   │                         │                        │
   │                         │ INSERT INTO users      │
   │                         ├───────────────────────>│
   │                         │                        │
   │                         │<───────────────────────┤
   │                         │ User record            │
   │                         │                        │
   │<────────────────────────┤                        │
   │ 201 Created             │                        │
   │ {user: {...}}           │                        │
   │                         │                        │
```

### User Login

```
┌──────┐         ┌─────────┐         ┌──────────┐        ┌─────┐
│Client│         │ Backend │         │PostgreSQL│        │Redis│
└──┬───┘         └────┬────┘         └────┬─────┘        └──┬──┘
   │                  │                   │                  │
   │ POST /login      │                   │                  │
   ├─────────────────>│                   │                  │
   │ {username, pwd}  │                   │                  │
   │                  │                   │                  │
   │                  │ SELECT user       │                  │
   │                  ├──────────────────>│                  │
   │                  │<──────────────────┤                  │
   │                  │ User + hash       │                  │
   │                  │                   │                  │
   │                  │ bcrypt.compare()  │                  │
   │                  │                   │                  │
   │                  │ jwt.sign()        │                  │
   │                  │ Generate token    │                  │
   │                  │                   │                  │
   │                  │ INSERT session    │                  │
   │                  ├──────────────────>│                  │
   │                  │                   │                  │
   │                  │ UPDATE last_login │                  │
   │                  ├──────────────────>│                  │
   │                  │                   │                  │
   │                  │ PUBLISH event     │                  │
   │                  ├──────────────────────────────────────>│
   │                  │ {type: "user_login"}                 │
   │                  │                   │                  │
   │<─────────────────┤                   │                  │
   │ 200 OK           │                   │                  │
   │ {user, token}    │                   │                  │
   │                  │                   │                  │
```

### Protected Endpoint Access

```
┌──────┐              ┌─────────┐              ┌──────────┐
│Client│              │ Backend │              │PostgreSQL│
└──┬───┘              └────┬────┘              └────┬─────┘
   │                       │                        │
   │ GET /me               │                        │
   ├──────────────────────>│                        │
   │ Authorization: Bearer │                        │
   │                       │                        │
   │                       │ jwt.verify(token)      │
   │                       │                        │
   │                       │ SELECT session         │
   │                       ├───────────────────────>│
   │                       │<───────────────────────┤
   │                       │ Session valid          │
   │                       │                        │
   │                       │ SELECT user            │
   │                       ├───────────────────────>│
   │                       │<───────────────────────┤
   │                       │ User data              │
   │                       │                        │
   │<──────────────────────┤                        │
   │ 200 OK                │                        │
   │ {user: {...}}         │                        │
   │                       │                        │
```

## Security Layers

```
┌─────────────────────────────────────────────────────────┐
│  Layer 7: Application Security                          │
│  - Input validation                                     │
│  - SQL injection prevention (parameterized queries)     │
│  - XSS prevention                                       │
│  - CSRF tokens                                          │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│  Layer 6: Authentication & Authorization                │
│  - JWT token validation                                 │
│  - Session management                                   │
│  - Role-based access control (RBAC)                     │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│  Layer 5: Security Headers                              │
│  - HSTS (Strict-Transport-Security)                     │
│  - CSP (Content-Security-Policy)                        │
│  - X-Frame-Options: DENY                                │
│  - X-Content-Type-Options: nosniff                      │
│  - X-XSS-Protection                                     │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│  Layer 4: CORS & Rate Limiting                          │
│  - Origin validation                                    │
│  - Credentials handling                                 │
│  - Rate limiting (100 req/15min)                        │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│  Layer 3: Network Security                              │
│  - TLS/HTTPS encryption                                 │
│  - Network policies                                     │
│  - IP filtering                                         │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│  Layer 2: Data Security                                 │
│  - Bcrypt password hashing (12 rounds)                  │
│  - Encrypted database connections                       │
│  - Secure Redis connections                             │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│  Layer 1: Infrastructure Security                       │
│  - Pod security policies                                │
│  - Secret management                                    │
│  - Container security scanning                          │
└─────────────────────────────────────────────────────────┘
```

## Module Architecture

```
┌────────────────────────────────────────────────────────────┐
│                    Backend Application                     │
└────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              │                               │
    ┌─────────▼─────────┐         ┌──────────▼──────────┐
    │ Module Registry   │         │  Express Server     │
    │  - Registration   │         │  - Middleware       │
    │  - Initialization │         │  - Routing          │
    │  - Health Check   │         │  - Error Handling   │
    └─────────┬─────────┘         └──────────┬──────────┘
              │                              │
    ┌─────────▼──────────────────────────────▼─────┐
    │           Modular Architecture               │
    └──────────────────┬───────────────────────────┘
                       │
    ┌──────────────────┼──────────────────┐
    │                  │                  │
┌───▼─────┐    ┌──────▼──────┐   ┌──────▼──────┐
│01-core  │    │02-intelli-  │   │03-ai-       │
│         │    │  gence      │   │  governance │
├─────────┤    ├─────────────┤   ├─────────────┤
│Identity │    │AI Agents    │   │Policy Eval  │
│Lifecycle│    │Model Reg    │   │Auto-Remedy  │
└─────────┘    └─────────────┘   └─────────────┘
     │              │                   │
     └──────────────┼───────────────────┘
                    │
         ┌──────────▼──────────┐
         │   Infrastructure    │
         ├─────────────────────┤
         │  PostgreSQL         │
         │  Redis              │
         │  Event Bus          │
         └─────────────────────┘
```

## Data Flow

### Token Generation & Validation

```
[User Credentials]
      │
      ▼
[Bcrypt Compare] ───> [Password Match?] ─No─> [401 Unauthorized]
      │                                  
      Yes
      │
      ▼
[Create Token Payload]
  {
    userId: "uuid",
    username: "user",
    roles: ["user"]
  }
      │
      ▼
[JWT Sign with Secret]
  + Expiration: 24h
      │
      ▼
[Store Session in DB]
  + IP Address
  + User Agent
  + Token Hash
  + Expires At
      │
      ▼
[Publish Login Event]
  → Redis Pub/Sub
      │
      ▼
[Return Token to Client]
  {
    user: {...},
    token: "eyJhbG..."
  }
```

### Request Authentication

```
[Incoming Request]
  + Authorization: Bearer <token>
      │
      ▼
[Extract Token]
      │
      ▼
[JWT Verify] ───> [Invalid?] ─Yes─> [401 Unauthorized]
      │
      No
      ▼
[Check Session in DB] ───> [Expired?] ─Yes─> [401 Unauthorized]
      │
      No
      ▼
[Attach User to Request]
  req.user = tokenPayload
      │
      ▼
[RBAC Check] ───> [Missing Role?] ─Yes─> [403 Forbidden]
      │
      No
      ▼
[Allow Access to Protected Resource]
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Kubernetes Cluster                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Ingress Controller                  │  │
│  │  - TLS Termination                               │  │
│  │  - Rate Limiting                                 │  │
│  └────────────┬─────────────────────────────────────┘  │
│               │                                         │
│  ┌────────────▼─────────────────────────────────────┐  │
│  │         Backend Service (LoadBalancer)           │  │
│  └────────────┬─────────────────────────────────────┘  │
│               │                                         │
│  ┌────────────┴─────────────────────────────────────┐  │
│  │          Backend Pods (Replicas: 3)              │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐       │  │
│  │  │ Backend  │  │ Backend  │  │ Backend  │       │  │
│  │  │  Pod 1   │  │  Pod 2   │  │  Pod 3   │       │  │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘       │  │
│  └───────┼─────────────┼─────────────┼─────────────┘  │
│          │             │             │                 │
│  ┌───────┴─────────────┴─────────────┴─────────────┐  │
│  │              Database Layer                      │  │
│  │  ┌──────────────┐         ┌──────────────┐      │  │
│  │  │  PostgreSQL  │         │    Redis     │      │  │
│  │  │  StatefulSet │         │  Deployment  │      │  │
│  │  └──────────────┘         └──────────────┘      │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │           Observability Stack                    │  │
│  │  - Prometheus (Metrics)                          │  │
│  │  - Grafana (Dashboards)                          │  │
│  │  - Loki (Logs)                                   │  │
│  │  - Jaeger (Tracing)                              │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Key Components

### 1. Identity Service
- User management (CRUD)
- Password hashing and validation
- Token generation
- Session management
- Event publishing

### 2. Authentication Middleware
- Token extraction and validation
- Session verification
- User context injection
- Error handling

### 3. Authorization Middleware
- Role-based access control
- Permission checking
- Forbidden responses

### 4. Database Layer
- User storage (PostgreSQL)
- Session tracking
- Audit logging

### 5. Event Layer
- Redis pub/sub
- Real-time notifications
- System-wide event propagation

## Performance Characteristics

- **Login Latency**: < 200ms (p95)
- **Token Validation**: < 10ms (p95)
- **Throughput**: 100+ req/sec per pod
- **Concurrent Users**: 10,000+
- **Session Storage**: PostgreSQL
- **Cache Hit Rate**: 90%+ (Redis)

## Scalability

- **Horizontal Scaling**: Add more backend pods
- **Database**: Connection pooling (20 connections)
- **Redis**: Distributed caching
- **Stateless**: JWT tokens for horizontal scaling
