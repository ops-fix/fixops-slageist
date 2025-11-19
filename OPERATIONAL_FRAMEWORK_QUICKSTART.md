# Top-Level Operational Framework - Quick Start Guide

# 頂級操作框架 - 快速入門指南

> **快速導航**: 從這裡開始了解和使用頂級操作流程框架  
> **Quick Navigation**: Start here to understand and use the top-level operational framework

---

## Overview | 概述

This guide provides a quick overview of the **Top-Level Operational Workflow Framework** implemented for the AI Architect Platform. The framework follows industry-leading best practices from Google SRE, DORA, and ITIL v4.

本指南提供了為 AI 架構平台實施的**頂級操作流程框架**的快速概述。該框架遵循 Google SRE、DORA 和 ITIL v4 的行業領先最佳實踐。

---

## 📚 Documentation Structure | 文檔結構

### 1. Core Framework Document | 核心框架文檔

**File**: [`TOP_LEVEL_OPERATIONAL_WORKFLOW.md`](./TOP_LEVEL_OPERATIONAL_WORKFLOW.md)

**Contents** (45+ pages):

- Operational Framework Overview
- Core Operational Processes
- Tier-Based Operations (L1-L5)
- Automation & Self-Healing
- Monitoring & Observability
- Incident Management
- Change Management
- Capacity Planning
- Security Operations
- Best Practices & References

**When to Use**: Reference this for understanding the overall operational framework and tier-specific requirements.

### 2. Best Practices Reference | 最佳實踐參考

**File**: [`BEST_PRACTICES_REFERENCE.md`](./BEST_PRACTICES_REFERENCE.md)

**Contents** (80+ pages):

- Site Reliability Engineering (SRE)
- DevOps & DORA Metrics
- ITIL v4 Service Management
- Security & Compliance Standards
- Cloud Native Computing
- GitOps Practices
- Observability Standards
- Implementation guides with code examples

**When to Use**: Deep dive into specific best practices and industry standards with implementation examples.

### 3. Operational Runbooks | 操作手冊

**Directory**: [`operational-runbooks/`](./operational-runbooks/)

**Available Runbooks**:

