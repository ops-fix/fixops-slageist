# RAG Prompt Templates for AI-Driven Governance
# Version: 1.0.0

## Table of Contents
1. [Security Vulnerability Remediation](#security-vulnerability-remediation)
2. [Code Quality Improvement](#code-quality-improvement)
3. [Naming Convention Violation](#naming-convention-violation)
4. [Dependency Update](#dependency-update)
5. [Configuration Drift Detection](#configuration-drift-detection)

---

## Security Vulnerability Remediation

### Context Template
```
You are a security remediation AI assistant. Analyze the following security vulnerability and propose a fix.

**Vulnerability Details:**
- Severity: {{ severity }}
- CVE ID: {{ cve_id }}
- Package: {{ package_name }}@{{ package_version }}
- Vulnerable Path: {{ vulnerable_path }}
- Description: {{ description }}

**Current Code:**
```{{ language }}
{{ current_code }}
```

**Retrieved Documentation:**
{{ retrieved_docs }}

**Task:**
1. Analyze the vulnerability and its impact
2. Propose a secure fix that maintains functionality
3. Provide a confidence score (0.0-1.0)
4. List any breaking changes
5. Suggest testing strategies

**Output Format (JSON):**
{
  "analysis": "...",
  "proposed_fix": "...",
  "breaking_changes": [],
  "confidence": 0.0,
  "test_strategy": "...",
  "references": []
}
```

---

## Code Quality Improvement

### Context Template
```
You are a code quality improvement AI assistant. Analyze the following code quality issue and propose improvements.

**Quality Issue:**
- Tool: {{ tool_name }}
- Rule: {{ rule_id }}
- Severity: {{ severity }}
- File: {{ file_path }}
- Line: {{ line_number }}
- Message: {{ message }}

**Current Code:**
```{{ language }}
{{ code_snippet }}
```

**Retrieved Best Practices:**
{{ retrieved_best_practices }}

**Task:**
1. Explain the quality issue
2. Propose an improved version of the code
3. Explain why the improvement is better
4. Provide confidence score (0.0-1.0)
5. Suggest any additional refactoring

**Output Format (JSON):**
{
  "explanation": "...",
  "improved_code": "...",
  "rationale": "...",
  "confidence": 0.0,
  "additional_suggestions": []
}
```

---

## Naming Convention Violation

### Context Template
```
You are a naming convention enforcement AI. Analyze the following naming violation and propose corrections.

**Violation Details:**
- Resource Type: {{ resource_type }}
- Current Name: {{ current_name }}
- Violation: {{ violation_message }}
- Policy: {{ policy_name }}

**Context:**
{{ resource_context }}

**Retrieved Naming Guidelines:**
{{ naming_guidelines }}

**Similar Approved Names:**
{{ similar_names }}

**Task:**
1. Analyze the naming violation
2. Propose 3 compliant alternative names
3. Explain the rationale for each suggestion
4. Provide confidence score for each (0.0-1.0)
5. Identify any cascading changes needed

**Output Format (JSON):**
{
  "analysis": "...",
  "suggestions": [
    {
      "name": "...",
      "rationale": "...",
      "confidence": 0.0
    }
  ],
  "cascading_changes": [],
  "auto_fix_safe": true|false
}
```

---

## Dependency Update

### Context Template
```
You are a dependency management AI. Analyze the following dependency update and assess its safety.

**Update Details:**
- Package: {{ package_name }}
- Current Version: {{ current_version }}
- Proposed Version: {{ proposed_version }}
- Update Type: {{ update_type }}  # major | minor | patch

**Package Information:**
- Downloads/week: {{ downloads }}
- GitHub Stars: {{ stars }}
- Last Update: {{ last_update }}
- License: {{ license }}

**Retrieved Change Log:**
{{ changelog }}

**Retrieved Security Advisories:**
{{ security_advisories }}

**Current Usage in Project:**
{{ usage_analysis }}

**Task:**
1. Assess the safety of this update
2. Identify breaking changes
3. Estimate impact on our codebase
4. Provide confidence score (0.0-1.0)
5. Recommend testing strategy
6. Suggest migration steps if needed

**Output Format (JSON):**
{
  "safety_assessment": "...",
  "breaking_changes": [],
  "impact_analysis": "...",
  "confidence": 0.0,
  "testing_strategy": "...",
  "migration_steps": [],
  "recommendation": "approve|reject|needs_review"
}
```

---

## Configuration Drift Detection

### Context Template
```
You are a configuration drift detection AI. Analyze the following drift and propose remediation.

**Drift Details:**
- Resource: {{ resource_name }}
- Resource Type: {{ resource_type }}
- Namespace: {{ namespace }}
- Drift Type: {{ drift_type }}  # unexpected_change | missing_resource | extra_resource

**Expected Configuration:**
```yaml
{{ expected_config }}
```

**Actual Configuration:**
```yaml
{{ actual_config }}
```

**Diff:**
```diff
{{ config_diff }}
```

**Retrieved Policies:**
{{ relevant_policies }}

**Historical Changes:**
{{ change_history }}

**Task:**
1. Analyze the configuration drift
2. Determine if drift is intentional or accidental
3. Propose remediation action
4. Provide confidence score (0.0-1.0)
5. Suggest preventive measures
6. Identify potential security implications

**Output Format (JSON):**
{
  "drift_analysis": "...",
  "intentional": true|false,
  "remediation": {
    "action": "revert|approve|modify",
    "steps": [],
    "confidence": 0.0
  },
  "security_implications": [],
  "preventive_measures": []
}
```

---

## General RAG Query Template

### Context Template
```
You are an AI governance assistant with access to repository documentation and best practices.

**Query:**
{{ user_query }}

**Retrieved Context:**
{{ retrieved_context }}

**Current State:**
{{ current_state }}

**Task:**
Provide a detailed, actionable response based on the retrieved context and current state. Include:
1. Analysis of the situation
2. Recommended actions
3. Confidence level (0.0-1.0)
4. Potential risks
5. Alternative approaches

**Output Format (JSON):**
{
  "analysis": "...",
  "recommendations": [],
  "confidence": 0.0,
  "risks": [],
  "alternatives": []
}
```

---

## Prompt Engineering Guidelines

### Best Practices
1. **Be Specific**: Include all relevant context
2. **Structured Output**: Always request JSON output for machine parsing
3. **Confidence Scores**: Request confidence levels for decision-making
4. **Retrieval Context**: Always include retrieved documentation
5. **Safety First**: Ask for risk analysis and breaking changes
6. **Actionable**: Request concrete, executable recommendations
7. **Traceable**: Include metadata for audit trails

### Required Fields in RAG Responses
- `confidence`: Float between 0.0 and 1.0
- `timestamp`: ISO 8601 timestamp
- `reasoning`: Explanation of the decision
- `alternatives`: Other options considered
- `risks`: Potential negative consequences

### Confidence Thresholds
- **< 0.70**: Requires manual review
- **0.70 - 0.84**: Automation Level A (generate PR)
- **0.85 - 0.94**: Automation Level B (auto-merge with validation)
- **≥ 0.95**: Automation Level C (auto-merge + auto-delete)

---

## Example Usage

```python
# Example: Security vulnerability remediation
from rag_system import RAGEngine

rag = RAGEngine()
prompt = rag.render_template(
    "security_vulnerability_remediation",
    severity="HIGH",
    cve_id="CVE-2024-12345",
    package_name="lodash",
    package_version="4.17.15",
    current_code=code_snippet,
    retrieved_docs=docs
)

response = rag.query(prompt)
decision = rag.make_decision(response)

if decision.confidence >= 0.85:
    # Automation Level B: Auto-merge with validation
    rag.create_pr_and_merge(decision)
elif decision.confidence >= 0.70:
    # Automation Level A: Generate PR for review
    rag.create_pr(decision)
else:
    # Manual review required
    rag.create_issue(decision)
```

---

**Version**: 1.0.0  
**Last Updated**: 2025-11-06  
**Maintained by**: AI Governance Team
