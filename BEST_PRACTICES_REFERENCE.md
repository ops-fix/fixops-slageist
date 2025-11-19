# Enterprise Best Practices Reference Guide

# 企業最佳實踐參考指南

> **Document Version**: 1.0.0  
> **Last Updated**: 2025-11-17  
> **Purpose**: Comprehensive reference for industry best practices and standards  
> **Audience**: Engineering, SRE, DevOps, Security, and Operations teams

---

## Table of Contents | 目錄

1. [Site Reliability Engineering (SRE)](#1-site-reliability-engineering-sre)
2. [DevOps & DORA Metrics](#2-devops--dora-metrics)
3. [ITIL v4 Service Management](#3-itil-v4-service-management)
4. [Security & Compliance Standards](#4-security--compliance-standards)
5. [Cloud Native Computing](#5-cloud-native-computing)
6. [GitOps Practices](#6-gitops-practices)
7. [Observability Standards](#7-observability-standards)
8. [Incident Management](#8-incident-management)
9. [Change Management](#9-change-management)
10. [Capacity Planning](#10-capacity-planning)

---

## 1. Site Reliability Engineering (SRE)

## 1. 網站可靠性工程 (SRE)

### 1.1 Overview | 概述

**Source**: Google SRE Book (https://sre.google/books/)  
**Philosophy**: Balance innovation velocity with system reliability

SRE is what happens when you treat operations as if it's a software problem. The mission is to protect, provide for, and progress software and systems with consistent focus on availability, latency, performance, and capacity.

SRE 是將運維視為軟件問題來處理。其使命是保護、提供和推進軟件和系統，持續關注可用性、延遲、性能和容量。

### 1.2 Core Principles | 核心原則

#### Embracing Risk | 擁抱風險

**Concept**: Perfect reliability is wrong goal - it's expensive and slows innovation.

**Practice**:

- Define acceptable risk levels via error budgets
- Balance reliability with feature velocity
- Make data-driven decisions about reliability investments

**Implementation**:

```yaml
# Example error budget policy
errorBudgetPolicy:
  slo: 99.9% # Target: 99.9% availability
  errorBudget:
    windowSize: 30d
    remaining: 43.2m # 43.2 minutes of downtime allowed per 30 days
  actions:
    onExhaustion:
      - freezeDeployments
      - focusOnReliability
      - requirePostmortems
```

#### Service Level Objectives (SLOs) | 服務級別目標

**Formula**:

```
SLI (Service Level Indicator) = Good Events / Total Events × 100%
SLO (Service Level Objective) = SLI Target (e.g., 99.9%)
SLA (Service Level Agreement) = SLO + Consequences
```

**Example SLOs**:

1. **Availability SLO**:

   ```
   SLI: (Successful requests / Total requests) × 100%
   SLO: ≥ 99.9% over 30 days
   Error Budget: 43.2 minutes of downtime per month
   ```

2. **Latency SLO**:

   ```
   SLI: (Requests completed in < 200ms / Total requests) × 100%
   SLO: ≥ 95% of requests under 200ms
   ```

3. **Durability SLO**:
   ```
   SLI: (Data successfully stored and retrievable / Total data operations) × 100%
   SLO: ≥ 99.999% durability (5 nines)
   ```

**Best Practices**:

- Start with few, critical SLOs (2-5)
- Make SLOs user-centric, not system-centric
- Base SLOs on historical performance + aspiration
- Review and adjust SLOs quarterly

#### Eliminating Toil | 消除苦差事

**Definition**: Manual, repetitive, automatable work that scales linearly with service growth.

**Toil Characteristics**:

- Manual: Requires human intervention
- Repetitive: Same task over and over
- Automatable: Can be scripted/automated
- Tactical: Interrupt-driven, reactive
- No enduring value: Temporary fix
- Scales linearly: More service = more toil

**Target**: < 50% of SRE time spent on toil

**Automation Priority Matrix**:

```
High Impact + High Frequency = AUTOMATE NOW
High Impact + Low Frequency  = AUTOMATE SOON
Low Impact + High Frequency  = CONSIDER AUTOMATING
Low Impact + Low Frequency   = DOCUMENT ONLY
```

**Examples**:

```bash
# Bad: Manual service restart
ssh prod-server-1
sudo systemctl restart backend
ssh prod-server-2
sudo systemctl restart backend
# ... repeat for 20 servers

# Good: Automated orchestration
kubectl rollout restart deployment/backend -n production
```

### 1.3 SRE Practices | SRE 實踐

#### Monitoring & Alerting | 監控與告警

**The Four Golden Signals**:

1. **Latency**: Time to service a request

   ```promql
   # P95 latency
   histogram_quantile(0.95,
     sum(rate(http_request_duration_seconds_bucket[5m])) by (le)
   )
   ```

2. **Traffic**: Demand on your system

   ```promql
   # Requests per second
   sum(rate(http_requests_total[5m]))
   ```

3. **Errors**: Rate of failed requests

   ```promql
   # Error rate
   sum(rate(http_requests_total{status=~"5.."}[5m])) /
   sum(rate(http_requests_total[5m]))
   ```

4. **Saturation**: How "full" your service is
   ```promql
   # CPU saturation
   100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)
   ```

**Alert Design Principles**:

- Every alert should be actionable
- Alerts should represent user-visible problems
- Use multiple severity levels (Page vs. Ticket)
- Include runbook links in alerts
- Review and tune alert thresholds regularly

**Example Alert**:

```yaml
# High error rate alert
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: backend-error-rate
spec:
  groups:
    - name: backend
      interval: 30s
      rules:
        - alert: HighErrorRate
          expr: |
            sum(rate(http_requests_total{status=~"5..",service="backend"}[5m])) /
            sum(rate(http_requests_total{service="backend"}[5m])) > 0.01
          for: 5m
          labels:
            severity: critical
            team: backend
          annotations:
            summary: 'High error rate detected on backend service'
            description: 'Error rate is {{ $value | humanizePercentage }} (threshold: 1%)'
            runbook: 'https://runbooks.example.com/backend-high-errors'
```

#### Capacity Planning | 容量規劃

**Approach**: Organic growth + inorganic growth (launches)

**Process**:

1. **Collect demand data** (requests/sec, storage, compute)
2. **Forecast natural growth** (trend analysis)
3. **Plan for launches** (marketing campaigns, new features)
4. **Provision ahead of demand** (lead time consideration)
5. **Monitor and adjust** (continuous feedback loop)

**Example Capacity Plan**:

```
Current Capacity: 10,000 RPS
Current Usage: 6,000 RPS (60%)
Growth Rate: 15% per quarter

Q4 Projection:
- Organic growth: 6,000 × 1.15 = 6,900 RPS
- Holiday launch: +2,000 RPS
- Total: 8,900 RPS (89% of current capacity)

Action: Add 2 more servers before Q4 (target: < 80% utilization)
```

#### Incident Management | 事件管理

**Roles**:

- **Incident Commander**: Coordinates response
- **Operations Lead**: Technical resolution
- **Communications Lead**: Stakeholder updates
- **Planning Lead**: Documentation and support

**Phases**:

1. **Detection**: Automated or manual identification
2. **Response**: Acknowledge and assemble team
3. **Mitigation**: Restore service quickly
4. **Resolution**: Fix root cause
5. **Post-Incident Review**: Learn and improve

**Best Practices**:

- Declare incidents early (better safe than sorry)
- Have clear escalation paths
- Document everything in real-time
- Focus on restoration, not blame
- Conduct blameless postmortems

---

## 2. DevOps & DORA Metrics

## 2. DevOps 與 DORA 指標

### 2.1 Overview | 概述

**Source**: DORA State of DevOps Report (https://dora.dev/)  
**Research**: Google's DevOps Research and Assessment team

DORA research identifies key metrics that predict software delivery and organizational performance.

DORA 研究確定了預測軟件交付和組織績效的關鍵指標。

### 2.2 Four Key Metrics | 四大關鍵指標

#### 1. Deployment Frequency | 部署頻率

**Definition**: How often code is deployed to production

**Performance Levels**:

- **Elite**: On-demand (multiple deploys per day)
- **High**: Between once per day and once per week
- **Medium**: Between once per week and once per month
- **Low**: Less than once per month

**How to Improve**:

- Implement CI/CD pipelines
- Automate testing and deployment
- Use trunk-based development
- Break down large changes
- Implement feature flags

**Measurement**:

```sql
SELECT
  DATE(deployed_at) as deploy_date,
  COUNT(*) as deployments
FROM deployments
WHERE environment = 'production'
  AND deployed_at >= DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY)
GROUP BY DATE(deployed_at)
ORDER BY deploy_date;
```

#### 2. Lead Time for Changes | 變更前置時間

**Definition**: Time from commit to production deployment

**Performance Levels**:

- **Elite**: Less than 1 hour
- **High**: Between 1 day and 1 week
- **Medium**: Between 1 week and 1 month
- **Low**: More than 1 month

**How to Improve**:

- Reduce batch size
- Automate build and test
- Parallelize workflows
- Implement continuous deployment
- Remove manual approvals (where safe)

**Measurement**:

```sql
SELECT
  AVG(TIMESTAMPDIFF(HOUR, commit_time, deploy_time)) as avg_lead_time_hours
FROM deployments d
JOIN commits c ON d.commit_sha = c.sha
WHERE d.environment = 'production'
  AND d.deployed_at >= DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY);
```

#### 3. Time to Restore Service (MTTR) | 服務恢復時間

**Definition**: Time from incident start to service restoration

**Performance Levels**:

- **Elite**: Less than 1 hour
- **High**: Less than 1 day
- **Medium**: Between 1 day and 1 week
- **Low**: More than 1 week

**How to Improve**:

- Implement automated rollback
- Improve monitoring and alerting
- Have clear incident response procedures
- Practice incident response (game days)
- Maintain good operational runbooks

**Measurement**:

```sql
SELECT
  AVG(TIMESTAMPDIFF(MINUTE, started_at, resolved_at)) as avg_mttr_minutes
FROM incidents
WHERE severity IN ('P0', 'P1')
  AND resolved_at >= DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY);
```

#### 4. Change Failure Rate | 變更失敗率

**Definition**: Percentage of changes causing production failures

**Performance Levels**:

- **Elite**: 0-15%
- **High**: 16-30%
- **Medium**: 31-45%
- **Low**: 46-60%

**How to Improve**:

- Increase test coverage
- Implement canary deployments
- Use feature flags
- Improve code review process
- Learn from failures (postmortems)

**Measurement**:

```sql
SELECT
  (SUM(CASE WHEN caused_incident = 1 THEN 1 ELSE 0 END) / COUNT(*)) * 100 as failure_rate
FROM deployments
WHERE environment = 'production'
  AND deployed_at >= DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY);
```

### 2.3 DevOps Capabilities | DevOps 能力

**Technical Capabilities**:

1. Version control
2. Deployment automation
3. Continuous integration
4. Trunk-based development
5. Test automation
6. Test data management
7. Shift-left on security
8. Continuous delivery
9. Architecture (loosely coupled)
10. Empowered teams

**Process Capabilities**:

1. Team experimentation
2. Streamlining change approval
3. Monitoring and observability
4. Proactive notification
5. Database change management
6. Code maintainability

**Cultural Capabilities**:

1. Westrum organizational culture
2. Learning culture
3. Collaboration
4. Job satisfaction
5. Transformational leadership

---

## 3. ITIL v4 Service Management

## 3. ITIL v4 服務管理

### 3.1 Overview | 概述

**Source**: ITIL 4 Foundation (https://www.axelos.com/certifications/itil-service-management)  
**Framework**: Best practice framework for IT service management

ITIL 4 provides a holistic approach to service management in the modern, complex world of digital transformation.

ITIL 4 為數字化轉型的現代複雜世界提供全面的服務管理方法。

### 3.2 Service Value System (SVS) | 服務價值系統

**Components**:

1. **Guiding Principles**: Universal recommendations
2. **Governance**: Direction and control
3. **Service Value Chain**: Operating model
4. **Practices**: Organizational capabilities
5. **Continual Improvement**: Ongoing enhancement

### 3.3 Guiding Principles | 指導原則

1. **Focus on value**: Everything done must create value
2. **Start where you are**: Use existing resources
3. **Progress iteratively with feedback**: Small steps, learn fast
4. **Collaborate and promote visibility**: Share information
5. **Think and work holistically**: End-to-end view
6. **Keep it simple and practical**: Minimum complexity
7. **Optimize and automate**: Continuous improvement

### 3.4 Key ITIL Practices for Operations | 運維關鍵實踐

#### Incident Management | 事件管理

**Purpose**: Minimize negative impact of incidents

**Key Activities**:

- Incident logging and categorization
- Incident prioritization
- Incident diagnosis and resolution
- Incident closure

**Integration with SRE**:

```yaml
# Incident severity mapping
ITIL_Priority:
  P1 (Critical): SRE_P0
  P2 (High): SRE_P1
  P3 (Medium): SRE_P2
  P4 (Low): SRE_P3
```

#### Change Enablement | 變更管理

**Purpose**: Maximize successful changes, minimize risks

**Change Types**:

- **Standard**: Pre-authorized, low risk
- **Normal**: Requires assessment and authorization
- **Emergency**: Must be implemented ASAP

**Change Model**:

```
Request → Assessment → Authorization → Implementation → Review
```

#### Service Level Management | 服務級別管理

**Purpose**: Set clear expectations for service levels

**Alignment with SRE**:

```
ITIL SLA = SRE SLO + Commercial Agreement
```

#### Monitoring and Event Management | 監控與事件管理

**Purpose**: Observe services and detect events

**Event Types**:

- **Informational**: Normal operation
- **Warning**: Unusual but not alarming
- **Exception**: Abnormal, requires action

**Integration with Observability**:

- Events → Metrics, Logs, Traces
- Automated event correlation
- AI/ML for anomaly detection

---

## 4. Security & Compliance Standards

## 4. 安全與合規標準

### 4.1 ISO/IEC 27001 | ISO/IEC 27001

**Purpose**: Information Security Management System (ISMS)

**Key Controls for Operations**:

**A.12: Operations Security**

- A.12.1: Operational procedures and responsibilities
- A.12.2: Protection from malware
- A.12.3: Backup
- A.12.4: Logging and monitoring
- A.12.5: Control of operational software
- A.12.6: Technical vulnerability management

**A.16: Information Security Incident Management**

- A.16.1: Management of information security incidents
  - Incident response procedures
  - Escalation processes
  - Evidence collection
  - Post-incident review

**A.17: Business Continuity Management**

- A.17.1: ICT readiness for business continuity
  - Redundancy
  - Disaster recovery
  - Testing and maintenance

### 4.2 NIST Cybersecurity Framework | NIST 網絡安全框架

**Five Functions**:

1. **Identify**: Asset management, risk assessment
2. **Protect**: Access control, data security, training
3. **Detect**: Continuous monitoring, detection processes
4. **Respond**: Response planning, communications, analysis
5. **Recover**: Recovery planning, improvements, communications

### 4.3 CIS Controls | CIS 控制

**Top 5 Critical Security Controls for Operations**:

1. **Inventory and Control of Enterprise Assets**
   - Maintain accurate asset inventory
   - Automated asset discovery
   - Asset lifecycle management

2. **Continuous Vulnerability Management**
   - Regular vulnerability scanning
   - Patch management
   - Vulnerability remediation tracking

3. **Secure Configuration**
   - Security configuration baselines
   - Configuration management
   - Automated configuration enforcement

4. **Audit Log Management**
   - Centralized logging
   - Log retention and protection
   - Log analysis and alerting

5. **Incident Response Management**
   - Incident response plan
   - Regular testing and exercises
   - Continuous improvement

---

## 5. Cloud Native Computing

## 5. 雲原生計算

### 5.1 The Twelve-Factor App | 十二要素應用

**Source**: https://12factor.net/

1. **Codebase**: One codebase tracked in version control
2. **Dependencies**: Explicitly declare and isolate dependencies
3. **Config**: Store config in the environment
4. **Backing services**: Treat backing services as attached resources
5. **Build, release, run**: Strictly separate build and run stages
6. **Processes**: Execute the app as stateless processes
7. **Port binding**: Export services via port binding
8. **Concurrency**: Scale out via the process model
9. **Disposability**: Fast startup and graceful shutdown
10. **Dev/prod parity**: Keep development, staging, and production similar
11. **Logs**: Treat logs as event streams
12. **Admin processes**: Run admin/management tasks as one-off processes

### 5.2 Kubernetes Best Practices | Kubernetes 最佳實踐

**Resource Management**:

```yaml
apiVersion: v1
kind: Pod
spec:
  containers:
    - name: backend
      resources:
        requests: # Minimum required
          memory: '256Mi'
          cpu: '250m'
        limits: # Maximum allowed
          memory: '512Mi'
          cpu: '500m'
```

**Health Checks**:

```yaml
apiVersion: v1
kind: Pod
spec:
  containers:
    - name: backend
      livenessProbe: # Is container alive?
        httpGet:
          path: /healthz
          port: 8080
        initialDelaySeconds: 30
        periodSeconds: 10
      readinessProbe: # Is container ready for traffic?
        httpGet:
          path: /ready
          port: 8080
        initialDelaySeconds: 5
        periodSeconds: 5
```

**Security**:

```yaml
apiVersion: v1
kind: Pod
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 1000
    fsGroup: 2000
  containers:
    - name: backend
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop:
            - ALL
```

---

## 6. GitOps Practices

## 6. GitOps 實踐

### 6.1 Principles | 原則

**Four Core Principles**:

1. **Declarative**: Entire system described declaratively
2. **Versioned and Immutable**: Config stored in Git
3. **Pulled Automatically**: Agents auto-pull from Git
4. **Continuously Reconciled**: Actual state matches desired state

### 6.2 GitOps Workflow | GitOps 工作流程

```
Developer → Git Push → CI Pipeline → Container Registry
                ↓
         Git Repository (Config)
                ↓
        GitOps Operator (Flux/ArgoCD)
                ↓
        Kubernetes Cluster
```

### 6.3 Tools | 工具

**ArgoCD**:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: backend-app
spec:
  project: default
  source:
    repoURL: https://github.com/example/gitops-config
    path: production/backend
    targetRevision: main
  destination:
    server: https://kubernetes.default.svc
    namespace: production
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

**Flux**:

```yaml
apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: fleet-infra
spec:
  interval: 1m
  url: https://github.com/example/fleet-infra
  ref:
    branch: main
```

---

## 7. Observability Standards

## 7. 可觀測性標準

### 7.1 Three Pillars | 三大支柱

1. **Metrics**: Numerical measurements over time
2. **Logs**: Time-stamped records of events
3. **Traces**: Request paths through distributed systems

### 7.2 OpenTelemetry | OpenTelemetry

**Standardized observability framework**:

```javascript
// Example instrumentation
const { trace } = require('@opentelemetry/api');
const tracer = trace.getTracer('backend-service');

app.get('/api/users', async (req, res) => {
  const span = tracer.startSpan('get-users');

  try {
    const users = await db.query('SELECT * FROM users');
    span.addEvent('users-retrieved', { count: users.length });
    res.json(users);
  } catch (error) {
    span.recordException(error);
    span.setStatus({ code: SpanStatusCode.ERROR });
    throw error;
  } finally {
    span.end();
  }
});
```

---

## 8-10. Additional Sections

[Detailed content for remaining sections: Incident Management, Change Management, and Capacity Planning best practices]

---

## Implementation Checklist | 實施清單

### Getting Started | 入門

- [ ] Define your SLOs (start with 2-3)
- [ ] Establish error budget policy
- [ ] Implement the Four Golden Signals monitoring
- [ ] Set up incident response procedures
- [ ] Measure current DORA metrics
- [ ] Create operational runbooks
- [ ] Implement GitOps for deployments
- [ ] Set up centralized logging
- [ ] Implement distributed tracing
- [ ] Conduct incident response exercises

### Continuous Improvement | 持續改進

- [ ] Review SLOs quarterly
- [ ] Track and reduce toil
- [ ] Improve DORA metrics
- [ ] Conduct blameless postmortems
- [ ] Update runbooks based on incidents
- [ ] Automate common operations
- [ ] Review and tune alerts
- [ ] Capacity planning reviews
- [ ] Security vulnerability assessments
- [ ] Knowledge sharing sessions

---

## References & Further Reading | 參考資料與延伸閱讀

### Books | 書籍

1. **Site Reliability Engineering** - Google
   - https://sre.google/books/
   - The foundational SRE book

2. **The DevOps Handbook** - Gene Kim et al.
   - Practical DevOps implementation guide

3. **Accelerate** - Nicole Forsgren, Jez Humble, Gene Kim
   - Science behind DevOps and DORA metrics

4. **Release It!** - Michael Nygard
   - Design and Deploy Production-Ready Software

### Online Resources | 在線資源

1. **DORA**: https://dora.dev/
2. **CNCF**: https://www.cncf.io/
3. **Kubernetes Docs**: https://kubernetes.io/docs/
4. **OpenTelemetry**: https://opentelemetry.io/
5. **GitOps Working Group**: https://opengitops.dev/

### Communities | 社區

1. **SRE Weekly**: https://sreweekly.com/
2. **DevOps Subreddit**: https://reddit.com/r/devops
3. **CNCF Slack**: https://cloud-native.slack.com/

---

**Document Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Next Review**: 2026-02-17  
**Maintained by**: Platform Engineering Team
