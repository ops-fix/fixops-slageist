# L2-kubernetes

## Overview

This directory holds Kubernetes security hardening assets aligned to the L2 security posture for the AI platform.

## Structure

- `manifests/`
  - `namespaces/` - Namespace-level Pod Security Standard enforcement
  - `deployments/` - Secure workload baselines and hardened deployment specs
  - `policies/` - Admission and runtime policies (Kyverno, OPA, etc.)
- `src/` - Source code (reserved)
- `contracts/` - API contracts and interfaces (reserved)
- `tests/` - Test suites and test data (reserved)

## Assets

- **Pod Security Standards**: `manifests/namespaces/pod-security-standards.yaml` labels the production namespace with restricted PSP-equivalent settings.
- **Secure deployment baseline**: `manifests/deployments/ai-platform-secure.yaml` applies non-root execution, seccomp, and read-only filesystem defaults.
- **Privileged enforcement policy**: `manifests/policies/disallow-privileged-containers.yaml` enforces Kyverno validation blocking privileged containers cluster-wide.

## Status

🚧 Under Development
