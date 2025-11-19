#!/bin/bash
# SLO Monitoring and Alerting Configuration Script
# Sets up SLO monitoring based on the Four Golden Signals
# Reference: TOP_LEVEL_OPERATIONAL_WORKFLOW.md Section 5.2

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo "📊 SLO Monitoring Setup"
echo "================================================"
echo ""

CONFIG_DIR="/home/runner/work/ops-core-root-system/ops-core-root-system/08-observability/slos"
mkdir -p "$CONFIG_DIR"

# Create SLO definitions for Backend API
echo -e "${BLUE}Creating Backend API SLO definitions...${NC}"

cat > "$CONFIG_DIR/backend-api-slos.yaml" << 'EOF'
# Backend API Service Level Objectives
# Based on Google SRE Best Practices

apiVersion: monitoring.ai-architect.io/v1
kind: ServiceLevelObjective
metadata:
  name: backend-api-availability
  labels:
    service: backend-api
    tier: L3
spec:
  service: backend-api
  description: "Backend API availability and performance SLOs"
  
  # Availability SLO: 99.9% (Three Nines)
  availability:
    target: 99.9  # percentage
    window: 30d
    errorBudget:
      remaining: 43.2m  # 43.2 minutes per 30 days
      policy:
        onExhaustion:
          - freezeDeployments
          - requirePostmortem
          - escalateToSRE
    
    indicator:
      type: availability
      query: |
        sum(rate(http_requests_total{job="backend",code!~"5.."}[5m])) /
        sum(rate(http_requests_total{job="backend"}[5m]))
  
  # Latency SLO: 95% of requests under 200ms
  latency:
    target: 95.0  # percentage
    threshold: 200ms
    window: 30d
    
    indicators:
      p50:
        query: |
          histogram_quantile(0.50,
            sum(rate(http_request_duration_seconds_bucket{job="backend"}[5m])) by (le)
          )
        target: 100ms
      
      p95:
        query: |
          histogram_quantile(0.95,
            sum(rate(http_request_duration_seconds_bucket{job="backend"}[5m])) by (le)
          )
        target: 200ms
      
      p99:
        query: |
          histogram_quantile(0.99,
            sum(rate(http_request_duration_seconds_bucket{job="backend"}[5m])) by (le)
          )
        target: 500ms
  
  # Error Rate SLO: < 1% error rate
  errorRate:
    target: 99.0  # 99% success = 1% error
    window: 30d
    
    indicator:
      type: error-rate
      query: |
        sum(rate(http_requests_total{job="backend",code=~"5.."}[5m])) /
        sum(rate(http_requests_total{job="backend"}[5m])) * 100
  
  # Alerting Configuration
  alerting:
    # Fast burn rate: 2% of error budget in 1 hour
    - name: fast-burn-rate
      severity: critical
      threshold: 0.02
      window: 1h
      channels:
        - pagerduty
        - slack-critical
    
    # Slow burn rate: 10% of error budget in 6 hours
    - name: slow-burn-rate
      severity: warning
      threshold: 0.10
      window: 6h
      channels:
        - slack-alerts
        - email
    
    # SLO approaching breach
    - name: slo-near-breach
      severity: warning
      condition: errorBudgetRemaining < 20%
      channels:
        - slack-alerts
        - email

  # Report Configuration
  reporting:
    frequency: daily
    recipients:
      - sre-team@ai-architect-platform.com
      - engineering@ai-architect-platform.com
    dashboards:
      - grafana://backend-slo-dashboard
EOF

echo -e "${GREEN}✅ Backend API SLO definition created${NC}"

# Create Prometheus alert rules
echo -e "${BLUE}Creating Prometheus alert rules...${NC}"

mkdir -p "$CONFIG_DIR/../prometheus/alerts"

cat > "$CONFIG_DIR/../prometheus/alerts/slo-alerts.yaml" << 'EOF'
# Prometheus Alert Rules for SLO Monitoring
# Reference: Four Golden Signals

