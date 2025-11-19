# RAG Decision Support - Decision Log Schema

## Overview
This document defines the schema and usage for RAG-driven decision logging in the AI governance platform.

## Decision Log Schema

### Core Fields
```json
{
  "decision_id": "string (uuid)",
  "timestamp": "string (ISO 8601)",
  "decision_type": "string (enum)",
  "trigger_event": {
    "type": "string",
    "source": "string",
    "event_id": "string"
  },
  "input_context": {
    "description": "string",
    "metadata": "object",
    "files_analyzed": ["string"],
    "context_size_tokens": "integer"
  },
  "retrieved_docs": [
    {
      "document_id": "string",
      "source": "string",
      "relevance_score": "float (0-1)",
      "content_summary": "string"
    }
  ],
  "llm_interaction": {
    "model": "string",
    "temperature": "float",
    "max_tokens": "integer",
    "prompt": "string",
    "prompt_tokens": "integer",
    "completion_tokens": "integer",
    "total_tokens": "integer",
    "output": "string"
  },
  "candidate_actions": [
    {
      "action_id": "string",
      "action_type": "string",
      "description": "string",
      "confidence": "float (0-1)",
      "estimated_impact": "string (low|medium|high)",
      "prerequisites": ["string"],
      "rollback_available": "boolean"
    }
  ],
  "selected_action": {
    "action_id": "string",
    "selection_rationale": "string",
    "confidence": "float (0-1)",
    "approval_level": "string (Level A|Level B|Level C)",
    "auto_approved": "boolean"
  },
  "execution": {
    "status": "string (pending|executing|completed|failed|rolled_back)",
    "started_at": "string (ISO 8601)",
    "completed_at": "string (ISO 8601)",
    "execution_log": "string",
    "artifacts": ["string (URLs)"]
  },
  "operator_review": {
    "required": "boolean",
    "reviewed": "boolean",
    "reviewed_by": "string",
    "reviewed_at": "string (ISO 8601)",
    "approval_status": "string (approved|rejected|pending)",
    "feedback": "string"
  },
  "artifact_links": {
    "pull_request": "string (URL)",
    "issue": "string (URL)",
    "commit": "string (SHA)",
    "migration_report": "string (URL)",
    "validation_report": "string (URL)"
  },
  "compliance": {
    "policies_evaluated": ["string"],
    "policy_violations": ["string"],
    "compliance_status": "string (compliant|non_compliant|requires_review)"
  },
  "metrics": {
    "decision_latency_ms": "integer",
    "cost_estimate_usd": "float",
    "files_modified": "integer",
    "lines_changed": "integer"
  }
}
```

## Decision Types
- `policy_violation` - Policy violation detected and remediation suggested
- `ci_failure` - CI/CD pipeline failure requiring intervention
- `security_alert` - Security vulnerability detected
- `drift_detected` - Configuration drift from desired state
- `breaking_change` - Breaking change detected in API/contract
- `performance_degradation` - Performance issue detected
- `cost_anomaly` - Unusual cost pattern detected
- `compliance_gap` - Compliance requirement not met

## Approval Levels

### Level A: Manual Approval Required
- Generates PR with detailed explanation
- Human review and approval required
- Used for high-impact or uncertain decisions
- Confidence threshold: any

### Level B: Conditional Auto-Approval
- Auto-merges if:
  - Automated validation passes (lint, build, test)
  - RAG confidence ≥ 0.85
  - Policy whitelist allows
  - No breaking changes detected
- Otherwise generates PR for review

### Level C: Full Automation
- Auto-merge and auto-delete allowed
- Requires:
  - Whitelist path match
  - Confidence ≥ 0.95
  - Zero policy violations
  - Migration report validated
- Used for routine, low-risk changes

## Confidence Thresholds
- `0.95 - 1.00` - Very High Confidence (Level C eligible)
- `0.85 - 0.949` - High Confidence (Level B eligible)
- `0.70 - 0.849` - Medium Confidence (Level A required)
- `0.00 - 0.699` - Low Confidence (Manual review required + additional analysis)

**Note**: Boundaries are exclusive on the upper end to prevent overlap. A confidence of exactly 0.85 is Level B, 0.95 is Level C.

