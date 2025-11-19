# L2-kubernetes

## Overview
This directory contains the L2 Kubernetes-native implementation.

## Structure
- `manifests/` - Kubernetes manifests and Helm charts for workload deployment
  - `helm/ai-platform/` - Helm chart defining the AI platform deployment stack
- `gitops/` - GitOps definitions for Argo CD orchestration
  - `argocd/applications/` - Environment-specific Argo CD Application specs
  - `argocd/projects/` - Argo CD AppProject governance boundaries
- `src/` - Source code *(reserved)*
- `contracts/` - API contracts and interfaces *(reserved)*
- `tests/` - Test suites and test data *(reserved)*

## Status
🚧 Under Development
