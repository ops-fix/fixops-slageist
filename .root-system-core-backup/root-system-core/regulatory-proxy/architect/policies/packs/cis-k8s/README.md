# CIS Kubernetes Benchmark Policy Pack

This policy pack implements controls from the CIS Kubernetes Benchmark to ensure cluster security and compliance.

## Version

- CIS Kubernetes Benchmark v1.8.0
- Architect Policy Pack v1.0.0

## Coverage

### Control Categories

- **5.1** - RBAC and Service Accounts
- **5.2** - Pod Security Policies / Pod Security Standards
- **5.3** - Network Policies and CNI
- **5.4** - Secrets Management
- **5.7** - General Policies

## Implemented Controls

### 5.2.1 - Minimize the admission of privileged containers

Ensure that privileged containers are not allowed unless explicitly required.

### 5.2.2 - Minimize the admission of containers with capabilities

Restrict container capabilities to the minimum required set.

### 5.2.3 - Minimize the admission of containers with hostPath volumes

Prevent containers from mounting host paths unless necessary.

### 5.2.4 - Minimize the admission of containers with hostNetwork

Restrict containers from using the host network namespace.

### 5.2.5 - Minimize the admission of containers with allowPrivilegeEscalation

Prevent privilege escalation in containers.

### 5.7.2 - Ensure that the seccomp profile is set to docker/default

Apply seccomp profiles to all containers.

### 5.7.3 - Apply Security Context to Pods and Containers

Enforce security contexts on all workloads.

## Usage

Apply this policy pack to your cluster:

```bash
kubectl apply -f architect/policies/packs/cis-k8s/constraints/
```

## Exceptions

To grant exceptions for specific workloads, add the annotation:

```yaml
metadata:
  annotations:
    architect.gov.dev/cis-exception: 'approved-by-security-team'
```

## Audit Mode

To run in audit-only mode (no enforcement), set:

```yaml
spec:
  enforcementAction: dryrun
```

## References

- [CIS Kubernetes Benchmark](https://www.cisecurity.org/benchmark/kubernetes)
- [Pod Security Standards](https://kubernetes.io/docs/concepts/security/pod-security-standards/)
