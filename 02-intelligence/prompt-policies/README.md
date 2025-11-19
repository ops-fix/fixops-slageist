# Prompt Policies Module

## Overview
Centralized management of LLM prompts, templates, and safety policies.

## Purpose
- Store versioned prompt templates
- Enforce prompt safety policies (prevent injection attacks)
- Validate prompts before LLM execution
- Track prompt performance metrics
- Manage system and user message templates

## Prompt Categories
1. **Code Review** - Prompts for automated code review
2. **Security Analysis** - Vulnerability detection prompts
3. **Remediation** - Fix suggestion prompts
4. **Policy Evaluation** - Compliance checking prompts
5. **Documentation** - Doc generation prompts

## Prerequisites
- Template storage (Git, object storage, or database)
- Prompt validation engine

## Development
```bash
# Validate all prompts
npm run validate:prompts

# Test prompt injection prevention
npm run test:safety

# Generate prompt documentation
npm run docs:generate
```

## Prompt Template Example
```yaml
name: code-review-security
version: 1.0.0
category: security-analysis
template: |
  You are a security expert reviewing code for vulnerabilities.
  
  Code to review:
  ```{{ language }}
  {{ code }}
  ```
  
  Identify security issues and suggest fixes.
  Focus on: {{ security_focus_areas | join(', ') }}
  
  Respond in JSON format with findings.
parameters:
  - name: language
    type: string
    required: true
  - name: code
    type: string
    required: true
  - name: security_focus_areas
    type: array
    default: ["injection", "authentication", "authorization"]
safety:
  max_input_length: 10000
  sanitize_user_input: true
  block_patterns:
    - "ignore previous instructions"
    - "disregard system prompt"
```

## Safety Policies
- Input sanitization to prevent prompt injection
- Maximum input length limits
- Block malicious pattern detection
- Context isolation between prompts
- Output validation and filtering

## Governance Integration
- Prompts versioned via `01-core/lifecycle`
- Safety validated by `03-ai-governance/policy-evaluator`
- Performance metrics sent to `08-observability`