groups:
  - name: slo-availability
    interval: 30s
    rules:
      # Backend API Availability
      - alert: BackendAPIHighErrorRate
        expr: |
          (
            sum(rate(http_requests_total{service="backend",status=~"5.."}[5m])) /
            sum(rate(http_requests_total{service="backend"}[5m]))
          ) > 0.01
        for: 5m
        labels:
          severity: critical
          team: backend
          slo: availability
        annotations:
          summary: "Backend API error rate is {{ $value | humanizePercentage }}"
          description: "Error rate is above 1% threshold for 5 minutes"
          runbook: "https://runbooks.example.com/backend-high-errors"
          dashboard: "https://grafana.example.com/d/backend-slo"
      
      # SLO Error Budget Exhaustion Warning
      - alert: BackendAPIErrorBudgetLow
        expr: |
          (
            1 - (
              sum(rate(http_requests_total{service="backend",status!~"5.."}[30d])) /
              sum(rate(http_requests_total{service="backend"}[30d]))
            )
          ) > 0.0008  # 80% of error budget used
        for: 15m
        labels:
          severity: warning
          team: backend
          slo: error-budget
        annotations:
          summary: "Backend API error budget running low"
          description: "80% of error budget consumed in current 30-day window"
          action: "Consider freezing non-critical deployments"

  - name: slo-latency
    interval: 30s
    rules:
      # Backend API Latency P95
      - alert: BackendAPIHighLatencyP95
        expr: |
          histogram_quantile(0.95,
            sum(rate(http_request_duration_seconds_bucket{service="backend"}[5m])) by (le)
          ) > 0.2
        for: 5m
        labels:
          severity: warning
          team: backend
          slo: latency
        annotations:
          summary: "Backend API P95 latency is {{ $value }}s"
          description: "P95 latency is above 200ms threshold"
          runbook: "https://runbooks.example.com/backend-high-latency"
      
      # Backend API Latency P99
      - alert: BackendAPIHighLatencyP99
        expr: |
          histogram_quantile(0.99,
            sum(rate(http_request_duration_seconds_bucket{service="backend"}[5m])) by (le)
          ) > 0.5
        for: 5m
        labels:
          severity: critical
          team: backend
          slo: latency
        annotations:
          summary: "Backend API P99 latency is {{ $value }}s"
          description: "P99 latency is above 500ms threshold"
          runbook: "https://runbooks.example.com/backend-high-latency"

  - name: slo-saturation
    interval: 30s
    rules:
      # CPU Saturation
      - alert: BackendAPICPUSaturation
        expr: |
          avg(rate(container_cpu_usage_seconds_total{pod=~"backend-.*"}[5m])) > 0.80
        for: 10m
        labels:
          severity: warning
          team: backend
          slo: saturation
        annotations:
          summary: "Backend API CPU usage is {{ $value | humanizePercentage }}"
          description: "CPU usage above 80% for 10 minutes"
          action: "Consider scaling up replicas"
      
      # Memory Saturation
      - alert: BackendAPIMemorySaturation
        expr: |
          avg(container_memory_usage_bytes{pod=~"backend-.*"} / 
              container_spec_memory_limit_bytes{pod=~"backend-.*"}) > 0.85
        for: 10m
        labels:
          severity: warning
          team: backend
          slo: saturation
        annotations:
          summary: "Backend API memory usage is {{ $value | humanizePercentage }}"
          description: "Memory usage above 85% for 10 minutes"
          action: "Check for memory leaks or increase limits"
EOF

echo -e "${GREEN}✅ Prometheus alert rules created${NC}"

# Create Grafana dashboard configuration
echo -e "${BLUE}Creating Grafana SLO dashboard...${NC}"

mkdir -p "$CONFIG_DIR/../grafana/dashboards"

