# 命名規範策略
package naming

import rego.v1

# 檢查資源名稱是否符合命名規範
deny contains msg if {
    input.kind == "Deployment"
    not starts_with(input.metadata.name, "ops-")
    msg := sprintf("Deployment name '%s' must start with 'ops-' prefix", [input.metadata.name])
}

deny contains msg if {
    input.kind == "Service"
    not starts_with(input.metadata.name, "ops-")
    msg := sprintf("Service name '%s' must start with 'ops-' prefix", [input.metadata.name])
}

# 檢查標籤規範
deny contains msg if {
    input.kind in ["Deployment", "Service"]
    not input.metadata.labels["app.kubernetes.io/name"]
    msg := sprintf("%s '%s' must have label 'app.kubernetes.io/name'", [input.kind, input.metadata.name])
}

deny contains msg if {
    input.kind in ["Deployment", "Service"]
    not input.metadata.labels["app.kubernetes.io/version"]
    msg := sprintf("%s '%s' must have label 'app.kubernetes.io/version'", [input.kind, input.metadata.name])
}

# 檢查 FixOps 模組命名
deny contains msg if {
    input.kind == "Deployment"
    contains(input.metadata.name, "fixops")
    not regex.match(`^ops-fixops-[a-z0-9-]+$`, input.metadata.name)
    msg := sprintf("FixOps deployment '%s' must follow pattern 'ops-fixops-{module-name}'", [input.metadata.name])
}