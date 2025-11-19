package main

import rego.v1

# Naming pattern: (dev|staging|prod)-<name>-(deploy|svc|ing|cm|secret)-v<semver>
naming_pattern := "^(dev|staging|prod)-[a-z0-9-]+-(deploy|svc|ing|cm|secret)-v\\d+\\.\\d+\\.\\d+(-[A-Za-z0-9]+)?$"

# Deny rule for Deployments
deny contains msg if {
    input.kind == "Deployment"
    name := input.metadata.name
    not regex.match(naming_pattern, name)
    msg := sprintf("Deployment name '%s' does not match naming pattern '%s'", [name, naming_pattern])
}

# Deny rule for Services
deny contains msg if {
    input.kind == "Service"
    name := input.metadata.name
    not regex.match(naming_pattern, name)
    msg := sprintf("Service name '%s' does not match naming pattern '%s'", [name, naming_pattern])
}

# Deny rule for Ingresses
deny contains msg if {
    input.kind == "Ingress"
    name := input.metadata.name
    not regex.match(naming_pattern, name)
    msg := sprintf("Ingress name '%s' does not match naming pattern '%s'", [name, naming_pattern])
}

# Deny rule for ConfigMaps
deny contains msg if {
    input.kind == "ConfigMap"
    name := input.metadata.name
    not regex.match(naming_pattern, name)
    msg := sprintf("ConfigMap name '%s' does not match naming pattern '%s'", [name, naming_pattern])
}

# Deny rule for Secrets
deny contains msg if {
    input.kind == "Secret"
    name := input.metadata.name
    not regex.match(naming_pattern, name)
    msg := sprintf("Secret name '%s' does not match naming pattern '%s'", [name, naming_pattern])
}

# Warn for missing environment prefix
warn contains msg if {
    input.kind in ["Deployment", "Service", "Ingress", "ConfigMap", "Secret"]
    name := input.metadata.name
    not startswith(name, "dev-")
    not startswith(name, "staging-")
    not startswith(name, "prod-")
    msg := sprintf("%s '%s' does not have a valid environment prefix (dev-, staging-, prod-)", [input.kind, name])
}

# Warn for missing version suffix
warn contains msg if {
    input.kind in ["Deployment", "Service", "Ingress", "ConfigMap", "Secret"]
    name := input.metadata.name
    not regex.match("v\\d+\\.\\d+\\.\\d+", name)
    msg := sprintf("%s '%s' does not have a semantic version suffix (v1.0.0)", [input.kind, name])
}

# Success rule for compliant resources
violation contains msg if {
    input.kind in ["Deployment", "Service", "Ingress", "ConfigMap", "Secret"]
    name := input.metadata.name
    regex.match(naming_pattern, name)
    msg := sprintf("%s '%s' is compliant with naming convention", [input.kind, name])
}
