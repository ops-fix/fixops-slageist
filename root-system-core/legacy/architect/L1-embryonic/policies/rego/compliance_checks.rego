# Compliance Checks Policy
# 職責：定義合規性檢查規則

package architect.compliance.checks

import future.keywords.contains
import future.keywords.if
import future.keywords.in

# 默認拒絕
default compliant = false

# 合規條件
compliant if {
	soc2_compliant
	gdpr_compliant
	pci_dss_compliant
}

# SOC 2 合規檢查
soc2_compliant if {
	audit_logs_enabled
	encryption_at_rest
	encryption_in_transit
	access_control_enabled
}

# GDPR 合規檢查
gdpr_compliant if {
	data_classification_present
	consent_management_enabled
	data_retention_policy_defined
	right_to_deletion_supported
}

# PCI-DSS 合規檢查
pci_dss_compliant if {
	network_segmentation
	strong_authentication
	regular_security_testing
	secure_coding_practices
}

# 輔助規則
audit_logs_enabled if {
	input.config.audit_logs.enabled == true
	input.config.audit_logs.retention_days >= 90
}

encryption_at_rest if {
	input.config.encryption.at_rest == true
	input.config.encryption.algorithm in ["AES-256", "ChaCha20"]
}

encryption_in_transit if {
	input.config.mtls.enabled == true
	input.config.mtls.min_tls_version == "1.3"
}

access_control_enabled if {
	input.config.rbac.enabled == true
	input.config.mfa.required_for_admin == true
}

data_classification_present if {
	input.data.classification != ""
	input.data.classification in ["public", "internal", "confidential", "restricted"]
}

consent_management_enabled if {
	input.gdpr.consent_tracking == true
}

data_retention_policy_defined if {
	input.data.retention_policy != null
	input.data.retention_policy.defined == true
}

right_to_deletion_supported if {
	input.gdpr.deletion_capability == true
}

network_segmentation if {
	input.network.segmentation == true
	count(input.network.policies) > 0
}

strong_authentication if {
	input.authentication.password_policy.min_length >= 12
	input.authentication.mfa.enabled == true
}

regular_security_testing if {
	input.security.testing.frequency == "quarterly"
	input.security.testing.types contains "penetration"
}

secure_coding_practices if {
	input.development.code_review.required == true
	input.development.sast.enabled == true
	input.development.dependency_scanning.enabled == true
}

# 違規規則
violation contains msg if {
	not audit_logs_enabled
	msg := "Audit logs not properly configured"
}

violation contains msg if {
	not encryption_at_rest
	msg := "Encryption at rest not enabled or using weak algorithm"
}

violation contains msg if {
	not encryption_in_transit
	msg := "Encryption in transit (mTLS) not properly configured"
}

# 合規報告
compliance_report := {
	"timestamp": time.now_ns(),
	"soc2": soc2_compliant,
	"gdpr": gdpr_compliant,
	"pci_dss": pci_dss_compliant,
	"overall": compliant,
	"violations": violation,
}
