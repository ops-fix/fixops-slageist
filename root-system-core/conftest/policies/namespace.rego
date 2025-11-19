package namespace

# Namespace naming convention policy
# Enforces platform-neutral naming standards

# METADATA
# title: Namespace Naming Convention
# description: Validates namespace names follow team-domain-env pattern
# custom:
#   governance_tier: foundation
#   enforcement_level: strict

import future.keywords.contains
import future.keywords.if
import future.keywords.in

# Allowed namespace name pattern
namespace_pattern := "^(team|tenant|feature)-[a-z0-9-]+$"

# Required labels for all namespaces
required_labels := [
    "namespace.io/lifecycle",
    "namespace.io/name"
]

# Allowed lifecycle values
allowed_lifecycle_values := {"active", "deprecated", "retired"}

# Deny if namespace name doesn't match pattern
deny[msg] if {
    input.kind == "Namespace"
    namespace_name := input.metadata.name
    not regex.match(namespace_pattern, namespace_name)
    msg := sprintf("Namespace name '%s' does not match required pattern '%s'. Use format: team|tenant|feature-<name>", [namespace_name, namespace_pattern])
}

# Deny if required labels are missing
deny[msg] if {
    input.kind == "Namespace"
    required_label := required_labels[_]
    not input.metadata.labels[required_label]
    msg := sprintf("Namespace is missing required label: '%s'", [required_label])
}

# Deny if lifecycle label has invalid value
deny[msg] if {
    input.kind == "Namespace"
    lifecycle := input.metadata.labels["namespace.io/lifecycle"]
    not lifecycle in allowed_lifecycle_values
    msg := sprintf("Namespace lifecycle label '%s' is not in allowed values: %v", [lifecycle, allowed_lifecycle_values])
}

# Warn if namespace name is not in lowercase
warn[msg] if {
    input.kind == "Namespace"
    namespace_name := input.metadata.name
    lower_name := lower(namespace_name)
    namespace_name != lower_name
    msg := sprintf("Namespace name '%s' should be lowercase", [namespace_name])
}

# Warn if namespace doesn't have description annotation
warn[msg] if {
    input.kind == "Namespace"
    not input.metadata.annotations["namespace.io/description"]
    msg := "Namespace should have 'namespace.io/description' annotation"
}

# Warn if namespace doesn't have owner annotation
warn[msg] if {
    input.kind == "Namespace"
    not input.metadata.annotations["namespace.io/owner"]
    msg := "Namespace should have 'namespace.io/owner' annotation"
}

# Validate that namespace.io/name label matches metadata.name
deny[msg] if {
    input.kind == "Namespace"
    namespace_name := input.metadata.name
    label_name := input.metadata.labels["namespace.io/name"]
    label_name != namespace_name
    msg := sprintf("Label 'namespace.io/name' (%s) must match metadata.name (%s)", [label_name, namespace_name])
}

# Check for deprecated namespaces
warn[msg] if {
    input.kind == "Namespace"
    lifecycle := input.metadata.labels["namespace.io/lifecycle"]
    lifecycle == "deprecated"
    msg := sprintf("Namespace '%s' is marked as deprecated", [input.metadata.name])
}

# Check for retired namespaces
deny[msg] if {
    input.kind == "Namespace"
    lifecycle := input.metadata.labels["namespace.io/lifecycle"]
    lifecycle == "retired"
    not input.metadata.annotations["namespace.io/retirement-date"]
    msg := "Retired namespace must have 'namespace.io/retirement-date' annotation"
}
