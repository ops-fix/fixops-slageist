package governance.naming

# Namespace Naming Governance Policy
# Enforces naming conventions for Kubernetes namespaces

import future.keywords.if
import future.keywords.in

# Deny namespaces with invalid naming patterns
deny[msg] {
    input.kind == "Namespace"
    not valid_namespace_name(input.metadata.name)
    msg := sprintf("Namespace name '%s' does not follow naming convention", [input.metadata.name])
}

# Valid namespace name must match pattern
valid_namespace_name(name) if {
    # Must start with lowercase letter
    startswith(name, lower_alpha)
    
    # Must contain only lowercase, numbers, and hyphens
    regex.match(`^[a-z][a-z0-9-]*[a-z0-9]$`, name)
    
    # Length constraints
    count(name) >= 3
    count(name) <= 63
}

# Helper to check if first char is lowercase letter
lower_alpha = "abcdefghijklmnopqrstuvwxyz"
startswith(name, chars) if {
    first_char := substring(name, 0, 1)
    contains(chars, first_char)
}

# Deny namespaces without required labels
deny[msg] {
    input.kind == "Namespace"
    not has_required_labels(input.metadata.labels)
    msg := "Namespace must have required labels: team, environment, owner"
}

has_required_labels(labels) if {
    labels["team"]
    labels["environment"]
    labels["owner"]
}

# Validate environment label values
deny[msg] {
    input.kind == "Namespace"
    env := input.metadata.labels["environment"]
    not env in {"development", "staging", "production", "test"}
    msg := sprintf("Invalid environment label '%s'. Must be one of: development, staging, production, test", [env])
}

# Enforce naming prefix based on environment
deny[msg] {
    input.kind == "Namespace"
    name := input.metadata.name
    env := input.metadata.labels["environment"]
    env == "production"
    not startswith(name, "prod-")
    msg := sprintf("Production namespace '%s' must start with 'prod-'", [name])
}

deny[msg] {
    input.kind == "Namespace"
    name := input.metadata.name
    env := input.metadata.labels["environment"]
    env == "staging"
    not startswith(name, "staging-")
    msg := sprintf("Staging namespace '%s' must start with 'staging-'", [name])
}

# Deny reserved namespace names
deny[msg] {
    input.kind == "Namespace"
    name := input.metadata.name
    is_reserved_name(name)
    msg := sprintf("Namespace name '%s' is reserved", [name])
}

is_reserved_name(name) if {
    name in {
        "default",
        "kube-system",
        "kube-public",
        "kube-node-lease"
    }
}

# Require resource quotas for production namespaces
warn[msg] {
    input.kind == "Namespace"
    env := input.metadata.labels["environment"]
    env == "production"
    not input.metadata.annotations["quota.enabled"]
    msg := "Production namespace should have resource quotas enabled"
}

# Audit: Log all namespace creations
audit[decision] {
    input.kind == "Namespace"
    decision := {
        "timestamp": time.now_ns(),
        "action": "namespace_creation",
        "namespace": input.metadata.name,
        "labels": input.metadata.labels,
        "result": "evaluated"
    }
}
