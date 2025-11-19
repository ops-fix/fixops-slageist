# 安全策略
package security

import rego.v1

# 禁止 privileged containers
deny contains msg if {
    input.kind == "Deployment"
    input.spec.template.spec.securityContext.privileged == true
    msg := "Privileged containers are not allowed"
}

# 要求非 root 用戶
deny contains msg if {
    input.kind == "Deployment"
    container := input.spec.template.spec.containers[_]
    not container.securityContext.runAsNonRoot
    msg := sprintf("Container '%s' must run as non-root user", [container.name])
}

# 禁止 hostNetwork
deny contains msg if {
    input.kind == "Deployment"
    input.spec.template.spec.hostNetwork == true
    msg := "hostNetwork is not allowed"
}

# 要求資源限制
deny contains msg if {
    input.kind == "Deployment"
    container := input.spec.template.spec.containers[_]
    not container.resources.limits.memory
    msg := sprintf("Container '%s' must have memory limits", [container.name])
}

deny contains msg if {
    input.kind == "Deployment"
    container := input.spec.template.spec.containers[_]
    not container.resources.limits.cpu
    msg := sprintf("Container '%s' must have CPU limits", [container.name])
}

# 禁止預設 service account
deny contains msg if {
    input.kind == "Deployment"
    input.spec.template.spec.serviceAccountName == "default"
    msg := "Pods should not use the default service account"
}