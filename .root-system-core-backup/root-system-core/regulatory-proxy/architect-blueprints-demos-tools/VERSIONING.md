# Versioning and Compatibility

## Version Scheme

Architect follows Semantic Versioning 2.0.0:

```
MAJOR.MINOR.PATCH[-PRERELEASE][+BUILD]
```

- **MAJOR**: Incompatible API changes
- **MINOR**: Backwards-compatible functionality additions
- **PATCH**: Backwards-compatible bug fixes
- **PRERELEASE**: Optional pre-release identifier (alpha, beta, rc)
- **BUILD**: Optional build metadata

## Policy Pack Versioning

Policy packs have independent versioning:

```
<pack-name>-v<MAJOR>.<MINOR>.<PATCH>
```

Example:
- `cis-k8s-v1.8.0`
- `pci-dss-v4.0.0`
- `baseline-security-v1.0.0`

## Compatibility Matrix

### Architect Control Plane

| Architect Version | Kubernetes | OPA/Gatekeeper | Helm |
|-------------------|------------|----------------|------|
| 1.0.x             | 1.24-1.29  | 3.14+          | 3.x  |
| 0.9.x (beta)      | 1.23-1.28  | 3.13+          | 3.x  |

### Policy Packs

| Policy Pack       | Version | Architect | Kubernetes |
|-------------------|---------|-----------|------------|
| baseline-security | v1.0.0  | 1.0+      | 1.24+      |
| cis-k8s           | v1.8.0  | 1.0+      | 1.24+      |
| pci-dss           | v4.0.0  | 1.0+      | 1.24+      |

### CRD API Versions

| CRD              | API Version    | Status  | Deprecated | Removed |
|------------------|----------------|---------|------------|---------|
| GatePolicy       | v1alpha1       | Stable  | -          | -       |
| FitnessProfile   | v1alpha1       | Stable  | -          | -       |
| RiskProfile      | v1alpha1       | Stable  | -          | -       |

## Upgrade Path

### From 0.9.x to 1.0.x

1. **Backup existing resources**:
   ```bash
   kubectl get gatepolicies -A -o yaml > gatepolicies-backup.yaml
   kubectl get fitnessprofiles -A -o yaml > fitness-backup.yaml
   ```

2. **Update CRDs**:
   ```bash
   kubectl apply -f architect/deploy/operator/config/crd/
   ```

3. **Upgrade Helm release**:
   ```bash
   helm upgrade architect ./architect/deploy/helm \
     --namespace architect-system \
     --reuse-values
   ```

4. **Verify operator**:
   ```bash
   kubectl get pods -n architect-system
   kubectl logs -n architect-system deployment/architect-operator
   ```

## Breaking Changes

### Version 1.0.0

- **Initial stable release**
- CRD API promoted to v1alpha1
- Baseline security policies now enforced by default

### Version 0.9.0

- Beta release
- Introduction of FitnessProfile and RiskProfile CRDs
- Policy pack structure standardized

## Deprecation Policy

- **Deprecation Notice**: Minimum 2 minor versions
- **Removal**: Minimum 1 major version after deprecation
- **Migration Guide**: Provided with deprecation notice

Example timeline:
- v1.0.0: Feature introduced
- v1.3.0: Feature deprecated (notice given)
- v2.0.0: Feature removed

## Policy Pack Updates

Policy packs can be updated independently:

```bash
# Update CIS-K8s pack
kubectl apply -f architect/policies/packs/cis-k8s/constraints/

# Update PCI-DSS pack
kubectl apply -f architect/policies/packs/pci-dss/constraints/
```

### Policy Pack Compatibility

| Architect | baseline | cis-k8s | pci-dss |
|-----------|----------|---------|---------|
| 1.0.x     | 1.0+     | 1.8+    | 4.0+    |
| 0.9.x     | 0.9+     | 1.7+    | 3.2+    |

## Release Channels

### Stable
- Recommended for production
- Fully tested and supported
- Release cadence: Quarterly

### Beta
- Preview of upcoming features
- Testing encouraged
- Release cadence: Monthly

### Alpha
- Experimental features
- Not for production
- Release cadence: As needed

## Support Policy

- **Current Version (1.0.x)**: Full support
- **Previous Minor (0.9.x)**: Security fixes only
- **Older Versions**: Community support

## Checking Versions

```bash
# Check operator version
kubectl get deployment architect-operator \
  -n architect-system \
  -o jsonpath='{.spec.template.spec.containers[0].image}'

# Check CRD versions
kubectl get crds | grep architect.gov.dev

# Check policy pack versions
kubectl get configmap -n architect-system \
  architect-gates-map -o yaml
```

## Version Pinning

For production, always pin versions:

```yaml
# Helm values.yaml
operator:
  image:
    repository: ghcr.io/root-gov-dev/architect-operator
    tag: v1.0.0  # Pin specific version
    pullPolicy: IfNotPresent
```

## Changelog

See [CHANGELOG.md](../CHANGELOG.md) for detailed release notes.
