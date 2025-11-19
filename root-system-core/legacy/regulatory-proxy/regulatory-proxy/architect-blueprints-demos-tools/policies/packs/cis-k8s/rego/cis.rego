package cis_k8s

# CIS Kubernetes Benchmark Policies
# Based on CIS Kubernetes Benchmark v1.8.0

import future.keywords.if
import future.keywords.in

# 5.2.1 - Minimize the admission of privileged containers
deny[msg] if {
  input.kind == "Pod"
  container := input.spec.containers[_]
  container.securityContext.privileged == true
  not has_exception(input)
  msg := sprintf("CIS 5.2.1: Privileged container '%s' is not allowed", [container.name])
}

deny[msg] if {
  input.kind in ["Deployment", "StatefulSet", "DaemonSet"]
  container := input.spec.template.spec.containers[_]
  container.securityContext.privileged == true
  not has_exception(input)
  msg := sprintf("CIS 5.2.1: Privileged container '%s' is not allowed", [container.name])
}

# 5.2.2 - Minimize the admission of containers with capabilities
deny[msg] if {
  input.kind in ["Pod", "Deployment", "StatefulSet", "DaemonSet"]
  container := get_containers(input)[_]
  capabilities := container.securityContext.capabilities.add
  dangerous_cap := capabilities[_]
  dangerous_cap in ["SYS_ADMIN", "NET_ADMIN", "SYS_MODULE"]
  not has_exception(input)
  msg := sprintf("CIS 5.2.2: Dangerous capability '%s' in container '%s'", [dangerous_cap, container.name])
}

# 5.2.3 - Minimize the admission of containers with hostPath volumes
deny[msg] if {
  input.kind in ["Pod", "Deployment", "StatefulSet", "DaemonSet"]
  volumes := get_volumes(input)
  volume := volumes[_]
  volume.hostPath
  not has_exception(input)
  msg := sprintf("CIS 5.2.3: hostPath volume '%s' is not allowed", [volume.name])
}

# 5.2.4 - Minimize the admission of containers with hostNetwork
deny[msg] if {
  input.kind in ["Pod", "Deployment", "StatefulSet", "DaemonSet"]
  spec := get_pod_spec(input)
  spec.hostNetwork == true
  not has_exception(input)
  msg := "CIS 5.2.4: hostNetwork is not allowed"
}

# 5.2.5 - Minimize the admission of containers with allowPrivilegeEscalation
deny[msg] if {
  input.kind in ["Pod", "Deployment", "StatefulSet", "DaemonSet"]
  container := get_containers(input)[_]
  container.securityContext.allowPrivilegeEscalation != false
  not has_exception(input)
  msg := sprintf("CIS 5.2.5: allowPrivilegeEscalation must be false for container '%s'", [container.name])
}

# 5.7.2 - Ensure that the seccomp profile is set
warn[msg] if {
  input.kind in ["Pod", "Deployment", "StatefulSet", "DaemonSet"]
  spec := get_pod_spec(input)
  not spec.securityContext.seccompProfile
  msg := "CIS 5.7.2: seccomp profile should be set"
}

# 5.7.3 - Apply Security Context to Pods and Containers
deny[msg] if {
  input.kind in ["Pod", "Deployment", "StatefulSet", "DaemonSet"]
  spec := get_pod_spec(input)
  not spec.securityContext.runAsNonRoot
  not has_exception(input)
  msg := "CIS 5.7.3: runAsNonRoot must be set to true"
}

# Helper functions
get_containers(obj) := containers if {
  obj.kind == "Pod"
  containers := obj.spec.containers
}

get_containers(obj) := containers if {
  obj.kind in ["Deployment", "StatefulSet", "DaemonSet"]
  containers := obj.spec.template.spec.containers
}

get_volumes(obj) := volumes if {
  obj.kind == "Pod"
  volumes := obj.spec.volumes
}

get_volumes(obj) := volumes if {
  obj.kind in ["Deployment", "StatefulSet", "DaemonSet"]
  volumes := obj.spec.template.spec.volumes
}

get_pod_spec(obj) := spec if {
  obj.kind == "Pod"
  spec := obj.spec
}

get_pod_spec(obj) := spec if {
  obj.kind in ["Deployment", "StatefulSet", "DaemonSet"]
  spec := obj.spec.template.spec
}

has_exception(obj) if {
  obj.metadata.annotations["architect.gov.dev/cis-exception"]
}
