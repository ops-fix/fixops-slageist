# SLO Monitoring Configuration

This directory contains Service Level Objective (SLO) definitions and monitoring configuration for the AI Architect Platform.

## Files

- `backend-api-slos.yaml` - SLO definitions for Backend API
- `../prometheus/alerts/slo-alerts.yaml` - Prometheus alert rules
- `../grafana/dashboards/slo-dashboard.json` - Grafana SLO dashboard

## SLO Targets

### Backend API

| Metric        | Target  | Error Budget (30d) |
| ------------- | ------- | ------------------ |
| Availability  | 99.9%   | 43.2 minutes       |
| Latency (P95) | < 200ms | -                  |
| Latency (P99) | < 500ms | -                  |
| Error Rate    | < 1%    | -                  |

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
