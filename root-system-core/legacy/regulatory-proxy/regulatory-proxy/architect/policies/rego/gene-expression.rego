package gene_expression

# 實驗性：自主演化
# Experimental: Autonomous Evolution

import future.keywords.if
import future.keywords.in

# 基因表達規則 - 允許的演化模式
allowed_evolution_patterns := {
  "scale_horizontal": {"min_replicas": 1, "max_replicas": 10},
  "scale_vertical": {"min_cpu": "100m", "max_cpu": "2000m"},
  "feature_toggle": {"allowed": true, "requires_approval": false},
  "config_drift": {"allowed": true, "max_drift": 0.1}
}

# 檢查演化請求是否在允許範圍內
allow if {
  input.evolution_type in allowed_evolution_patterns
  validate_evolution_bounds(input)
}

# 驗證演化邊界
validate_evolution_bounds(request) if {
  pattern := allowed_evolution_patterns[request.evolution_type]
  request.evolution_type == "scale_horizontal"
  request.target_replicas >= pattern.min_replicas
  request.target_replicas <= pattern.max_replicas
}

validate_evolution_bounds(request) if {
  pattern := allowed_evolution_patterns[request.evolution_type]
  request.evolution_type == "config_drift"
  request.drift_ratio <= pattern.max_drift
}

# 拒絕危險的演化
deny[msg] if {
  input.evolution_type == "architecture_change"
  not input.governance_approval
  msg := "Architecture changes require governance approval"
}

deny[msg] if {
  input.evolution_type == "scale_horizontal"
  input.target_replicas > 10
  msg := "Horizontal scaling limited to 10 replicas without approval"
}

# 需要人工審批的演化
requires_approval[msg] if {
  input.evolution_type == "breaking_change"
  msg := "Breaking changes require manual approval"
}

requires_approval[msg] if {
  input.risk_score > 0.7
  msg := sprintf("High risk evolution (score: %v) requires approval", [input.risk_score])
}
