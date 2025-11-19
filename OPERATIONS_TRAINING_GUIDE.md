# Operations Team Training Guide

# 運維團隊培訓指南

> **Version**: 1.0.0  
> **Last Updated**: 2025-11-17  
> **Training Duration**: 4 weeks  
> **Target Audience**: Operations, SRE, DevOps teams

---

## Training Overview | 培訓概述

This comprehensive training program prepares team members to operate and maintain the AI Architect Platform using the enterprise operational framework based on Google SRE, DORA, and ITIL v4 standards.

本綜合培訓計劃為團隊成員準備使用基於 Google SRE、DORA 和 ITIL v4 標準的企業操作框架來操作和維護 AI 架構平台。

### Learning Objectives | 學習目標

By the end of this training, participants will be able to:

1. **Understand** the L1-L5 operational framework and tier-specific requirements
2. **Execute** daily operational tasks using standardized runbooks
3. **Monitor** system health using the Four Golden Signals
4. **Respond** to incidents following the P0-P4 severity framework
5. **Deploy** applications using GitOps and progressive delivery
6. **Maintain** SLOs and manage error budgets
7. **Automate** operational tasks using provided scripts

---

## Training Schedule | 培訓計劃

### Week 1: Foundations | 第一週：基礎

#### Day 1: Platform Overview

**Duration**: 4 hours

**Topics**:

- AI Architect Platform architecture
- L1-L5 tier structure
- Core services and dependencies
- Environment overview (dev, staging, production)

**Materials**:

- [README.md](../README.md)
- [TIER_STRUCTURE_GUIDE.md](../TIER_STRUCTURE_GUIDE.md)
- [MODULE_CATALOG.md](../MODULE_CATALOG.md)

**Hands-on**:

- Access and navigate different environments
- Run basic docker-compose commands
- Explore service logs

#### Day 2: Operational Framework Introduction

**Duration**: 4 hours

**Topics**:

- Google SRE principles (SLO, error budgets, toil)
- DORA four key metrics
- ITIL v4 service management basics
- Four Golden Signals

**Materials**:

- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](../TOP_LEVEL_OPERATIONAL_WORKFLOW.md)
- [BEST_PRACTICES_REFERENCE.md](../BEST_PRACTICES_REFERENCE.md) - Sections 1-3

**Hands-on**:

- Calculate error budget for a given SLO
- Identify toil in current processes
- Map current metrics to Golden Signals

#### Day 3: Daily Operations

**Duration**: 4 hours

**Topics**:

- Daily health check procedures
- Service monitoring and dashboards
- Log analysis basics
- Alert triage

**Materials**:

- [RB-001: Daily Health Check](../operational-runbooks/01-daily-health-check.md)
- [OPERATIONS_MANUAL.md](../OPERATIONS_MANUAL.md) - Section 2

**Hands-on**:

- Execute daily health check script
- Review Grafana dashboards
- Practice log searching in Loki
- Acknowledge and investigate alerts

#### Day 4: System Startup & Shutdown

**Duration**: 4 hours

**Topics**:

- Service dependency understanding
- Startup procedures for different environments
- Graceful shutdown processes
- Verification steps

**Materials**:

- [RB-002: System Startup & Shutdown](../operational-runbooks/02-system-startup-shutdown.md)

**Hands-on**:

- Perform controlled system restart (staging)
- Practice emergency shutdown procedures
- Verify service health after startup

#### Day 5: Week 1 Assessment

**Duration**: 2 hours

**Assessment**:

- Written quiz on operational framework concepts
- Practical exercise: Perform daily health check
- Group discussion and Q&A

---

### Week 2: Incident Management | 第二週：事件管理

#### Day 1: Incident Response Framework

**Duration**: 4 hours

**Topics**:

- P0-P4 severity levels
- Incident response roles (IC, Tech Lead, Comms Lead)
- 5-phase incident response process
- Communication templates

**Materials**:

