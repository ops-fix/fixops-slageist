# Supply Chain Security Policy
# 職責：定義供應鏈安全規則

package architect.supplychain.security

import future.keywords.contains
import future.keywords.if
import future.keywords.in

# 默認拒絕
default allow = false

# 允許條件
allow if {
	sbom_valid
	signatures_valid
	provenance_verified
	no_known_malicious_dependencies
}

# SBOM 驗證
sbom_valid if {
	input.sbom.present == true
	input.sbom.format == "SPDX-2.3"
	input.sbom.complete == true
	count(input.sbom.components) > 0
}

# 簽名驗證
signatures_valid if {
	input.signatures.present == true
	input.signatures.algorithm == "Ed25519"
	input.signatures.verified == true
	trusted_signer
}

trusted_signer if {
	some signer in input.signatures.signers
	signer.email in data.trusted_signers
}

# 來源驗證
provenance_verified if {
	input.provenance.present == true
	input.provenance.format == "in-toto"
	input.provenance.build_verified == true
	input.provenance.source_verified == true
}

# 檢查惡意依賴
no_known_malicious_dependencies if {
	count(malicious_deps) == 0
}

malicious_deps contains dep if {
	some dep in input.sbom.components
	dep.name in data.malicious_packages
}

malicious_deps contains dep if {
	some dep in input.sbom.components
	dep.hash in data.known_malicious_hashes
}

# 許可證合規
license_compliant if {
	count(prohibited_licenses) == 0
}

prohibited_licenses contains license if {
	some comp in input.sbom.components
	some license in comp.licenses
	license in data.prohibited_licenses
}

# 漏洞檢查
no_critical_vulnerabilities if {
	count(critical_vulns) == 0
}

critical_vulns contains vuln if {
	some comp in input.sbom.components
	some vuln in comp.vulnerabilities
	vuln.severity == "critical"
	vuln.fixed_version == ""
}

# 違規規則
violation contains msg if {
	not input.sbom.present
	msg := "SBOM not present"
}

violation contains msg if {
	not input.signatures.verified
	msg := "Signature verification failed"
}

violation contains msg if {
	not input.provenance.build_verified
	msg := "Build provenance verification failed"
}

violation contains msg if {
	count(malicious_deps) > 0
	msg := sprintf("Found %d known malicious dependencies", [count(malicious_deps)])
}

violation contains msg if {
	count(critical_vulns) > 0
	msg := sprintf("Found %d critical vulnerabilities without fixes", [count(critical_vulns)])
}

# 警告規則
warning contains msg if {
	count(prohibited_licenses) > 0
	msg := sprintf("Found %d components with prohibited licenses", [count(prohibited_licenses)])
}

warning contains msg if {
	count(high_vulns) > 0
	msg := sprintf("Found %d high severity vulnerabilities", [count(high_vulns)])
}

high_vulns contains vuln if {
	some comp in input.sbom.components
	some vuln in comp.vulnerabilities
	vuln.severity == "high"
}

# 供應鏈報告
supply_chain_report := {
	"timestamp": time.now_ns(),
	"allowed": allow,
	"sbom_valid": sbom_valid,
	"signatures_valid": signatures_valid,
	"provenance_verified": provenance_verified,
	"license_compliant": license_compliant,
	"vulnerabilities": {
		"critical": count(critical_vulns),
		"high": count(high_vulns),
	},
	"violations": violation,
	"warnings": warning,
}
