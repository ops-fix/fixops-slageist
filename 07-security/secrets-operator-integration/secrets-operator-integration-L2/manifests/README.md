# Kubernetes Manifests - 07-security.secrets-operator-integration@L2

## Structure

- `kustomize/` - Kustomize-based deployment
- `policies/` - Policy definitions (L3+)

## Validation

All manifests must pass:

```bash
# Kubeconform validation
kubeconform -strict -kubernetes-version 1.30.0 kustomize/

# Kubectl dry-run
kubectl apply -k kustomize/ --dry-run=server

# Policy validation
kubectl apply -f policies/ --dry-run=server
```

## Deployment

```bash
# Apply with kustomize
kubectl apply -k kustomize/

# Verify deployment
kubectl get all -n 07-security-secrets-operator-integration
```

## Standards

- Kubernetes version: 1.30
- Strict validation enabled
- Unknown fields: forbidden
- Minimal RBAC permissions
- PodSecurity: restricted (enforced)
