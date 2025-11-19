# Performance Gates Policy
# 職責：定義性能閘門規則

package architect.performance.gates

import future.keywords.contains
import future.keywords.if
import future.keywords.in

# 默認拒絕
default pass = false

# 通過條件
pass if {
	latency_acceptable
	throughput_acceptable
	error_rate_acceptable
	resource_usage_acceptable
}

# 延遲檢查
latency_acceptable if {
	input.metrics.latency.p50 < 50
	input.metrics.latency.p95 < 200
	input.metrics.latency.p99 < 500
}

# 吞吐量檢查
throughput_acceptable if {
	input.metrics.throughput.requests_per_second >= 100
	input.metrics.throughput.events_per_second >= 500
}

# 錯誤率檢查
error_rate_acceptable if {
	input.metrics.error_rate < 0.01  # < 1%
}

# 資源使用檢查
resource_usage_acceptable if {
	cpu_usage_ok
	memory_usage_ok
	storage_usage_ok
}

cpu_usage_ok if {
	input.metrics.resources.cpu.usage_percent < 80
}

memory_usage_ok if {
	input.metrics.resources.memory.usage_percent < 85
}

storage_usage_ok if {
	input.metrics.resources.storage.usage_percent < 90
}

# Gate 特定性能要求
gate_execution_performance if {
	input.metrics.gate.execution.p99 < 100  # < 100ms
	input.metrics.gate.success_rate >= 0.99  # >= 99%
}

# 違規規則
violation contains msg if {
	input.metrics.latency.p99 >= 500
	msg := sprintf("P99 latency too high: %vms (max: 500ms)", [input.metrics.latency.p99])
}

violation contains msg if {
	input.metrics.error_rate >= 0.01
	msg := sprintf("Error rate too high: %.2f%% (max: 1%%)", [input.metrics.error_rate * 100])
}

violation contains msg if {
	input.metrics.resources.cpu.usage_percent >= 80
	msg := sprintf("CPU usage too high: %.1f%% (max: 80%%)", [input.metrics.resources.cpu.usage_percent])
}

# 警告規則
warning contains msg if {
	input.metrics.latency.p95 >= 150
	input.metrics.latency.p95 < 200
	msg := sprintf("P95 latency approaching limit: %vms", [input.metrics.latency.p95])
}

warning contains msg if {
	input.metrics.resources.memory.usage_percent >= 75
	input.metrics.resources.memory.usage_percent < 85
	msg := sprintf("Memory usage high: %.1f%%", [input.metrics.resources.memory.usage_percent])
}

# 性能報告
performance_report := {
	"timestamp": time.now_ns(),
	"pass": pass,
	"latency": latency_acceptable,
	"throughput": throughput_acceptable,
	"error_rate": error_rate_acceptable,
	"resource_usage": resource_usage_acceptable,
	"gate_execution": gate_execution_performance,
	"violations": violation,
	"warnings": warning,
}
