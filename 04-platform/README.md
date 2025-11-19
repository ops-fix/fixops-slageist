# 04-platform - Platform Infrastructure

## Overview

Platform infrastructure layer providing Kubernetes operators, runtime container images, and core platform APIs for the governance system.

## Components

### Operators

Kubernetes operators for automated platform management.

**Location**: `operators/`

**Available Operators**:

- **governance-operator**: Manages governance policies and enforcement
- **compliance-operator**: Automates compliance checking and reporting
- **remediation-operator**: Handles automated remediation workflows
- **lifecycle-operator**: Manages resource lifecycle and upgrades

### Runtime Images

Base container images for all platform services.

**Location**: `runtime-images/`

**Image Types**:

- **alpine-base**: Minimal Alpine Linux base (5MB)
- **ubuntu-base**: Ubuntu LTS base with common tools (50MB)
- **distroless-base**: Google Distroless for security (10MB)
- **ai-runtime-base**: Python + ML libraries for AI workloads (500MB)

### Platform APIs

REST APIs for platform functionality.

**Location**: `platform-apis/`

**Available APIs**:

- **governance-api**: Policy management and evaluation
- **compliance-api**: Compliance status and reporting
- **audit-api**: Audit trail and event logging
- **metrics-api**: Platform metrics and health

## Prerequisites

- Go 1.21+
- Docker 20+
- Kubernetes 1.25+
- kubectl configured
- operator-sdk 1.32+

## Installation

```bash
# Install Go dependencies
go mod download

# Build operators
make build-operators

# Build runtime images
make build-images

# Run tests
make test
```

## Development

### Building Operators

```bash
# Build all operators
make build-operators

# Build specific operator
cd operators/governance-operator && make build

# Install CRDs
make install-crds

# Deploy operator
make deploy-operator NAME=governance-operator
```

### Building Runtime Images

```bash
# Build all images
make build-images

# Build specific image
docker build -t ai-runtime-base:latest runtime-images/ai-runtime/

# Push to registry
docker push your-registry/ai-runtime-base:latest

# Scan image
trivy image ai-runtime-base:latest
```

### Running Operators Locally

```bash
# Set kubeconfig
export KUBECONFIG=~/.kube/config

# Run operator locally
cd operators/governance-operator
make run

# Or with debugging
dlv debug --headless --listen=:2345 --api-version=2 ./main.go
```

### API Development

```bash
# Start API server
cd platform-apis/governance-api
go run main.go

# Run with hot reload
air

# Test API
curl http://localhost:8080/api/v1/policies
```

## Testing

### Unit Tests

```bash
# Run all unit tests
make test

# Run specific package tests
go test ./operators/governance-operator/...

# With coverage
go test -cover -coverprofile=coverage.out ./...
go tool cover -html=coverage.out
```

### Integration Tests

```bash
# Setup test cluster
kind create cluster --name platform-test

# Run integration tests
make test-integration

# Cleanup
kind delete cluster --name platform-test
```

### E2E Tests

```bash
# Run e2e tests (requires cluster)
make test-e2e

# Run specific scenario
go test -v ./test/e2e -run TestGovernanceWorkflow
```

## Configuration

### Operator Configuration

```yaml
# config/manager/config.yaml
replicas: 1
resources:
  limits:
    cpu: 500m
    memory: 512Mi
  requests:
    cpu: 100m
    memory: 128Mi
```

### API Configuration

```yaml
# platform-apis/config.yaml
server:
  port: 8080
  tls_enabled: true

database:
  host: postgres.default.svc
  port: 5432

auth:
  enabled: true
  oidc_issuer: https://auth.example.com
```

## Deployment

### Deploying Operators

```bash
# Deploy via Helm
helm install governance-operator ./charts/governance-operator

# Deploy via kubectl
kubectl apply -f operators/governance-operator/deploy/

# Verify deployment
kubectl get pods -n governance-system
kubectl logs -n governance-system deployment/governance-operator
```

### Deploying APIs

```bash
# Deploy API services
kubectl apply -f platform-apis/deploy/

# Expose via ingress
kubectl apply -f platform-apis/ingress.yaml

# Verify
curl https://api.platform.example.com/health
```

## Monitoring

### Operator Metrics

Operators expose Prometheus metrics on `:8080/metrics`:

- `governance_policy_evaluations_total`
- `compliance_checks_total`
- `remediation_actions_total`

### API Metrics

APIs expose metrics on `:8081/metrics`:

- `http_requests_total`
- `http_request_duration_seconds`
- `api_errors_total`

View in Grafana: [Platform Dashboard](../08-observability/grafana/dashboards/platform-operators.json)

## Security

### Image Security

- All images scanned with Trivy
- Images signed with Cosign
- SBOM generated for each image
- No root users
- Minimal attack surface

### Operator Security

- RBAC with least privilege
- Pod Security Standards enforced
- Network policies applied
- Secrets encryption at rest

### API Security

- mTLS for inter-service communication
- OAuth2/OIDC authentication
- Role-based authorization
- Rate limiting enabled

## Troubleshooting

### Operator Issues

```bash
# Check operator status
kubectl get pods -n governance-system
kubectl describe pod <operator-pod>

# View logs
kubectl logs -n governance-system deployment/governance-operator --tail=100

# Check CRD status
kubectl get crds | grep governance
kubectl describe crd governancepolicies.governance.platform
```

### API Issues

```bash
# Check API health
curl http://localhost:8080/health

# View detailed logs
kubectl logs -n platform deployment/governance-api --tail=100

# Check database connectivity
kubectl exec -n platform deployment/governance-api -- psql -h postgres -U user -c "SELECT 1"
```

### Image Build Issues

```bash
# Clear Docker cache
docker system prune -af

# Build with verbose output
docker build --no-cache --progress=plain -t image:tag .

# Check buildkit logs
docker buildx build --progress=plain .
```

## Related Documentation

- [Operator Development Guide](operators/README.md)
- [Runtime Images Guide](runtime-images/README.md)
- [API Documentation](platform-apis/README.md)
- [CRD Reference](operators/docs/crds.md)

## Support

- **Team**: platform-team
- **Email**: platform@ai-architect-platform.com
- **Slack**: #platform-engineering