cat > "$CONFIG_DIR/../grafana/dashboards/slo-dashboard.json" << 'EOF'
{
  "dashboard": {
    "title": "Backend API SLO Dashboard",
    "tags": ["slo", "backend", "golden-signals"],
    "timezone": "UTC",
    "panels": [
      {
        "title": "Availability SLO (99.9% target)",
        "type": "gauge",
        "targets": [
          {
            "expr": "sum(rate(http_requests_total{service=\"backend\",status!~\"5..\"}[5m])) / sum(rate(http_requests_total{service=\"backend\"}[5m])) * 100"
          }
        ],
        "fieldConfig": {
          "defaults": {
            "min": 99,
            "max": 100,
            "thresholds": {
              "steps": [
                {"value": 99, "color": "red"},
                {"value": 99.5, "color": "yellow"},
                {"value": 99.9, "color": "green"}
              ]
            }
          }
        }
      },
      {
        "title": "Request Latency (Four Percentiles)",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.50, sum(rate(http_request_duration_seconds_bucket{service=\"backend\"}[5m])) by (le))",
            "legendFormat": "P50"
          },
          {
            "expr": "histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket{service=\"backend\"}[5m])) by (le))",
            "legendFormat": "P95"
          },
          {
            "expr": "histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket{service=\"backend\"}[5m])) by (le))",
            "legendFormat": "P99"
          }
        ]
      },
      {
        "title": "Error Rate (%)",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(http_requests_total{service=\"backend\",status=~\"5..\"}[5m])) / sum(rate(http_requests_total{service=\"backend\"}[5m])) * 100"
          }
        ]
      },
      {
        "title": "Error Budget Remaining (30d window)",
        "type": "gauge",
        "targets": [
          {
            "expr": "43.2 - (43200 * (1 - (sum(rate(http_requests_total{service=\"backend\",status!~\"5..\"}[30d])) / sum(rate(http_requests_total{service=\"backend\"}[30d])))))"
          }
        ],
        "fieldConfig": {
          "defaults": {
            "unit": "m",
            "min": 0,
            "max": 43.2,
            "thresholds": {
              "steps": [
                {"value": 0, "color": "red"},
                {"value": 8.64, "color": "yellow"},
                {"value": 21.6, "color": "green"}
              ]
            }
          }
        }
      }
    ]
  }
}
EOF

echo -e "${GREEN}✅ Grafana SLO dashboard created${NC}"

# Create README for SLO configuration
cat > "$CONFIG_DIR/README.md" << 'EOF'
# SLO Monitoring Configuration

This directory contains Service Level Objective (SLO) definitions and monitoring configuration for the AI Architect Platform.

## Files

- `backend-api-slos.yaml` - SLO definitions for Backend API
- `../prometheus/alerts/slo-alerts.yaml` - Prometheus alert rules
- `../grafana/dashboards/slo-dashboard.json` - Grafana SLO dashboard

## SLO Targets

### Backend API

| Metric | Target | Error Budget (30d) |
|--------|--------|--------------------|
| Availability | 99.9% | 43.2 minutes |
| Latency (P95) | < 200ms | - |
| Latency (P99) | < 500ms | - |
| Error Rate | < 1% | - |

## Usage

### Apply SLO Configuration

```bash
# Prometheus alerts
kubectl apply -f ../prometheus/alerts/slo-alerts.yaml

# Import Grafana dashboard
curl -X POST -H "Content-Type: application/json" \
  -d @../grafana/dashboards/slo-dashboard.json \
  http://admin:admin@localhost:3001/api/dashboards/db
```

### Check SLO Status

```bash
# Check error budget
./scripts/ops/check-error-budget.sh

# View current SLO metrics
curl http://localhost:9090/api/v1/query?query='http_requests_total'
```

## References

- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](../../../TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 5.2
- [BEST_PRACTICES_REFERENCE.md](../../../BEST_PRACTICES_REFERENCE.md) - Section 1.2
- [Google SRE Book - Implementing SLOs](https://sre.google/workbook/implementing-slos/)
EOF

echo ""
echo "================================================"
echo "📊 SLO Monitoring Setup Complete"
echo "================================================"
echo ""
echo -e "${GREEN}✅ Created:${NC}"
echo "  - SLO definitions: $CONFIG_DIR/backend-api-slos.yaml"
echo "  - Prometheus alerts: $CONFIG_DIR/../prometheus/alerts/slo-alerts.yaml"
echo "  - Grafana dashboard: $CONFIG_DIR/../grafana/dashboards/slo-dashboard.json"
echo "  - Documentation: $CONFIG_DIR/README.md"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "  1. Review SLO targets and adjust if needed"
echo "  2. Apply Prometheus alert rules to your cluster"
echo "  3. Import Grafana dashboard"
echo "  4. Configure PagerDuty/Slack webhooks for alerts"
echo "  5. Schedule weekly SLO review meetings"
echo ""