## Example Decision Log Entry
```json
{
  "decision_id": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2025-11-06T21:00:00Z",
  "decision_type": "policy_violation",
  "trigger_event": {
    "type": "workflow_run_completed",
    "source": "github_actions",
    "event_id": "run_12345"
  },
  "input_context": {
    "description": "Namespace naming policy violation detected in PR #123",
    "metadata": {
      "pr_number": 123,
      "author": "developer-a",
      "files_changed": 3
    },
    "files_analyzed": [
      "deployment/namespaces/invalid-ns.yaml"
    ],
    "context_size_tokens": 1250
  },
  "retrieved_docs": [
    {
      "document_id": "policy-namespace-naming-v1",
      "source": "03-ai-governance/policy-evaluator/opa/namespace_naming.rego",
      "relevance_score": 0.95,
      "content_summary": "Namespace naming must follow pattern: [env]-[team]-[app]"
    },
    {
      "document_id": "example-valid-namespace",
      "source": "11-examples/quickstarts/namespace-example.yaml",
      "relevance_score": 0.88,
      "content_summary": "Example of correctly formatted namespace"
    }
  ],
  "llm_interaction": {
    "model": "gpt-4-turbo",
    "temperature": 0.1,
    "max_tokens": 2000,
    "prompt": "Analyze the namespace naming violation and suggest a fix...",
    "prompt_tokens": 1500,
    "completion_tokens": 350,
    "total_tokens": 1850,
    "output": "The namespace 'myapp' violates the naming convention. Suggested fix: rename to 'dev-platform-myapp'..."
  },
  "candidate_actions": [
    {
      "action_id": "action-1",
      "action_type": "rename_namespace",
      "description": "Rename namespace from 'myapp' to 'dev-platform-myapp'",
      "confidence": 0.92,
      "estimated_impact": "low",
      "prerequisites": ["backup_existing_namespace"],
      "rollback_available": true
    },
    {
      "action_id": "action-2",
      "action_type": "add_policy_exception",
      "description": "Add policy exception for 'myapp' namespace",
      "confidence": 0.45,
      "estimated_impact": "medium",
      "prerequisites": [],
      "rollback_available": true
    }
  ],
  "selected_action": {
    "action_id": "action-1",
    "selection_rationale": "Highest confidence and maintains policy compliance",
    "confidence": 0.92,
    "approval_level": "Level B",
    "auto_approved": true
  },
  "execution": {
    "status": "completed",
    "started_at": "2025-11-06T21:00:05Z",
    "completed_at": "2025-11-06T21:00:45Z",
    "execution_log": "Renamed namespace successfully. Updated all references.",
    "artifacts": [
      "https://github.com/repo/pull/456"
    ]
  },
  "operator_review": {
    "required": false,
    "reviewed": false,
    "reviewed_by": null,
    "reviewed_at": null,
    "approval_status": "auto_approved",
    "feedback": null
  },
  "artifact_links": {
    "pull_request": "https://github.com/repo/pull/456",
    "issue": null,
    "commit": "abc123def456",
    "migration_report": "https://artifacts.com/reports/migration-12345.yaml",
    "validation_report": "https://artifacts.com/reports/validation-12345.json"
  },
  "compliance": {
    "policies_evaluated": [
      "governance.naming.namespace",
      "governance.security.baseline"
    ],
    "policy_violations": [],
    "compliance_status": "compliant"
  },
  "metrics": {
    "decision_latency_ms": 2345,
    "cost_estimate_usd": 0.023,
    "files_modified": 3,
    "lines_changed": 12
  }
}
```

## Usage

### Recording a Decision
```python
from decision_logger import DecisionLogger

logger = DecisionLogger()

decision = logger.create_decision(
    decision_type="policy_violation",
    trigger_event={
        "type": "workflow_run_completed",
        "source": "github_actions",
        "event_id": event_id
    }
)

# Add retrieved context
decision.add_retrieved_docs(docs)

# Add LLM interaction
decision.record_llm_interaction(
    model="gpt-4",
    prompt=prompt,
    output=output
)

# Select action
decision.select_action(
    action_id="action-1",
    confidence=0.92
)

# Record execution
decision.record_execution(
    status="completed",
    artifacts=["pr_url"]
)

# Save
decision.save()
```

### Querying Decisions
```python
# Find recent policy violations
violations = logger.query(
    decision_type="policy_violation",
    start_date="2025-11-01",
    end_date="2025-11-06"
)

# Find low-confidence decisions needing review
low_confidence = logger.query(
    confidence_lt=0.70,
    operator_review_pending=True
)

# Calculate success rate
success_rate = logger.calculate_success_rate(
    decision_type="policy_violation",
    days=30
)
```

## Audit Trail
All decision log entries are:
- Immutable once written
- Cryptographically signed
- Retained for compliance periods
- Queryable for analysis and auditing
- Used for model improvement (reinforcement learning)
