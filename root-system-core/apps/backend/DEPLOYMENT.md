# Backend Deployment Guide

## Quick Start

### Local Development with Docker Compose

1. **Set up environment variables**

```bash
cp .env.example .env
```

Edit `.env` and set secure values:
```bash
JWT_SECRET=your-super-secret-jwt-key-at-least-32-characters-long
DATABASE_URL=postgresql://postgres:postgres@database:5432/gitops
REDIS_URL=redis://event-bus:6379
```

2. **Start all services**

```bash
# From repository root
docker-compose up -d
```

3. **Verify backend is running**

```bash
curl http://localhost:3004/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "backend",
  "database": "connected",
  "redis": "connected",
  "modules": "initialized"
}
```

4. **Test authentication endpoints**

```bash
# Register a new user
curl -X POST http://localhost:3004/api/core/identity/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "password": "SecurePassword123!"
  }'

# Login
curl -X POST http://localhost:3004/api/core/identity/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "SecurePassword123!"
  }'
```

## Production Deployment

### Prerequisites

- Kubernetes cluster (1.25+)
- PostgreSQL database
- Redis instance
- Ingress controller (nginx/traefik)
- TLS certificates

### Step 1: Create Namespace

```bash
kubectl create namespace ai-architect
```

### Step 2: Create Secrets

```bash
# Generate a secure JWT secret
JWT_SECRET=$(openssl rand -base64 32)

# Create Kubernetes secret
kubectl create secret generic backend-auth-secret \
  --from-literal=jwt-secret="$JWT_SECRET" \
  -n ai-architect

# Database credentials
kubectl create secret generic database-credentials \
  --from-literal=username=postgres \
  --from-literal=password=$(openssl rand -base64 32) \
  -n ai-architect
```

### Step 3: Deploy PostgreSQL

```yaml
# postgres-deployment.yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: ai-architect
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:15-alpine
        env:
        - name: POSTGRES_DB
          value: gitops
        - name: POSTGRES_USER
          valueFrom:
            secretKeyRef:
              name: database-credentials
              key: username
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: database-credentials
              key: password
        ports:
        - containerPort: 5432
        volumeMounts:
        - name: postgres-data
          mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
  - metadata:
      name: postgres-data
    spec:
      accessModes: ["ReadWriteOnce"]
      resources:
        requests:
          storage: 20Gi
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
  namespace: ai-architect
spec:
  ports:
  - port: 5432
  selector:
    app: postgres
```

### Step 4: Deploy Redis

```yaml
# redis-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: ai-architect
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      containers:
      - name: redis
        image: redis:7-alpine
        command: ["redis-server", "--appendonly", "yes"]
        ports:
        - containerPort: 6379
        volumeMounts:
        - name: redis-data
          mountPath: /data
      volumes:
      - name: redis-data
        persistentVolumeClaim:
          claimName: redis-data-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: redis
  namespace: ai-architect
spec:
  ports:
  - port: 6379
  selector:
    app: redis
```

### Step 5: Deploy Backend

```yaml
# backend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: ai-architect
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
        version: v2.0.0
    spec:
      containers:
      - name: backend
        image: your-registry/ai-architect-backend:2.0.0
        env:
        - name: NODE_ENV
          value: production
        - name: PORT
          value: "3000"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: database-credentials
              key: url
        - name: REDIS_URL
          value: redis://redis:6379
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: backend-auth-secret
              key: jwt-secret
        - name: JWT_EXPIRES_IN
          value: "24h"
        - name: BCRYPT_SALT_ROUNDS
          value: "12"
        - name: CORS_ORIGIN
          value: "https://your-domain.com"
        ports:
        - containerPort: 3000
          name: http
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
          timeoutSeconds: 5
          failureThreshold: 3
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 10
          periodSeconds: 5
          timeoutSeconds: 3
          failureThreshold: 3
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: backend
  namespace: ai-architect
spec:
  type: ClusterIP
  ports:
  - port: 3000
    targetPort: 3000
    name: http
  selector:
    app: backend
```

### Step 6: Configure Ingress

```yaml
# ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: backend-ingress
  namespace: ai-architect
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/rate-limit: "100"
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - api.your-domain.com
    secretName: backend-tls
  rules:
  - host: api.your-domain.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: backend
            port:
              number: 3000
```

### Step 7: Deploy

```bash
# Apply all configurations
kubectl apply -f postgres-deployment.yaml
kubectl apply -f redis-deployment.yaml
kubectl apply -f backend-deployment.yaml
kubectl apply -f ingress.yaml

# Wait for rollout
kubectl rollout status deployment/backend -n ai-architect

# Verify pods are running
kubectl get pods -n ai-architect
```

## Monitoring Setup

### Prometheus ServiceMonitor

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: backend-monitor
  namespace: ai-architect
spec:
  selector:
    matchLabels:
      app: backend
  endpoints:
  - port: http
    path: /metrics
    interval: 30s
