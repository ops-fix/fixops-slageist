# Security Baseline Policy
# 職責：定義基礎安全要求

package architect.security.baseline

import future.keywords.contains
import future.keywords.if
import future.keywords.in

# 默認拒絕
default allow = false

# 允許的條件
allow if {
	all_security_gates_passed
	no_critical_vulnerabilities
	valid_provenance
}

# 檢查所有安全 Gate 是否通過
all_security_gates_passed if {
	input.gates.security.status == "passed"
	input.gates.compliance.status == "passed"
	input.gates["supply-chain"].status == "passed"
}

# 檢查是否沒有嚴重漏洞
no_critical_vulnerabilities if {
	count(critical_vulns) == 0
}

critical_vulns contains vuln if {
	some vuln in input.vulnerabilities
	vuln.severity == "critical"
}

# 檢查是否有有效的來源證明
valid_provenance if {
	input.provenance.verified == true
	input.provenance.signature_valid == true
	input.provenance.sbom_present == true
}

# 違規規則
violation contains msg if {
	count(critical_vulns) > 0
	msg := sprintf("Found %d critical vulnerabilities", [count(critical_vulns)])
}

violation contains msg if {
	not input.provenance.verified
	msg := "Provenance verification failed"
}

violation contains msg if {
	not input.provenance.sbom_present
	msg := "SBOM not present"
}

# 警告規則
warning contains msg if {
	count(high_vulns) > 0
	msg := sprintf("Found %d high severity vulnerabilities", [count(high_vulns)])
}

high_vulns contains vuln if {
	some vuln in input.vulnerabilities
	vuln.severity == "high"
}

# 審計信息
audit_info := {
	"timestamp": time.now_ns(),
	"policy": "security_baseline",
	"version": "1.0.0",
	"violations": violation,
	"warnings": warning,
	"allowed": allow,
}
