package pci_dss

# PCI DSS v4.0 Compliance Policies
# Payment Card Industry Data Security Standard

import future.keywords.if
import future.keywords.in

# Requirement 2.2.4 - System security parameters are configured to prevent misuse
deny[msg] if {
  input.kind in ["Deployment", "StatefulSet"]
  container := input.spec.template.spec.containers[_]
  container.securityContext.privileged == true
  msg := sprintf("PCI-DSS 2.2.4: Privileged container '%s' violates security parameters", [container.name])
}

# Requirement 3.4.1 - PAN is rendered unreadable
deny[msg] if {
  input.kind == "ConfigMap"
  value := input.data[_]
  contains(value, "card")
  not input.metadata.annotations["architect.gov.dev/encrypted"]
  msg := "PCI-DSS 3.4.1: Potential unencrypted cardholder data detected"
}

# Requirement 4.2.1 - Strong cryptography is used
deny[msg] if {
  input.kind == "Ingress"
  not input.spec.tls
  has_payment_annotation(input)
  msg := "PCI-DSS 4.2.1: Payment service ingress must use TLS"
}

deny[msg] if {
  input.kind == "Service"
  input.spec.type == "LoadBalancer"
  has_payment_annotation(input)
  not input.metadata.annotations["service.beta.kubernetes.io/aws-load-balancer-ssl-cert"]
  msg := "PCI-DSS 4.2.1: Payment service LoadBalancer must use SSL/TLS"
}

# Requirement 6.3.2 - All vulnerabilities are addressed
warn[msg] if {
  input.kind in ["Deployment", "StatefulSet"]
  container := input.spec.template.spec.containers[_]
  not container.image contains "@sha256:"
  has_payment_annotation(input)
  msg := sprintf("PCI-DSS 6.3.2: Container '%s' should use digest pinning for vulnerability tracking", [container.name])
}

# Requirement 8.2.1 - Strong authentication
deny[msg] if {
  input.kind == "Service"
  input.metadata.labels.app == "identity"
  not input.metadata.annotations["architect.gov.dev/mfa-enabled"]
  msg := "PCI-DSS 8.2.1: Identity service must enforce MFA"
}

# Requirement 10.2.1 - Audit logs are implemented
deny[msg] if {
  input.kind in ["Deployment", "StatefulSet"]
  has_payment_annotation(input)
  not has_audit_sidecar(input)
  msg := "PCI-DSS 10.2.1: Payment services must have audit logging enabled"
}

# Requirement 11.3.1 - Network segmentation
deny[msg] if {
  input.kind == "NetworkPolicy"
  has_payment_annotation(input)
  not input.spec.policyTypes
  msg := "PCI-DSS 11.3.1: Network policies for payment services must define policy types"
}

warn[msg] if {
  input.kind in ["Deployment", "StatefulSet"]
  has_payment_annotation(input)
  not has_network_policy(input)
  msg := "PCI-DSS 11.3.1: Payment service should have NetworkPolicy defined"
}

# Helper functions
has_payment_annotation(obj) if {
  obj.metadata.annotations["architect.gov.dev/pci-scope"] == "true"
}

has_payment_annotation(obj) if {
  obj.metadata.labels["pci-dss"] == "true"
}

has_audit_sidecar(obj) if {
  sidecar := obj.spec.template.spec.containers[_]
  sidecar.name == "audit-sidecar"
}

has_network_policy(obj) if {
  obj.metadata.annotations["architect.gov.dev/network-policy"] == "enabled"
}
