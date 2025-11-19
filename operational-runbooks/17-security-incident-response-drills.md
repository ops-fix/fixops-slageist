# Security Incident Response Drill Guide | 安全事件響應演練指南

**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Owner**: Security & Operations Team  
**Purpose**: Comprehensive guide for conducting security incident response drills

---

## Table of Contents | 目錄

1. [Overview](#overview)
2. [Drill Objectives](#drill-objectives)
3. [Drill Types](#drill-types)
4. [Preparation](#preparation)
5. [Drill Scenarios](#drill-scenarios)
6. [Execution Procedures](#execution-procedures)
7. [Evaluation Criteria](#evaluation-criteria)
8. [Post-Drill Activities](#post-drill-activities)
9. [Schedule & Frequency](#schedule--frequency)

---

## Overview | 概述

Security incident response drills are structured exercises designed to test and improve the organization's ability to detect, respond to, and recover from security incidents.

安全事件響應演練是結構化的演習，旨在測試和改進組織檢測、響應和恢復安全事件的能力。

### Goals | 目標

- Validate incident response procedures (RB-013)
- Test team coordination and communication
- Identify gaps in processes and tools
- Build muscle memory for incident handling
- Improve mean time to detect (MTTD) and mean time to respond (MTTR)

---

## Drill Objectives | 演練目標

### Primary Objectives

1. **Detection Capability**: Test ability to detect security incidents within SLO targets
2. **Response Time**: Validate response time meets severity-based SLAs
3. **Team Coordination**: Assess communication and coordination effectiveness
4. **Procedure Validation**: Verify incident response runbooks are accurate and complete
5. **Tool Proficiency**: Ensure team is proficient with security tools

### Success Criteria

- Incident detected within 15 minutes
- P0 incident escalated within 5 minutes
- All required stakeholders notified within SLA
- Containment achieved within severity-based timeframe
- Complete documentation captured in incident log

---

## Drill Types | 演練類型

### 1. Tabletop Exercise (TTX) | 桌面演練

**Complexity**: Low  
**Duration**: 2-3 hours  
**Frequency**: Quarterly

**Description**: Discussion-based exercise where team walks through incident response procedures in a simulated scenario.

**Participants**:

- Incident Response Team
- Security Team
- Operations Team
- Management (observers)

**Format**:

1. Facilitator presents scenario
2. Team discusses response actions
3. Facilitator injects complications
4. Team adjusts response
5. Debrief and lessons learned

---

### 2. Functional Exercise | 功能演練

**Complexity**: Medium  
**Duration**: 4-6 hours  
**Frequency**: Semi-annually

**Description**: Hands-on exercise in a test environment where team executes technical response procedures.

**Participants**:

- Full Incident Response Team
- Security Operations Center (SOC)
- Network/System Administrators
- Application Teams

**Format**:

1. Inject simulated attack into test environment
2. Team detects and investigates
3. Execute containment and eradication
4. Document all actions
5. Recovery and validation
6. Comprehensive debrief

---

### 3. Full-Scale Simulation | 全規模模擬

**Complexity**: High  
**Duration**: 8-12 hours  
**Frequency**: Annually

**Description**: Realistic simulation in production-like environment with external red team.

**Participants**:

- All incident response stakeholders
- External red team (optional)
- Executive leadership
- Communications team
- Legal/Compliance teams

**Format**:

1. Red team executes realistic attack
2. Blue team detects and responds
3. Real-time decision making under pressure
4. External communications simulation
5. Full incident lifecycle execution
6. Executive debrief and AAR (After Action Review)

---

## Preparation | 準備工作

### Pre-Drill Checklist (2-4 weeks before)

- [ ] **Select Drill Type**: Based on team maturity and objectives
- [ ] **Choose Scenario**: Select from drill scenarios library
- [ ] **Schedule Participants**: Ensure key personnel availability
- [ ] **Prepare Materials**: Scenario injects, evaluation forms, documentation templates
- [ ] **Setup Environment**: Configure test/staging environment
- [ ] **Brief Facilitators**: Train drill facilitators and observers
- [ ] **Notify Stakeholders**: Send calendar invites with objectives
- [ ] **Review Procedures**: Ensure all runbooks are current (RB-013)
- [ ] **Prepare Tools**: Verify access to all required tools
- [ ] **Set Success Metrics**: Define measurable success criteria

### Pre-Drill Briefing (1 week before)

**Attendees**: All drill participants

**Agenda**:

1. Drill objectives and scope
2. Scenario overview (high-level, no specifics)
3. Roles and responsibilities
4. Rules of engagement
5. Communication protocols
6. Evaluation process
7. Q&A session

### Environment Setup

**Test Environment Requirements**:

- Isolated from production
- Representative of production architecture
- Logging and monitoring enabled
- Incident response tools configured
- Communication channels established

---

## Drill Scenarios | 演練場景

### Scenario 1: Ransomware Attack | 勒索軟體攻擊

**Severity**: P0 (Critical)  
**Complexity**: High  
**Duration**: 4-8 hours

**Scenario Description**:

```
Time: 02:15 AM
Alert: Multiple servers showing unusual encryption activity
Symptoms:
- Files being encrypted with .locked extension
- Ransom note detected on file servers
- Database backup system offline
- Monitoring alerts flooding SOC

Initial Indicators:
- High CPU usage on file servers
- Unusual network traffic to external IPs
- Lateral movement detected between servers
- Admin account compromised
```

**Learning Objectives**:

- Rapid containment of spreading malware
- Backup validation and recovery
- Communication with executives and external parties
- Decision-making under pressure
- Regulatory reporting requirements

**Expected Actions**:

1. Immediate network isolation
2. Identify patient zero
3. Stop lateral movement
4. Assess backup integrity
5. Engage incident response team
6. Executive notification
7. Law enforcement coordination
8. Recovery planning

---

### Scenario 2: Data Breach via API Vulnerability | API 漏洞數據洩露

**Severity**: P1 (High)  
**Complexity**: Medium  
**Duration**: 3-5 hours

**Scenario Description**:

```
Time: 10:30 AM
Alert: Unusual API traffic patterns detected
Symptoms:
- API rate limits exceeded from single IP
- Sensitive data accessed without proper authorization
- SIEM alerts showing data exfiltration patterns
- Customer complaints about account access

Initial Indicators:
- SQL injection attempts in logs
- Authentication bypass detected
- Large data exports in audit logs
- PII data accessed by unauthorized user
```

**Learning Objectives**:

- API security incident investigation
- Data breach response procedures
- Customer notification protocols
- Regulatory compliance (GDPR, CCPA)
- Root cause analysis

**Expected Actions**:

1. API endpoint shutdown/throttling
2. Identify compromised data
3. Forensic data collection
4. Containment and patching
5. Customer impact assessment
6. Breach notification planning
7. Regulatory reporting
8. Public relations coordination

---

### Scenario 3: Insider Threat | 內部威脅

**Severity**: P1 (High)  
**Complexity**: High  
**Duration**: 4-6 hours

**Scenario Description**:

```
Time: 03:45 PM
Alert: Data loss prevention (DLP) system triggered
Symptoms:
- Employee accessing sensitive data outside normal patterns
- Large file transfers to personal cloud storage
- Database exports during non-business hours
- VPN access from unusual locations

Initial Indicators:
- Privileged account misuse
- Data exfiltration attempts
- Access to systems outside job function
- Attempts to disable monitoring
```

**Learning Objectives**:

- Insider threat detection and response
- Evidence preservation for legal action
- HR and legal coordination
- Access revocation procedures
- Sensitive investigation handling

**Expected Actions**:

1. Discrete monitoring and evidence collection
2. Coordinate with HR and Legal
3. Account access suspension
4. Forensic analysis of activities
5. Secure evidence for investigation
6. Interview planning
7. System access review
8. Policy and control improvements

---

### Scenario 4: DDoS Attack | 分散式阻斷服務攻擊

**Severity**: P2 (Medium)  
**Complexity**: Medium  
**Duration**: 2-4 hours

**Scenario Description**:

```
Time: 11:20 AM
Alert: Website performance degradation
Symptoms:
- HTTP 503 errors increasing
- Extreme traffic spike (10x normal)
- Application servers overloaded
- Customer complaints about service unavailability

Initial Indicators:
- Traffic from multiple IP addresses
- Unusual geographic distribution
- Bot-like traffic patterns
- Network bandwidth saturation
```

**Learning Objectives**:

- DDoS mitigation techniques
- CDN and WAF configuration
- Traffic analysis and filtering
- Service recovery procedures
- Customer communication during outage

**Expected Actions**:

1. Activate DDoS mitigation
2. Traffic analysis and filtering
3. Scale infrastructure
4. Contact ISP/CDN provider
5. Customer notification
6. Monitor and adjust defenses
7. Post-incident analysis
8. Long-term mitigation planning

---

### Scenario 5: Compromised Credentials | 憑證遭竊

**Severity**: P1 (High)  
**Complexity**: Medium  
**Duration**: 3-4 hours

**Scenario Description**:

```
Time: 09:15 AM
Alert: Multiple failed login attempts followed by success
Symptoms:
- Logins from unusual geographic locations
- Multiple sessions for single user
- Unusual API access patterns
- Data access outside normal behavior

Initial Indicators:
- Credentials in dark web monitoring alert
- Successful authentication after brute force
- Session hijacking detected
- Privilege escalation attempts
```

**Learning Objectives**:

- Credential compromise response
- Identity and access management
- Multi-factor authentication enforcement
- User notification procedures
- Credential rotation automation

**Expected Actions**:

1. Immediate password reset
2. Session termination
3. Access review and restriction
4. Forensic investigation
5. Affected user notification
6. MFA enforcement
7. Security awareness training
8. Monitoring for reuse

---

## Execution Procedures | 執行程序

### Phase 1: Drill Kickoff (30 minutes)

**Facilitator Actions**:

1. Welcome participants
2. Review objectives and rules
3. Confirm roles and responsibilities
4. Present initial scenario
5. Start timer and begin drill

**Participant Actions**:

1. Assume assigned roles
2. Review available resources
3. Establish communication channels
4. Confirm understanding of scenario
5. Begin initial assessment

---

### Phase 2: Detection & Initial Response (1-2 hours)

**Scenario Injection Points**:

- T+0: Initial alerts appear in monitoring systems
- T+15: Additional symptoms emerge
- T+30: Scope expands
- T+45: Executive inquiry
- T+60: Media inquiry (if applicable)

**Facilitator Responsibilities**:

- Monitor team actions
- Inject complications based on playbook
- Document response times
- Evaluate decision-making
- Provide additional information upon request

**Evaluation Focus**:

- Time to detect
- Alert triage effectiveness
- Initial assessment accuracy
- Escalation procedure adherence
- Communication clarity

---

### Phase 3: Containment & Investigation (2-4 hours)

**Team Activities**:

- Execute containment actions
- Conduct forensic investigation
- Document evidence
- Coordinate with stakeholders
- Make critical decisions

**Facilitator Injects**:

- Complications (e.g., backup failure, additional systems affected)
- Stakeholder questions
- External pressures (media, customers, regulators)
- Resource constraints
- Time pressure

**Evaluation Focus**:

- Containment effectiveness
- Investigation thoroughness
- Documentation quality
- Stakeholder management
- Team coordination

---

### Phase 4: Eradication & Recovery (1-3 hours)

**Team Activities**:

- Remove threat from environment
- Restore systems from clean backups
- Validate security controls
- Implement additional safeguards
- Prepare for return to normal operations

**Evaluation Focus**:

- Eradication completeness
- Recovery procedures
- Validation methods
- Communication of status
- Lessons captured

---

### Phase 5: Drill Conclusion (30 minutes)

**Activities**:

1. **End Simulation**: Facilitator declares drill complete
2. **Initial Feedback**: Quick team impressions
3. **Data Collection**: Gather all documentation and logs
4. **Schedule Debrief**: Set time for full AAR (within 48 hours)
5. **Thank Participants**: Acknowledge effort and contribution

---

## Evaluation Criteria | 評估標準

### Quantitative Metrics

| Metric                     | Target       | Measurement                           |
| -------------------------- | ------------ | ------------------------------------- |
| Time to Detect (TTD)       | < 15 min     | Alert to acknowledgment               |
| Time to Triage (TTT)       | < 30 min     | Acknowledgment to severity assessment |
| Time to Escalate           | Per RB-013   | Assessment to escalation              |
| Time to Contain            | Per severity | Detection to containment              |
| Documentation Completeness | 100%         | Required fields in incident log       |
| Communication Timeliness   | Per SLA      | Notification to stakeholders          |

### Qualitative Assessment

**Communication** (1-5 scale):

- Clarity of communication
- Appropriate escalation
- Stakeholder management
- Internal coordination

**Technical Execution** (1-5 scale):

- Tool proficiency
- Procedure adherence
- Problem-solving ability
- Technical accuracy

**Decision Making** (1-5 scale):

- Decisiveness
- Risk assessment
- Prioritization
- Adaptability

**Documentation** (1-5 scale):

- Completeness
- Accuracy
- Timeliness
- Usefulness

---

## Post-Drill Activities | 演練後活動

### Immediate (Same Day)

- [ ] Collect all drill materials and logs
- [ ] Survey participants for initial feedback
- [ ] Document key observations
- [ ] Identify critical issues for immediate attention
- [ ] Schedule AAR meeting (within 48 hours)

### After Action Review (Within 48 hours)

**Attendees**: All drill participants + management

**Agenda** (2-3 hours):

1. **Review Objectives**: What we set out to accomplish
2. **What Went Well**: Successes and strengths
3. **What Needs Improvement**: Gaps and weaknesses
4. **Root Cause Analysis**: Why issues occurred
5. **Action Items**: Specific improvements with owners and deadlines
6. **Lessons Learned**: Document for future reference

**Documentation**:

- AAR report with findings
- Action item tracker
- Updated procedures based on lessons learned
- Training needs identified

### Follow-Up (Within 30 days)

- [ ] Implement procedural improvements
- [ ] Update incident response runbooks (RB-013)
- [ ] Conduct targeted training for gaps identified
- [ ] Test specific improvements in mini-drills
- [ ] Update drill scenarios library
- [ ] Share lessons learned with broader organization

### Long-Term (Quarterly)

- [ ] Track action item completion
- [ ] Measure improvement in metrics
- [ ] Plan next drill incorporating lessons learned
- [ ] Review and update drill program
- [ ] Report to executive leadership

---

## Schedule & Frequency | 時間表與頻率

### Annual Drill Calendar

```
Q1 2026:
- January: Tabletop Exercise (Ransomware)
- February: Functional Exercise (API Breach)
- March: Mini-Drill (Credential Compromise)

Q2 2026:
- April: Tabletop Exercise (Insider Threat)
- May: Functional Exercise (DDoS)
- June: Full-Scale Simulation (Red Team Exercise)

Q3 2026:
- July: Tabletop Exercise (Supply Chain Attack)
- August: Functional Exercise (Malware Incident)
- September: Mini-Drill (Phishing Campaign)

Q4 2026:
- October: Tabletop Exercise (Cloud Security Breach)
- November: Functional Exercise (Zero-Day Exploit)
- December: Year-End Review & Planning
```

### Drill Rotation Strategy

- **Quarterly**: Tabletop exercises (alternate scenarios)
- **Semi-Annual**: Functional exercises (hands-on technical)
- **Annual**: Full-scale simulation (comprehensive test)
- **Ad-Hoc**: Mini-drills (15-30 min) for specific skills
- **Surprise**: Unannounced drills (once per year, after first year)

---

## Templates & Resources | 模板與資源

### Drill Planning Template

```markdown
# Security Incident Response Drill Plan

**Drill Name**: [Name]
**Date**: [YYYY-MM-DD]
**Time**: [HH:MM - HH:MM]
**Type**: [Tabletop/Functional/Full-Scale]
**Scenario**: [Scenario Name]

## Objectives

1. [Objective 1]
2. [Objective 2]
3. [Objective 3]

## Participants

- Incident Commander: [Name]
- Scribe: [Name]
- Technical Lead: [Name]
- [Additional roles...]

## Success Criteria

- [Criterion 1]
- [Criterion 2]
- [Criterion 3]

## Scenario Injects

| Time | Inject        | Expected Response |
| ---- | ------------- | ----------------- |
| T+0  | [Description] | [Expected action] |
| T+15 | [Description] | [Expected action] |
| T+30 | [Description] | [Expected action] |

## Resources Needed

- [Resource 1]
- [Resource 2]

## Evaluation Plan

- Observers: [Names]
- Metrics to track: [List]
- Feedback method: [Description]
```

### AAR Report Template

```markdown
# After Action Review - [Drill Name]

**Date**: [YYYY-MM-DD]
**Participants**: [List]
**Facilitator**: [Name]

## Executive Summary

[Brief overview of drill and key findings]

## Objectives Achievement

- [Objective 1]: [Met/Partially Met/Not Met]
- [Objective 2]: [Met/Partially Met/Not Met]

## Strengths

1. [Strength 1]
2. [Strength 2]

## Areas for Improvement

1. [Issue 1]
   - Root Cause: [Analysis]
   - Recommendation: [Action]
   - Owner: [Name]
   - Due Date: [Date]

## Metrics

| Metric | Target   | Actual   | Status      |
| ------ | -------- | -------- | ----------- |
| TTD    | < 15 min | [Actual] | [Pass/Fail] |
| TTT    | < 30 min | [Actual] | [Pass/Fail] |

## Action Items

1. [Action 1] - Owner: [Name] - Due: [Date]
2. [Action 2] - Owner: [Name] - Due: [Date]

## Lessons Learned

- [Lesson 1]
- [Lesson 2]

## Next Steps

- [Next step 1]
- [Next step 2]
```

---

## Best Practices | 最佳實踐

### Do's ✅

- Start with simple tabletop exercises before complex simulations
- Rotate scenarios to cover different threat types
- Include all stakeholders, not just technical teams
- Make drills realistic but not disruptive to operations
- Document everything thoroughly
- Follow up on action items promptly
- Celebrate successes and learning opportunities
- Make drills regular and expected part of operations

### Don'ts ❌

- Don't surprise participants without preparation
- Don't make drills punitive or blame-focused
- Don't skip the AAR process
- Don't ignore identified gaps
- Don't conduct drills during high-risk periods (major releases, holidays)
- Don't reuse identical scenarios without variation
- Don't involve only security team - include all stakeholders

---

## References | 參考資料

### Internal Documentation

- RB-013: Security Incident Response Runbook
- CRITICAL_SECURITY_GUIDELINES.md
- SECURITY_REMEDIATION_PLAN.md
- OPERATIONS_TRAINING_GUIDE.md

### Industry Standards

- NIST SP 800-61: Computer Security Incident Handling Guide
- NIST SP 800-84: Guide to Test, Training, and Exercise Programs for IT Plans
- ISO/IEC 27035: Information security incident management
- SANS Incident Handler's Handbook

### External Resources

- CISA Cyber Exercise Playbook
- MITRE ATT&CK Framework
- OWASP Incident Response Cheat Sheet
- Red Team Development and Operations Guide

---

## Version History | 版本歷史

| Version | Date       | Changes         | Author              |
| ------- | ---------- | --------------- | ------------------- |
| 1.0.0   | 2025-11-17 | Initial release | Security & Ops Team |

---

## Appendix: Quick Reference Checklist

### Pre-Drill (2 weeks before)

- [ ] Select drill type and scenario
- [ ] Schedule participants (2-hour block minimum)
- [ ] Prepare drill materials and injects
- [ ] Setup test environment
- [ ] Brief facilitators and observers
- [ ] Send invitations with objectives
- [ ] Review and update runbooks (RB-013)
- [ ] Verify tool access for all participants

### Drill Day

- [ ] Welcome and brief participants (30 min)
- [ ] Execute drill scenario (2-8 hours depending on type)
- [ ] Document all actions and decisions
- [ ] Collect observer notes
- [ ] Conduct hot wash/immediate feedback (30 min)
- [ ] Thank participants

### Post-Drill (Within 48 hours)

- [ ] Conduct AAR meeting
- [ ] Document findings and lessons learned
- [ ] Create action items with owners and dates
- [ ] Update procedures based on findings
- [ ] Share report with management

### Follow-Up (Within 30 days)

- [ ] Track action item completion
- [ ] Implement procedural improvements
- [ ] Conduct targeted training for gaps
- [ ] Update drill scenarios library
- [ ] Plan next drill

---

**Contact**:  
Security Operations: security@ai-architect-platform.com  
Drill Coordination: drills@ai-architect-platform.com  
Emergency: oncall@ai-architect-platform.com

---

**Document Status**: ✅ Production Ready  
**Next Review**: Q1 2026  
**Owner**: Security & Operations Team