```

### Grafana Dashboard

Import the backend dashboard:
```bash
kubectl apply -f grafana-dashboard-backend.yaml
```

## Security Hardening

### 1. Network Policies

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: backend-network-policy
  namespace: ai-architect
spec:
  podSelector:
    matchLabels:
      app: backend
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: ingress-nginx
    ports:
    - protocol: TCP
      port: 3000
  egress:
  - to:
    - podSelector:
        matchLabels:
          app: postgres
    ports:
    - protocol: TCP
      port: 5432
  - to:
    - podSelector:
        matchLabels:
          app: redis
    ports:
    - protocol: TCP
      port: 6379
```

### 2. Pod Security Policy

```yaml
apiVersion: policy/v1beta1
kind: PodSecurityPolicy
metadata:
  name: backend-psp
spec:
  privileged: false
  allowPrivilegeEscalation: false
  requiredDropCapabilities:
  - ALL
  volumes:
  - 'configMap'
  - 'emptyDir'
  - 'projected'
  - 'secret'
  - 'downwardAPI'
  - 'persistentVolumeClaim'
  runAsUser:
    rule: 'MustRunAsNonRoot'
  seLinux:
    rule: 'RunAsAny'
  fsGroup:
    rule: 'RunAsAny'
  readOnlyRootFilesystem: false
```

## Backup and Recovery

### Database Backup

```bash
# Create backup job
kubectl create job postgres-backup-$(date +%Y%m%d) \
  --from=cronjob/postgres-backup \
  -n ai-architect

# Manual backup
kubectl exec -it postgres-0 -n ai-architect -- \
  pg_dump -U postgres gitops > backup-$(date +%Y%m%d).sql
```

### Restore from Backup

```bash
# Copy backup to pod
kubectl cp backup.sql ai-architect/postgres-0:/tmp/

# Restore
kubectl exec -it postgres-0 -n ai-architect -- \
  psql -U postgres gitops < /tmp/backup.sql
```

## Scaling

### Horizontal Pod Autoscaling

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-hpa
  namespace: ai-architect
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: backend
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

## Troubleshooting

### Check Logs

```bash
# Backend logs
kubectl logs -f deployment/backend -n ai-architect

# All pods
kubectl logs -l app=backend -n ai-architect --tail=100
```

### Debug Pod Issues

```bash
# Describe pod
kubectl describe pod <pod-name> -n ai-architect

# Execute shell in pod
kubectl exec -it <pod-name> -n ai-architect -- sh

# Check environment variables
kubectl exec <pod-name> -n ai-architect -- env | grep JWT
```

### Database Connection Issues

```bash
# Test database connection
kubectl run -it --rm debug --image=postgres:15-alpine \
  --restart=Never -n ai-architect -- \
  psql -h postgres -U postgres -d gitops

# Check database logs
kubectl logs postgres-0 -n ai-architect
```

### Redis Connection Issues

```bash
# Test Redis connection
kubectl run -it --rm redis-test --image=redis:7-alpine \
  --restart=Never -n ai-architect -- \
  redis-cli -h redis ping
```

## Performance Tuning

### Database Optimization

```sql
-- Create indexes for better performance
CREATE INDEX CONCURRENTLY idx_users_username ON users(username);
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);
CREATE INDEX CONCURRENTLY idx_sessions_user_id ON user_sessions(user_id);
CREATE INDEX CONCURRENTLY idx_sessions_expires_at ON user_sessions(expires_at);

-- Configure connection pooling
ALTER SYSTEM SET max_connections = 200;
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
```

### Redis Configuration

```bash
# Increase max memory
redis-cli CONFIG SET maxmemory 512mb
redis-cli CONFIG SET maxmemory-policy allkeys-lru
```

## Maintenance

### Rolling Updates

```bash
# Update image
kubectl set image deployment/backend \
  backend=your-registry/ai-architect-backend:2.1.0 \
  -n ai-architect

# Monitor rollout
kubectl rollout status deployment/backend -n ai-architect

# Rollback if needed
kubectl rollout undo deployment/backend -n ai-architect
```

### Database Migrations

```bash
# Run migrations
kubectl exec -it postgres-0 -n ai-architect -- \
  psql -U postgres -d gitops -f /migrations/001_add_column.sql
```

## Health Checks

### Endpoints

- `/health` - Basic health check
- `/api/system/health` - Detailed system health
- `/api/core/identity/health` - Identity module health

### Expected Responses

All healthy:
```json
{
  "status": "healthy",
  "database": "connected",
  "redis": "connected",
  "modules": "initialized"
}
```

## Support and Documentation

- Main README: `/README.md`
- Authentication Guide: `/AUTHENTICATION.md`
- API Documentation: Generated with Swagger
- Operations Manual: `/OPERATIONS_MANUAL.md`

## Checklist

- [ ] Environment variables configured
- [ ] Secrets created in Kubernetes
- [ ] Database deployed and accessible
- [ ] Redis deployed and accessible
- [ ] Backend pods running
- [ ] Health checks passing
- [ ] Ingress configured with TLS
- [ ] Monitoring and alerting set up
- [ ] Backup strategy implemented
- [ ] Load testing completed
- [ ] Security scan passed
- [ ] Documentation updated
