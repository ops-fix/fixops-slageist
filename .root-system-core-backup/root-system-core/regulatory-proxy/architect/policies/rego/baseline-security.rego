package baseline

# 基礎安全政策
# Baseline Security Policy

deny[msg] {
  input.kind == "Deployment"
  not input.spec.template.spec.securityContext.runAsNonRoot
  msg := "runAsNonRoot must be set"
}

deny[msg] {
  input.kind == "Deployment"
  container := input.spec.template.spec.containers[_]
  not container.securityContext.allowPrivilegeEscalation == false
  msg := sprintf("Container '%s' must set allowPrivilegeEscalation to false", [container.name])
}

deny[msg] {
  input.kind == "Deployment"
  container := input.spec.template.spec.containers[_]
  not container.securityContext.readOnlyRootFilesystem == true
  msg := sprintf("Container '%s' must use read-only root filesystem", [container.name])
}

deny[msg] {
  input.kind == "Pod"
  not input.spec.securityContext.runAsNonRoot
  msg := "Pod must run as non-root user"
}

deny[msg] {
  input.kind == "Service"
  input.spec.type == "LoadBalancer"
  not input.metadata.annotations["security.architect.gov.dev/approved"]
  msg := "LoadBalancer services require explicit security approval"
}

warn[msg] {
  input.kind == "Deployment"
  not input.spec.template.spec.securityContext.seccompProfile
  msg := "Seccomp profile is recommended for enhanced security"
}

warn[msg] {
  input.kind == "Deployment"
  container := input.spec.template.spec.containers[_]
  not container.resources.limits
  msg := sprintf("Container '%s' should define resource limits", [container.name])
}