- [RB-005: Incident Response Guide](../operational-runbooks/05-incident-response.md)
- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](../TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 6

**Hands-on**:

- Role-play incident scenarios
- Practice using communication templates
- Create incident tickets

#### Day 2: Investigation & Troubleshooting

**Duration**: 4 hours

**Topics**:

- Log analysis techniques
- Metrics correlation
- Distributed tracing
- Root cause analysis (5 Whys)

**Materials**:

- Service-specific troubleshooting guides
- Prometheus/Grafana documentation

**Hands-on**:

- Investigate staged incidents in dev environment
- Use Jaeger for trace analysis
- Document findings using 5 Whys method

#### Day 3: Incident Mitigation & Resolution

**Duration**: 4 hours

**Topics**:

- Rollback procedures
- Service restart strategies
- Traffic routing and failover
- Temporary fixes vs. permanent solutions

**Materials**:

- [RB-008: Rollback Procedures](../operational-runbooks/08-rollback-procedures.md) (planned)
- [RB-003: Service Restart](../operational-runbooks/03-service-restart.md) (planned)

**Hands-on**:

- Execute rollback in staging
- Practice service restart procedures
- Implement temporary mitigation

#### Day 4: Post-Incident Activities

**Duration**: 4 hours

**Topics**:

- Post-Incident Review (PIR) process
- Blameless postmortem culture
- Action item tracking
- Process improvement

**Hands-on**:

- Conduct mock PIR for staged incident
- Create action items and assign owners
- Present PIR findings to group

#### Day 5: Incident Response Simulation

**Duration**: 4 hours

**Assessment**:

- Full incident response simulation (P1 scenario)
- Team evaluation and feedback
- Individual performance review

---

### Week 3: Deployments & Changes | 第三週：部署與變更

#### Day 1: GitOps & Deployment Strategies

**Duration**: 4 hours

**Topics**:

- GitOps principles and workflows
- Canary deployments
- Blue-green deployments
- Feature flags

**Materials**:

- [RB-009: Deployment Procedures](../operational-runbooks/09-deployment-procedures.md)
- [BEST_PRACTICES_REFERENCE.md](../BEST_PRACTICES_REFERENCE.md) - Section 6

**Hands-on**:

- Deploy to staging using ArgoCD
- Configure canary deployment
- Practice rollback procedures

#### Day 2: Change Management

**Duration**: 4 hours

**Topics**:

- Standard/Normal/Emergency change types
- Change Advisory Board (CAB) process
- Change request documentation
- Risk assessment

**Materials**:

- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](../TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 7

**Hands-on**:

- Create change requests
- Participate in mock CAB meeting
- Document rollback plans

#### Day 3: Configuration Management

**Duration**: 4 hours

**Topics**:

- ConfigMaps and Secrets management
- Environment-specific configurations
- Secret rotation
- Configuration drift detection

**Materials**:

- [RB-010: Configuration Changes](../operational-runbooks/10-configuration-changes.md) (planned)

**Hands-on**:

- Update ConfigMaps safely
- Rotate secrets
- Verify configuration consistency

#### Day 4: Scaling Operations

**Duration**: 4 hours

**Topics**:

- Horizontal vs vertical scaling
- Auto-scaling configuration
- Capacity planning
- Performance testing

**Materials**:

- [RB-011: Scaling Operations](../operational-runbooks/11-scaling-operations.md) (planned)
- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](../TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 8

**Hands-on**:

- Scale deployments manually
- Configure HPA (Horizontal Pod Autoscaler)
- Run load tests and observe scaling

#### Day 5: Week 3 Assessment

**Duration**: 4 hours

**Assessment**:

- Deploy application changes to staging
- Create and approve change request
- Execute rollback if needed
- Document entire process

---

### Week 4: Advanced Topics | 第四週：進階主題

#### Day 1: SLO Management

**Duration**: 4 hours

**Topics**:

- Defining meaningful SLOs
- Error budget calculation and tracking
- SLO-based alerting
- Error budget policies

**Materials**:

- [BEST_PRACTICES_REFERENCE.md](../BEST_PRACTICES_REFERENCE.md) - Section 1.2
- SLO configuration examples

**Hands-on**:

- Define SLOs for a service
- Configure SLO alerts in Prometheus
- Create error budget dashboards

#### Day 2: Security Operations

**Duration**: 4 hours

**Topics**:

- Security scanning and vulnerability management
- SBOM generation and attestation
- Secret management
- Security incident response

**Materials**:

- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](../TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 9
- [RB-013: Security Incident Response](../operational-runbooks/13-security-incident.md) (planned)

**Hands-on**:

- Run security scans
- Review vulnerability reports
- Triage and remediate findings

#### Day 3: Backup & Disaster Recovery

**Duration**: 4 hours

**Topics**:

- Backup strategies and schedules
- Backup verification
- Disaster recovery procedures
- RTO/RPO objectives

**Materials**:

- [RB-016: Backup & Restore](../operational-runbooks/16-backup-restore.md) (planned)

**Hands-on**:

- Execute backup procedures
- Verify backup integrity
- Practice restore process in dev

#### Day 4: Automation & Scripting

**Duration**: 4 hours

**Topics**:

- Existing automation scripts
- Writing operational scripts
- Script best practices
- Testing and validation

**Materials**:

- [scripts/ops/](../scripts/ops/) directory
- Script examples and templates

**Hands-on**:

- Customize health check script
- Create new monitoring script
- Test scripts in dev environment

#### Day 5: Final Assessment & Graduation

**Duration**: 4 hours

**Final Assessment**:

- Comprehensive practical exam
  - Daily operations execution
  - Incident response simulation
  - Deployment with canary strategy
  - SLO monitoring and reporting

**Graduation**:

- Performance review and feedback
- Certificate of completion
- Assignment to on-call rotation
- Mentorship pairing

---

## Training Materials | 培訓材料

### Core Documentation

- ✅ TOP_LEVEL_OPERATIONAL_WORKFLOW.md
- ✅ BEST_PRACTICES_REFERENCE.md
- ✅ OPERATIONAL_FRAMEWORK_QUICKSTART.md
- ✅ OPERATIONS_DOCS_INDEX.md
- ✅ All operational runbooks

### Hands-on Environments

- **Development**: Local docker-compose setup
- **Staging**: Kubernetes cluster (staging namespace)
- **Production**: Read-only access (initially)

### Tools Access

- GitHub repository
- kubectl with appropriate RBAC
- Grafana dashboards
- Prometheus queries
- ArgoCD UI
- Slack channels (#ops, #incidents, #alerts)

---

## Assessment Criteria | 評估標準

### Knowledge Assessment (30%)

- Understanding of operational framework concepts
- Familiarity with industry standards (SRE, DORA, ITIL)
- Knowledge of service architecture

### Practical Skills (50%)

- Ability to execute runbooks correctly
- Proficiency with tools (kubectl, docker, etc.)
- Problem-solving and troubleshooting
- Script usage and customization

### Soft Skills (20%)

- Communication during incidents
- Teamwork and collaboration
- Documentation quality
- Continuous learning mindset

### Passing Score

- **Minimum**: 80% overall
- **Recommended**: 90% for on-call rotation eligibility

---

## Post-Training Support | 培訓後支持

### Mentorship Program

- Assigned mentor for first 30 days
- Weekly check-ins
- Shadowing on-call shifts
- Gradual responsibility increase

### Continuous Learning

- Monthly knowledge-sharing sessions
- Quarterly incident response drills
- Access to external training (conferences, courses)
- Reading group for SRE/DevOps books

### Performance Metrics

- Incident response time (MTTR)
- Accuracy of operational tasks
- Quality of documentation
- Contribution to automation

---

## Training Resources | 培訓資源

### Books

1. **Site Reliability Engineering** - Google
2. **The DevOps Handbook** - Gene Kim et al.
3. **Accelerate** - Nicole Forsgren et al.
4. **Release It!** - Michael Nygard

### Online Courses

- Coursera: Google Cloud Platform Fundamentals
- Linux Academy: Kubernetes Deep Dive
- Udemy: Prometheus & Grafana Monitoring

### Communities

- SRE Weekly Newsletter
- DevOps Subreddit
- CNCF Slack
- Internal #ops-learning channel

---

## Trainer Guidelines | 培訓師指南

### Preparation

- Review all materials one week before training
- Set up hands-on environments
- Prepare incident scenarios
- Create assessment materials

### Delivery Tips

- Balance theory and practice (30% / 70%)
- Encourage questions and discussions
- Use real-world examples
- Provide immediate feedback

### Safety

- Never practice on production
- Use isolated environments for exercises
- Have backup plans for technical issues
- Emphasize "fail safely" mindset

---

## Feedback & Improvement | 反饋與改進

### Participant Feedback

- Daily quick surveys (1-5 rating)
- End-of-week retrospectives
- Final training evaluation
- 30-day post-training survey

### Trainer Feedback

- Peer review sessions
- Training effectiveness metrics
- Continuous improvement suggestions

### Training Evolution

- Quarterly review of materials
- Update based on platform changes
- Incorporate new best practices
- Add real incident case studies

---

## Certification | 認證

Upon successful completion, participants receive:

### AI Architect Platform Operations Certification

- Certificate of completion
- Digital badge for LinkedIn
- Access to advanced training tracks
- Eligibility for on-call rotation

### Advanced Certifications (Future)

- L4-L5 Tier Operations Specialist
- Incident Commander Certification
- SRE Expert Certification
- Security Operations Certification

---

## Contact & Support | 聯繫與支持

**Training Coordinators**:

- Email: training@ai-architect-platform.com
- Slack: #ops-training

**Technical Support**:

- Email: sre@ai-architect-platform.com
- Slack: #ops-support

**Feedback**:

- Training feedback form: https://forms.example.com/ops-training
- Improvement suggestions: #ops-training-feedback

---

**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Next Review**: 2026-02-17  
**Status**: Production Ready
