package cell_division

# 實驗性：拓撲擴縮
# Experimental: Topology Scaling

import future.keywords.if
import future.keywords.in

# 細胞分裂規則
default allow_division := false

# 允許細胞分裂的條件
allow_division if {
  input.kind == "Cell"
  input.metrics.cpu_usage > 0.8
  input.metrics.memory_usage > 0.8
  input.current_replicas < input.max_replicas
}

allow_division if {
  input.kind == "Cell"
  input.metrics.request_rate > input.capacity_threshold
  input.current_replicas < input.max_replicas
}

# 允許細胞合併（減少副本）
allow_merge if {
  input.kind == "Cell"
  input.metrics.cpu_usage < 0.3
  input.metrics.memory_usage < 0.3
  input.current_replicas > input.min_replicas
}

# 拓撲約束
deny[msg] if {
  input.kind == "Cell"
  input.operation == "divide"
  input.target_zone not in input.allowed_zones
  msg := sprintf("Cell division not allowed in zone: %s", [input.target_zone])
}

deny[msg] if {
  input.kind == "Cell"
  input.operation == "divide"
  count_cells_in_zone(input.target_zone) >= input.zone_capacity
  msg := sprintf("Zone capacity exceeded: %s", [input.target_zone])
}

# 計算區域內的細胞數量（示例函數）
count_cells_in_zone(zone) := count if {
  cells := input.topology[zone].cells
  count := count(cells)
}

# 分裂後健康檢查要求
health_check_required if {
  input.operation == "divide"
  input.new_cell.ready_probe_initial_delay_seconds >= 10
}

# 分裂速率限制
deny[msg] if {
  input.kind == "Cell"
  input.operation == "divide"
  input.division_rate > input.max_division_rate_per_minute
  msg := "Division rate exceeds maximum allowed rate"
}

# 跨可用區分布要求
warn[msg] if {
  input.kind == "Cell"
  input.operation == "divide"
  not has_multi_az_distribution(input.topology)
  msg := "Consider multi-AZ distribution for better resilience"
}

has_multi_az_distribution(topology) if {
  zones := [zone | topology[zone]]
  count(zones) >= 2
}
