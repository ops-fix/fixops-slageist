# AI Governance Advisor

> **Enterprise-grade AI-powered governance platform** that provides intelligent recommendations, auto-remediation strategies, and supply chain security analysis.

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](./module.yaml)
[![Status](https://img.shields.io/badge/status-stable-green.svg)](./module.yaml)
[![Maturity](https://img.shields.io/badge/maturity-L2-yellow.svg)](./L2-integrated)

---

## 🎯 Overview

AI Governance Advisor is a **complete platform** that integrates:

- **RAG Decision Engine** - Retrieval-augmented generation for intelligent decisions
- **Remediation Advisor** - AI-powered auto-remediation strategies
- **Supply Chain Analyzer** - Security analysis and compliance checking

### Architecture Demonstration

This module demonstrates the **Fractal Architecture** principles:

✅ **Unified Skeleton** - Same structure at all levels
✅ **Infinite Scalability** - Horizontal + Vertical + Application expansion
✅ **Application Container** - Hosts multiple app types
✅ **Capability Levels** - L1-L5 implementations for different scenarios

---

## 📐 Structure

```
ai-governance-advisor/
├── module.yaml              ⭐ Module metadata
├── README.md                ⭐ This file
│
├── .module/                 ⭐ Module configuration
│   ├── registry.yaml
│   ├── capabilities.yaml
│   ├── dependencies.yaml
│   ├── contracts/
│   │   ├── api.yaml        # REST API spec
│   │   ├── advisor.proto   # gRPC spec
│   │   └── events.yaml     # Event spec
│   ├── policies/
│   │   ├── access.rego
│   │   └── rate-limit.yaml
│   └── hooks/
│       ├── health-check.sh
│       └── pre-install.sh
│
├── modules/                 📦 Sub-modules (3)
│   ├── rag-engine/         # RAG decision engine
│   ├── remediation-advisor/ # Remediation strategies
│   └── supply-chain-analyzer/ # Supply chain analysis
│
├── apps/                    📱 Applications (3)
│   ├── web-dashboard/      # Web UI
│   ├── api-service/        # REST/gRPC API
│   └── cli-tool/           # CLI tool
│
├── L1-standalone/           🔹 Single-node deployment
│   ├── src/
│   ├── deploy/docker-compose.yml
│   └── README.md
│
├── L2-integrated/           🔹 Production deployment
│   ├── src/
│   ├── deploy/kubernetes/
│   └── README.md
│
├── L3-distributed/          🔹 Multi-cluster
├── L4-resilient/            🔹 HA + DR
├── L5-autonomous/           🔹 Self-healing
│
├── src/                     💻 Shared source code
│   ├── lib/
│   └── types/
│
├── deploy/                  🚀 Deployment configs
│   ├── docker/
│   ├── kubernetes/
│   └── helm/
│
├── tests/                   🧪 Tests
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
└── docs/                    📚 Documentation
    ├── architecture.md
    ├── api-reference.md
    └── deployment.md
```

---

## 🚀 Quick Start

### Option 1: L1-Standalone (Single Machine)

```bash
# For development and testing
cd L1-standalone/
docker-compose up -d

# Access
open http://localhost:3000  # Web Dashboard
curl http://localhost:8080/health  # API Health Check
```

**Use Case**: Local development, demos, small-scale testing

---

### Option 2: L2-Integrated (Production)

```bash
# For production deployment
cd L2-integrated/deploy/kubernetes/

# Deploy
kubectl apply -f namespace.yaml
kubectl apply -f .

# Access
kubectl port-forward svc/ai-advisor-api 8080:8080
```

**Use Case**: Production, multi-replica, integrated with platform

---

## 🎯 Capabilities

### 1. Intelligent Recommendations

```bash
# Request AI recommendation
curl -X POST http://localhost:8080/api/v1/advisor/recommend \
  -H "Content-Type: application/json" \
  -d '{
    "context": {
      "event_type": "pull_request",
      "repository": "my-repo",
      "changes": ["updated dependencies"]
    }
  }'

# Response
{
  "recommendation": {
    "action": "approve_with_conditions",
    "confidence": 0.87,
    "risk_level": "low",
    "reasoning": "Dependencies updated follow policy...",
    "alternatives": [...]
  }
}
```

### 2. Risk Assessment

```bash
# Assess risk
curl -X POST http://localhost:8080/api/v1/advisor/assess-risk \
  -d '{"changes": [...]}'

# Response
{
  "risk_score": 0.23,
  "risk_level": "low",
  "factors": [
    {"factor": "supply_chain_status", "score": 0.1, "weight": 0.3},
    {"factor": "policy_compliance", "score": 0.05, "weight": 0.4}
  ]
}
```

### 3. Remediation Planning

```bash
# Generate remediation plan
curl -X POST http://localhost:8080/api/v1/advisor/plan-remediation \
  -d '{"issue": {...}}'

# Response
{
  "plan": {
    "steps": [...],
    "estimated_time": "5m",
    "confidence": 0.92,
    "auto_executable": true
  }
}
```

---

## 📦 Sub-Modules

### 1. RAG Engine (`modules/rag-engine/`)

- Vector search in knowledge base
- Document retrieval and ranking
- LLM-powered decision generation
- Confidence calculation

**Capabilities**: `rag:v1`, `vector-search:v1`

---

### 2. Remediation Advisor (`modules/remediation-advisor/`)

- Analyzes issues and generates fix strategies
- Evaluates execution risk
- Provides step-by-step remediation plans

**Capabilities**: `remediation-planning:v1`

---

### 3. Supply Chain Analyzer (`modules/supply-chain-analyzer/`)

- SBOM analysis
- Vulnerability scanning
- License compliance checking
- Provenance verification

**Capabilities**: `supply-chain-analysis:v1`

---

## 📱 Applications

### 1. Web Dashboard (`apps/web-dashboard/`)

**Type**: Web Application (React + TypeScript)

```bash
# Run locally
cd apps/web-dashboard/
npm install
npm run dev

# Access: http://localhost:3000
```

**Features**:

- Visual decision explorer
- Risk score dashboard
- Remediation plan viewer
- Supply chain insights

---

### 2. API Service (`apps/api-service/`)

**Type**: REST/gRPC API (Go)

```bash
# Run locally
cd apps/api-service/
go run main.go

# Access: http://localhost:8080
```

**Endpoints**:

- `POST /api/v1/advisor/recommend`
- `POST /api/v1/advisor/assess-risk`
- `POST /api/v1/advisor/plan-remediation`

---

### 3. CLI Tool (`apps/cli-tool/`)

**Type**: Command-line Interface (Go)

```bash
# Install
cd apps/cli-tool/
go install

# Usage
ai-advisor recommend --context pr.json
ai-advisor assess-risk --file changes.json
ai-advisor plan --issue issue.yaml
```

---

## 🔄 L1-L5 Capability Levels

### L1: Standalone

- ✅ **Implemented**
- Single Docker Compose
- Local storage (SQLite + Local vector DB)
- No external dependencies
- **Deploy time**: < 5 minutes

### L2: Integrated

- ✅ **Implemented**
- Kubernetes deployment
- PostgreSQL + Qdrant
- NATS integration
- Multi-replica (2-10)
- **Deploy time**: < 30 minutes

### L3: Distributed

- 🚧 **Planned**
- Multi-cluster deployment
- Data sharding
- Service mesh (Istio)

### L4: Resilient

- 🚧 **Planned**
- High availability
- Disaster recovery
- Cross-region replication

### L5: Autonomous

- 🚧 **Planned**
- Auto-scaling
- Self-healing
- Adaptive learning

---

## 📊 Metrics & Observability

### Prometheus Metrics

```
# Recommendations
advisor_recommendations_total{action="approve",risk="low"} 1234
advisor_recommendations_total{action="reject",risk="high"} 45

# Confidence scores
advisor_confidence_score{quantile="0.5"} 0.82
advisor_confidence_score{quantile="0.95"} 0.91

# Response times
advisor_response_time_seconds{endpoint="/recommend",quantile="0.95"} 0.45
```

### Grafana Dashboard

Import dashboard: `deploy/observability/grafana-dashboard.json`

---

## 🧪 Testing

```bash
# Unit tests
npm test                    # TypeScript/Node
go test ./...              # Go

# Integration tests
cd tests/integration/
./run.sh

# E2E tests
cd tests/e2e/
./run-e2e.sh
```

---

## 🔒 Security & Compliance

### SBOM

```bash
# Generate SBOM
cd L2-integrated/
./scripts/generate-sbom.sh

# Output: sbom.spdx.json
```

### Attestation

All builds are signed and attested:

- Cosign signatures
- In-toto attestations
- Transparency log entries

### Compliance

- ✅ SOC 2 compliant
- ✅ GDPR compliant
- ✅ ISO 27001 aligned

---

## 📚 Documentation

- [Architecture](./docs/architecture.md) - System architecture
- [API Reference](./docs/api-reference.md) - Complete API docs
- [Deployment Guide](./docs/deployment.md) - Production deployment
- [Contributing](./docs/contributing.md) - Contribution guidelines

---

## 🤝 Integration Example

```typescript
// Integrate with your governance workflow
import { AIAdvisorClient } from '@governance/ai-advisor';

const advisor = new AIAdvisorClient({
  endpoint: 'http://ai-advisor-api:8080',
  apiKey: process.env.ADVISOR_API_KEY
});

// Get recommendation
const recommendation = await advisor.recommend({
  context: {
    eventType: 'pull_request',
    repository: 'my-repo',
    changes: [...]
  }
});

if (recommendation.confidence >= 0.9 && recommendation.risk_level === 'low') {
  // Auto-execute
  await executeRemediation(recommendation.plan);
} else {
  // Request human review
  await createReviewRequest(recommendation);
}
```

---

## 📈 Performance

- **Throughput**: 1000 req/s (L2)
- **Latency (p95)**: < 500ms
- **Latency (p99)**: < 1s
- **Availability**: 99.9%

---

## 🛠️ Maintenance

```bash
# Health check
./module/hooks/health-check.sh

# Upgrade
kubectl apply -f L2-integrated/deploy/kubernetes/

# Backup
./scripts/backup.sh

# Restore
./scripts/restore.sh <backup-id>
```

---

## 📞 Support

- **Team**: AI Governance Team
- **Email**: ai-governance@platform.local
- **Slack**: #ai-governance
- **Issues**: [GitHub Issues](https://github.com/governance-platform/ai-advisor/issues)

---

## 📄 License

MIT License - See [LICENSE](./LICENSE) for details
