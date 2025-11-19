package governance.security

# Security Policies for Kubernetes Resources
# Enforces security best practices and prevents common vulnerabilities

import future.keywords.if
import future.keywords.in

# Deny containers running as root
deny[msg] {
    input.kind == "Pod"
    container := input.spec.containers[_]
    not container.securityContext.runAsNonRoot
    msg := sprintf("Container '%s' must not run as root", [container.name])
}

deny[msg] {
    input.kind == "Deployment"
    container := input.spec.template.spec.containers[_]
    not container.securityContext.runAsNonRoot
    msg := sprintf("Container '%s' in Deployment must not run as root", [container.name])
}

# Deny privileged containers
deny[msg] {
    input.kind in {"Pod", "Deployment", "StatefulSet", "DaemonSet"}
    container := get_containers[_]
    container.securityContext.privileged == true
    msg := sprintf("Container '%s' must not run in privileged mode", [container.name])
}

# Require read-only root filesystem
deny[msg] {
    input.kind in {"Pod", "Deployment", "StatefulSet"}
    container := get_containers[_]
    not container.securityContext.readOnlyRootFilesystem
    msg := sprintf("Container '%s' must use read-only root filesystem", [container.name])
}

# Deny containers with capability additions (except allowed)
deny[msg] {
    container := get_containers[_]
    capability := container.securityContext.capabilities.add[_]
    not capability in allowed_capabilities
    msg := sprintf("Container '%s' adds disallowed capability '%s'", [container.name, capability])
}

allowed_capabilities := {"NET_BIND_SERVICE", "CHOWN", "DAC_OVERRIDE"}

# Require capability dropping
deny[msg] {
    container := get_containers[_]
    not container.securityContext.capabilities.drop
    msg := sprintf("Container '%s' must drop ALL capabilities", [container.name])
}

warn[msg] {
    container := get_containers[_]
    caps := container.securityContext.capabilities.drop
    not "ALL" in caps
    msg := sprintf("Container '%s' should drop ALL capabilities", [container.name])
}

# Deny host network usage
deny[msg] {
    input.kind in {"Pod", "Deployment", "StatefulSet", "DaemonSet"}
    input.spec.hostNetwork == true
    not is_allowed_host_network
    msg := "Host network usage is not allowed"
}

is_allowed_host_network {
    input.metadata.labels["allow-host-network"] == "true"
    input.metadata.namespace == "kube-system"
}

# Deny host path volumes (except specific allowed paths)
deny[msg] {
    input.kind in {"Pod", "Deployment", "StatefulSet"}
    volume := input.spec.volumes[_]
    volume.hostPath
    not is_allowed_host_path(volume.hostPath.path)
    msg := sprintf("HostPath volume '%s' is not allowed", [volume.hostPath.path])
}

is_allowed_host_path(path) {
    allowed_paths := {"/var/log", "/var/lib/docker"}
    path in allowed_paths
}

# Require security labels
deny[msg] {
    input.kind in {"Pod", "Deployment", "StatefulSet"}
    not has_security_labels
    msg := "Resource must have security labels: security-tier, data-classification"
}

has_security_labels {
    input.metadata.labels["security-tier"]
    input.metadata.labels["data-classification"]
}

# Validate security tier values
deny[msg] {
    tier := input.metadata.labels["security-tier"]
    not tier in {"critical", "high", "medium", "low"}
    msg := sprintf("Invalid security-tier '%s'. Must be: critical, high, medium, low", [tier])
}

# Validate data classification
deny[msg] {
    classification := input.metadata.labels["data-classification"]
    not classification in {"public", "internal", "confidential", "restricted"}
    msg := sprintf("Invalid data-classification '%s'", [classification])
}

# Require resource limits for critical workloads
deny[msg] {
    input.metadata.labels["security-tier"] == "critical"
    container := get_containers[_]
    not container.resources.limits
    msg := sprintf("Critical workload container '%s' must have resource limits", [container.name])
}

# Deny latest tag for production
deny[msg] {
    input.metadata.namespace
    startswith(input.metadata.namespace, "prod-")
    container := get_containers[_]
    endswith(container.image, ":latest")
    msg := sprintf("Production container '%s' must not use :latest tag", [container.name])
}

# Require image pull policy
deny[msg] {
    container := get_containers[_]
    not container.imagePullPolicy
    msg := sprintf("Container '%s' must specify imagePullPolicy", [container.name])
}

warn[msg] {
    container := get_containers[_]
    container.imagePullPolicy != "Always"
    msg := sprintf("Container '%s' should use imagePullPolicy: Always", [container.name])
}

# Deny containers without liveness/readiness probes (production)
warn[msg] {
    input.metadata.namespace
    startswith(input.metadata.namespace, "prod-")
    container := get_containers[_]
    not container.livenessProbe
    msg := sprintf("Production container '%s' should have livenessProbe", [container.name])
}

warn[msg] {
    input.metadata.namespace
    startswith(input.metadata.namespace, "prod-")
    container := get_containers[_]
    not container.readinessProbe
    msg := sprintf("Production container '%s' should have readinessProbe", [container.name])
}

# Require Pod Security Standards labels
deny[msg] {
    input.kind == "Namespace"
    input.metadata.labels["environment"] == "production"
    not has_pod_security_standards
    msg := "Production namespace must have Pod Security Standards labels"
}

has_pod_security_standards {
    input.metadata.labels["pod-security.kubernetes.io/enforce"]
    input.metadata.labels["pod-security.kubernetes.io/audit"]
}

# Helper to get containers from different resource types
get_containers[container] {
    input.kind == "Pod"
    container := input.spec.containers[_]
}

get_containers[container] {
    input.kind in {"Deployment", "StatefulSet", "DaemonSet"}
    container := input.spec.template.spec.containers[_]
}

# Audit trail for security evaluations
audit[decision] {
    decision := {
        "timestamp": time.now_ns(),
        "kind": input.kind,
        "name": input.metadata.name,
        "namespace": input.metadata.namespace,
        "security_tier": input.metadata.labels["security-tier"],
        "violations": count(deny),
        "warnings": count(warn)
    }
}
