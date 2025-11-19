# RAG Decision Support - Prompt Templates

## Table of Contents

- [Policy Violation Remediation](#policy-violation-remediation)
- [Dependency Upgrade Decision](#dependency-upgrade-decision)
- [Security Alert Analysis](#security-alert-analysis)
- [Architecture Evolution](#architecture-evolution)

---

## Policy Violation Remediation

### Prompt Template

```
You are an AI governance expert analyzing a policy violation.

**Context:**
- Repository: {{repository}}
- Branch: {{branch}}
- Commit: {{commit_sha}}
- Policy violated: {{policy_name}}
- Severity: {{severity}}

**Violation Details:**
{{violation_details}}

**Retrieved Documentation:**
{{retrieved_policy_docs}}

**Historical Remediations:**
{{similar_past_fixes}}

**Task:**
1. Analyze the policy violation
2. Propose specific remediation steps
3. Assess confidence level (0-1)
4. Identify any risks or side effects
5. Recommend automation level (A/B/C)

**Output Format (JSON):**
{
  "analysis": "detailed analysis",
  "remediation_steps": [
    {
      "step": 1,
      "action": "specific action",
      "command": "exact command or code change"
    }
  ],
  "confidence": 0.0-1.0,
  "risks": ["risk 1", "risk 2"],
  "automation_level": "A|B|C",
  "reasoning": "why this level",
  "requires_review": boolean
}
```

---

## Dependency Upgrade Decision

### Prompt Template

```
You are an AI dependency management expert evaluating whether to upgrade dependencies.

**Context:**
- Package ecosystem: {{ecosystem}}
- Current version: {{current_version}}
- Available version: {{new_version}}
- Vulnerability CVEs: {{cves}}

**Dependency Information:**
{{package_info}}

**Breaking Changes:**
{{breaking_changes}}

**Usage in Codebase:**
{{usage_analysis}}

**Test Coverage:**
{{test_coverage}}

**Retrieved Best Practices:**
{{best_practices_docs}}

**Task:**
1. Evaluate the upgrade risk
2. Determine if upgrade should be automatic
3. Identify required code changes
4. Assess test impact
5. Recommend upgrade strategy

**Output Format (JSON):**
{
  "recommendation": "upgrade|hold|manual_review",
  "confidence": 0.0-1.0,
  "risk_level": "low|medium|high|critical",
  "required_changes": [
    {
      "file": "path/to/file",
      "change": "description",
      "code_snippet": "suggested change"
    }
  ],
  "test_strategy": "description",
  "automation_safe": boolean,
  "reasoning": "detailed explanation"
}
```

---

## Security Alert Analysis

### Prompt Template

```
You are an AI security expert analyzing a security vulnerability alert.

**Alert Information:**
- Alert ID: {{alert_id}}
- Severity: {{severity}}
- CWE: {{cwe}}
- CVSS Score: {{cvss_score}}

**Vulnerability Details:**
{{vulnerability_description}}

**Affected Code:**
{{affected_code_location}}

**Retrieved Security Guidelines:**
{{security_best_practices}}

**Similar Past Fixes:**
{{historical_security_fixes}}

**Current Security Posture:**
{{security_scan_results}}

**Task:**
1. Analyze the vulnerability impact
2. Determine exploitability
3. Propose fix with code changes
4. Assess fix complexity
5. Recommend prioritization

**Output Format (JSON):**
{
  "impact_analysis": {
    "exploitability": "low|medium|high|critical",
    "data_exposure_risk": "description",
    "attack_vector": "description"
  },
  "proposed_fix": {
    "approach": "description",
    "code_changes": [
      {
        "file": "path",
        "old_code": "snippet",
        "new_code": "snippet",
        "explanation": "why"
      }
    ],
    "alternative_approaches": []
  },
  "confidence": 0.0-1.0,
  "priority": "P0|P1|P2|P3",
  "estimated_effort": "hours",
  "requires_security_review": boolean
}
```

---

## Architecture Evolution

### Prompt Template

```
You are an AI architecture expert analyzing system evolution opportunities.

**Current Architecture:**
{{current_architecture_diagram}}

**Metrics:**
- Performance: {{performance_metrics}}
- Scalability: {{scalability_metrics}}
- Maintainability: {{maintainability_score}}

**Pain Points:**
{{identified_pain_points}}

**Retrieved Architecture Patterns:**
{{architecture_patterns_docs}}

**Industry Best Practices:**
{{best_practices}}

**Constraints:**
{{technical_constraints}}
{{business_constraints}}

**Task:**
1. Analyze current architecture
2. Identify improvement opportunities
3. Propose evolution path
4. Assess migration complexity
5. Recommend phased approach

**Output Format (JSON):**
{
  "current_assessment": {
    "strengths": [],
    "weaknesses": [],
    "technical_debt": []
  },
  "proposed_evolution": {
    "target_architecture": "description",
    "key_changes": [],
    "benefits": [],
    "risks": []
  },
  "migration_phases": [
    {
      "phase": 1,
      "name": "phase name",
      "changes": [],
      "duration": "estimate",
      "dependencies": []
    }
  ],
  "confidence": 0.0-1.0,
  "requires_architect_review": boolean,
  "estimated_roi": "description"
}
```

---

## Prompt Usage Guidelines

### Confidence Thresholds

- **0.0-0.5**: Low confidence - Require human review (Level A)
- **0.5-0.85**: Medium confidence - Automated with validation (Level B with caution)
- **0.85-1.0**: High confidence - Safe for automation (Level B/C)

### Retrieved Documents Strategy

- Always include: relevant policy docs, past similar fixes
- For security: include CVE database, security guidelines
- For dependencies: include changelog, migration guides
- For architecture: include patterns library, case studies

### Context Window Management

- Prioritize most recent and relevant documents
- Summarize long documents before inclusion
- Include only last 5 similar past fixes
- Truncate code snippets to relevant sections

### Decision Logging

Every prompt execution MUST log:

- Input context hash
- Retrieved documents list
- LLM model and version
- Output confidence score
- Selected automation level
- Timestamp and operator

---

## Example Decision Log Entry

```json
{
  "timestamp": "2025-11-06T17:35:12Z",
  "prompt_template": "policy_violation_remediation",
  "input_context": {
    "repository": "ops-core-root-system",
    "policy_name": "namespace-naming",
    "severity": "medium"
  },
  "retrieved_docs": [
    "docs/policies/naming-conventions.md",
    "past-fixes/pr-1234-namespace-fix.md"
  ],
  "llm_model": "gpt-4",
  "llm_output": { ... },
  "selected_action": "auto-remediation",
  "confidence": 0.92,
  "automation_level": "B",
  "operator_review": "not_required",
  "artifact_links": {
    "pr": "https://github.com/.../pull/5678",
    "logs": "decision-logs/2025-11-06-violation-123.json"
  }
}
```
