package constitutional.naming

# L1 宪法级命名策略验证

deny[msg] {
    input.kind == "Namespace"
    not re_match("^(platform|ai)-[a-z0-9]([-a-z0-9]*[a-z0-9])?$", input.metadata.name)
    msg := sprintf("Namespace '%s' violates constitutional naming pattern: must start with 'platform-' or 'ai-' and follow DNS-1123", [input.metadata.name])
}

deny[msg] {
    input.kind == "Namespace"
    count(input.metadata.name) > 63
    msg := sprintf("Namespace '%s' exceeds maximum length of 63 characters", [input.metadata.name])
}

# 必需标签检查
required_labels := {
    "namespace.io/team",
    "namespace.io/domain", 
    "namespace.io/environment",
    "namespace.io/lifecycle",
    "baseline.level",
    "governance.io/constitutional"
}

deny[msg] {
    input.kind == "Namespace"
    missing := required_labels - {label | input.metadata.labels[label]}
    count(missing) > 0
    msg := sprintf("Namespace '%s' missing required constitutional labels: %v", [input.metadata.name, missing])
}

# 环境标签值验证
valid_environments := {"production", "staging", "development", "baseline"}

deny[msg] {
    input.kind == "Namespace"
    env := input.metadata.labels["namespace.io/environment"]
    not valid_environments[env]
    msg := sprintf("Namespace '%s' has invalid environment label: '%s'. Must be one of: %v", [input.metadata.name, env, valid_environments])
}

# 生命周期标签值验证
valid_lifecycles := {"active", "deprecated", "retired", "archived"}

deny[msg] {
    input.kind == "Namespace"
    lifecycle := input.metadata.labels["namespace.io/lifecycle"]
    not valid_lifecycles[lifecycle]
    msg := sprintf("Namespace '%s' has invalid lifecycle label: '%s'. Must be one of: %v", [input.metadata.name, lifecycle, valid_lifecycles])
}

# 基线级别验证
valid_levels := {"L1", "L2", "L3", "L4"}

deny[msg] {
    input.kind == "Namespace"
    level := input.metadata.labels["baseline.level"]
    not valid_levels[level]
    msg := sprintf("Namespace '%s' has invalid baseline level: '%s'. Must be one of: %v", [input.metadata.name, level, valid_levels])
}