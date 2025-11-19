# Manifests - fixops-slageist L5

Kubernetes deployment manifests for L5.

## Structure

Choose either Kustomize or Helm (or organize into subdirectories).

## Requirements

- Must pass kubeconform/kubeval validation
- Must pass `kubectl --dry-run=server` test
- No unknown fields allowed (strict mode)
- Target Kubernetes 1.30+
