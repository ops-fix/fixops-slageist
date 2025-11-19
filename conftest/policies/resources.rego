# 資源管理策略
package resources

import rego.v1

# 檢查 FixOpsSLAgeist 特定配置
warn contains msg if {
    input.kind == "Deployment"
    contains(input.metadata.name, "fixops-slageist")
    container := input.spec.template.spec.containers[_]
    not container.env[_].name == "CONSCIOUSNESS_LEVEL"
    msg := "FixOpsSLAgeist deployments should have CONSCIOUSNESS_LEVEL environment variable"
}

# 檢查埠號配置
deny contains msg if {
    input.kind == "Service"
    contains(input.metadata.name, "fixops-slageist")
    port := input.spec.ports[_]
    port.port != 3010
    msg := sprintf("FixOpsSLAgeist service '%s' should use port 3010", [input.metadata.name])
}

# 檢查複製數限制
warn contains msg if {
    input.kind == "Deployment"
    input.spec.replicas > 10
    msg := sprintf("Deployment '%s' has more than 10 replicas, consider scaling strategy", [input.metadata.name])
}

# 要求健康檢查
deny contains msg if {
    input.kind == "Deployment"
    container := input.spec.template.spec.containers[_]
    not container.livenessProbe
    msg := sprintf("Container '%s' must have liveness probe", [container.name])
}

deny contains msg if {
    input.kind == "Deployment"
    container := input.spec.template.spec.containers[_]
    not container.readinessProbe
    msg := sprintf("Container '%s' must have readiness probe", [container.name])
}