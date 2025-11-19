# Policy Manifests

This directory contains policy definitions for:

- Kyverno policies
- OPA Gatekeeper constraints
- Pod Security Standards

## Validation

All policies must:

- Pass `kubectl --dry-run=server` validation
- Be tested with policy testing frameworks
- Include documentation and examples

## Standards

- No privileged containers without explicit justification
- Resource limits required
- Network policies enforced
- Image signing validation
