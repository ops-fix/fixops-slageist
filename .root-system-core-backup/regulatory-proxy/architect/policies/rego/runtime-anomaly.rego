package runtime_anomaly

# 運行時異常檢測
# Runtime Anomaly Detection

import future.keywords.if
import future.keywords.in

# 檢測異常CPU使用率
deny[msg] if {
  input.kind == "Metrics"
  input.type == "cpu"
  input.value > input.threshold * 1.5
  msg := sprintf("CPU usage anomaly detected: %v%% (threshold: %v%%)", [input.value, input.threshold])
}

# 檢測異常內存使用
deny[msg] if {
  input.kind == "Metrics"
  input.type == "memory"
  input.value > input.threshold * 1.3
  msg := sprintf("Memory usage anomaly detected: %vMB (threshold: %vMB)", [input.value, input.threshold])
}

# 檢測異常錯誤率
deny[msg] if {
  input.kind == "Metrics"
  input.type == "error_rate"
  input.value > 0.05
  msg := sprintf("Error rate anomaly detected: %v%% (threshold: 5%%)", [input.value * 100])
}

# 檢測異常延遲
warn[msg] if {
  input.kind == "Metrics"
  input.type == "latency"
  input.p95 > input.slo_target * 1.2
  msg := sprintf("Latency approaching SLO violation: P95=%vms (target: %vms)", [input.p95, input.slo_target])
}

# 檢測流量異常
warn[msg] if {
  input.kind == "Metrics"
  input.type == "requests"
  deviation := abs(input.value - input.baseline) / input.baseline
  deviation > 0.5
  msg := sprintf("Traffic anomaly detected: %v%% deviation from baseline", [deviation * 100])
}