- **RB-001**: [Daily Health Check](./operational-runbooks/01-daily-health-check.md) - 日常健康檢查
- **RB-005**: [Incident Response Guide](./operational-runbooks/05-incident-response.md) - 事件響應指南
- **Template**: [Runbook Template](./operational-runbooks/README.md#runbook-template) - 操作手冊模板

**Planned Runbooks** (12 more):

- System Startup & Shutdown
- Service Restart Procedures
- Log Analysis & Troubleshooting
- Outage Recovery
- Database Recovery
- Rollback Procedures
- Deployment Procedures
- Configuration Changes
- Scaling Operations
- Patch Management
- Security Incident Response
- Vulnerability Remediation
- Access Management
- Backup & Restore

**When to Use**: Step-by-step procedures for specific operational tasks.

### 4. Automation Scripts | 自動化腳本

**Directory**: `scripts/ops/`

**Available Scripts**:

- **daily-health-check.sh**: Automated comprehensive health check
  ```bash
  ./scripts/ops/daily-health-check.sh
  ```

**When to Use**: Automate routine operational tasks.

---

## 🚀 Quick Start | 快速開始

### For Operations Teams | 運維團隊

1. **Daily Operations** | 每日運維

   ```bash
   # Run daily health check
   ./scripts/ops/daily-health-check.sh

   # Review the report
   cat /tmp/daily-health-$(date +%Y%m%d).md
   ```

2. **Incident Response** | 事件響應
   - Follow [Incident Response Guide](./operational-runbooks/05-incident-response.md)
   - Use severity matrix: P0 (Critical) → P4 (Info)
   - Document everything in incident ticket

3. **Change Management** | 變更管理
   - Review [Change Management section](./TOP_LEVEL_OPERATIONAL_WORKFLOW.md#7-change-management)
   - Classify change: Standard / Normal / Emergency
   - Follow approval workflow

### For SRE Teams | SRE 團隊

1. **Set SLOs** | 設置 SLO
   - Review [SLO section](./BEST_PRACTICES_REFERENCE.md#service-level-objectives-slos)
   - Define 2-5 key SLOs
   - Calculate error budgets
   - Set up monitoring

2. **Monitor Golden Signals** | 監控黃金信號
   - Latency (P95, P99)
   - Traffic (RPS)
   - Errors (error rate)
   - Saturation (resource utilization)

3. **Reduce Toil** | 減少苦差事
   - Identify repetitive manual tasks
   - Prioritize automation (high impact + high frequency)
   - Measure toil percentage (target < 50%)

### For DevOps Teams | DevOps 團隊

1. **Track DORA Metrics** | 追蹤 DORA 指標
   - Deployment Frequency
   - Lead Time for Changes
   - Time to Restore Service (MTTR)
   - Change Failure Rate

2. **Implement CI/CD** | 實施 CI/CD
   - Review [GitOps section](./BEST_PRACTICES_REFERENCE.md#6-gitops-practices)
   - Set up automated deployments
   - Implement canary deployments
   - Use feature flags

3. **Observability** | 可觀測性
   - Implement OpenTelemetry
   - Centralized logging
   - Distributed tracing
   - Metrics collection

### For Security Teams | 安全團隊

1. **Security Operations** | 安全運維
   - Review [Security Operations](./TOP_LEVEL_OPERATIONAL_WORKFLOW.md#9-security-operations)
   - Implement automated scanning
   - Vulnerability management
   - Incident response

2. **Compliance** | 合規
   - Follow [ISO 27001 controls](./BEST_PRACTICES_REFERENCE.md#41-isoiec-27001)
   - Implement CIS Controls
   - Regular security audits
   - Documentation and evidence

---

## 🎯 Key Concepts | 關鍵概念

### Tier-Based Operations | 分層運維

The framework aligns with the L1-L5 tiered architecture:

| Tier   | Operations Level | DORA Performance | Example                                    |
| ------ | ---------------- | ---------------- | ------------------------------------------ |
| **L1** | Baseline         | Low              | Manual deploys, basic monitoring           |
| **L2** | Integration      | Medium           | Automated deploys, centralized logging     |
| **L3** | Enterprise       | High             | E2E testing, policy compliance, canary     |
| **L4** | Production       | High-Elite       | HA/DR, chaos engineering, SLO monitoring   |
| **L5** | Autonomous       | Elite            | AI-driven self-healing, predictive scaling |

### DORA Metrics Targets | DORA 指標目標

| Metric               | Elite     | High           | Medium           | Low       |
| -------------------- | --------- | -------------- | ---------------- | --------- |
| Deployment Frequency | On-demand | Daily-Weekly   | Weekly-Monthly   | < Monthly |
| Lead Time            | < 1 hour  | 1 day - 1 week | 1 week - 1 month | > 1 month |
| MTTR                 | < 1 hour  | < 1 day        | 1 day - 1 week   | > 1 week  |
| Change Failure Rate  | 0-15%     | 16-30%         | 31-45%           | 46-60%    |

### SLO Example | SLO 示例

```yaml
# Availability SLO
service: backend-api
slo:
  type: availability
  target: 99.9% # "Three nines"
  window: 30d
  errorBudget: 43.2m # 43.2 minutes per month

# Calculation
# 30 days = 43,200 minutes
# 99.9% availability = 0.1% downtime allowed
# 43,200 × 0.001 = 43.2 minutes
```

---

## 📋 Checklists | 檢查清單

### Daily Operations Checklist | 每日運維檢查清單

- [ ] Run daily health check
- [ ] Review monitoring dashboards
- [ ] Check active alerts
- [ ] Verify backup status
- [ ] Review capacity metrics
- [ ] Check security scan results
- [ ] Update team on any issues

### Weekly Operations Checklist | 每週運維檢查清單

- [ ] CAB meeting (Change Advisory Board)
- [ ] Review pending changes
- [ ] SLO compliance report
- [ ] Capacity trending analysis
- [ ] Security vulnerability review
- [ ] DORA metrics calculation
- [ ] Update on-call schedule

### Monthly Operations Checklist | 每月運維檢查清單

- [ ] Monthly operational review
- [ ] Capacity planning update
- [ ] Disaster recovery test
- [ ] Security compliance audit
- [ ] Documentation updates
- [ ] Process improvement review
- [ ] Team retrospective

---

## 🔗 Related Documentation | 相關文檔

### Existing Platform Documentation

- [OPERATIONS_MANUAL.md](./OPERATIONS_MANUAL.md) - Original operations manual
- [AUTOMATION_PLAYBOOK.md](./AUTOMATION_PLAYBOOK.md) - Automation workflows
- [TIER_STRUCTURE_GUIDE.md](./TIER_STRUCTURE_GUIDE.md) - L1-L5 tier implementation
- [GOVERNANCE.manifest.json](./GOVERNANCE.manifest.json) - Governance policies
- [MODULE_CATALOG.md](./MODULE_CATALOG.md) - Module catalog and structure

### GitHub Workflows

- [.github/workflows/](/.github/workflows/) - CI/CD pipelines
- [.github/workflows/README.md](/.github/workflows/README.md) - Workflow documentation

---

## 🛠️ Tools & Technologies | 工具與技術

### Monitoring & Observability

- **Prometheus**: Metrics collection
- **Grafana**: Dashboards and visualization
- **Loki**: Log aggregation
- **Jaeger**: Distributed tracing
- **AlertManager**: Alert routing and management

### CI/CD & GitOps

- **GitHub Actions**: CI/CD pipelines
- **ArgoCD / Flux**: GitOps deployment
- **Docker**: Containerization
- **Kubernetes**: Container orchestration

### Security

- **Trivy**: Container scanning
- **Semgrep**: Static analysis
- **TruffleHog**: Secret scanning
- **npm audit / pnpm audit**: Dependency scanning

### Incident Management

- **PagerDuty**: On-call and alerting
- **Jira**: Ticket tracking
- **Slack**: Team communication
- **StatusPage.io**: Status page

---

## 📞 Support & Contact | 支持與聯繫

### For Questions | 問題諮詢

- **Operations**: operations@ai-architect-platform.com
- **SRE**: sre@ai-architect-platform.com
- **Security**: security@ai-architect-platform.com
- **DevOps**: devops@ai-architect-platform.com

### For Emergencies | 緊急情況

- **On-Call**: oncall@ai-architect-platform.com
- **PagerDuty**: Critical alerts trigger automatic pages
- **Slack**: #incidents channel

### Escalation Path | 升級路徑

1. **L1**: On-call engineer
2. **L2**: Team lead / Senior engineer
3. **L3**: Engineering manager / VP Engineering
4. **L4**: CTO / CEO (P0 incidents only)

---

## 🎓 Training & Resources | 培訓與資源

### Recommended Learning Path | 推薦學習路徑

1. **Week 1**: Read core framework document
2. **Week 2**: Study best practices reference
3. **Week 3**: Practice with runbooks
4. **Week 4**: Hands-on with automation scripts

### External Resources | 外部資源

1. **Google SRE Book**: https://sre.google/books/
2. **DORA State of DevOps**: https://dora.dev/
3. **ITIL 4 Foundation**: https://www.axelos.com/
4. **Kubernetes Docs**: https://kubernetes.io/docs/
5. **CNCF Trail Map**: https://github.com/cncf/trailmap

### Internal Training | 內部培訓

- Monthly SRE knowledge sharing
- Quarterly incident response drills
- Bi-annual disaster recovery exercises
- Continuous learning sessions

---

## 🔄 Continuous Improvement | 持續改進

### Review Schedule | 審查計劃

- **Weekly**: Active incidents and changes
- **Monthly**: Operational metrics and processes
- **Quarterly**: Framework and documentation updates
- **Annually**: Complete operational audit

### Feedback | 反饋

We welcome feedback on this operational framework!

- Create an issue: [GitHub Issues](https://github.com/root-gov-dev/ops-core-root-system/issues)
- Submit a PR: Improvements to documentation or automation
- Contact: engineering@ai-architect-platform.com

---

## 📜 Version History | 版本歷史

| Version | Date       | Changes                                          |
| ------- | ---------- | ------------------------------------------------ |
| 1.0.0   | 2025-11-17 | Initial release - Complete operational framework |

---

## 📄 License | 許可證

Apache License 2.0 - See [LICENSE](./LICENSE) for details

---

**Maintained by**: Platform Engineering Team  
**Last Updated**: 2025-11-17  
**Next Review**: 2026-02-17  
**Status**: Production Ready ✅
