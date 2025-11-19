package main

import rego.v1

# Test compliant deployment name
test_compliant_deployment if {
    input := {"kind": "Deployment", "metadata": {"name": "dev-myapp-deploy-v1.0.0"}}
    count(deny) == 0
}

# Test non-compliant deployment name (missing environment)
test_missing_environment if {
    input := {"kind": "Deployment", "metadata": {"name": "myapp-deploy-v1.0.0"}}
    count(deny) > 0
}

# Test non-compliant deployment name (missing type suffix)
test_missing_type_suffix if {
    input := {"kind": "Deployment", "metadata": {"name": "dev-myapp-v1.0.0"}}
    count(deny) > 0
}

# Test non-compliant deployment name (missing version)
test_missing_version if {
    input := {"kind": "Deployment", "metadata": {"name": "dev-myapp-deploy"}}
    count(deny) > 0
}

# Test compliant service name
test_compliant_service if {
    input := {"kind": "Service", "metadata": {"name": "prod-api-gateway-svc-v2.1.3"}}
    count(deny) == 0
}

# Test compliant ingress with prerelease
test_compliant_ingress_prerelease if {
    input := {"kind": "Ingress", "metadata": {"name": "staging-frontend-ing-v1.0.0-beta1"}}
    count(deny) == 0
}

# Test compliant configmap
test_compliant_configmap if {
    input := {"kind": "ConfigMap", "metadata": {"name": "dev-app-config-cm-v1.0.0"}}
    count(deny) == 0
}

# Test compliant secret
test_compliant_secret if {
    input := {"kind": "Secret", "metadata": {"name": "prod-db-credentials-secret-v1.2.0"}}
    count(deny) == 0
}

# Test warning for missing environment prefix
test_warn_missing_env_prefix if {
    input := {"kind": "Deployment", "metadata": {"name": "myapp-deploy-v1.0.0"}}
    count(warn) > 0
}

# Test warning for missing version
test_warn_missing_version if {
    input := {"kind": "Service", "metadata": {"name": "dev-api-svc"}}
    count(warn) > 0
}

# Test invalid characters in name
test_invalid_characters if {
    input := {"kind": "Deployment", "metadata": {"name": "dev-My_App-deploy-v1.0.0"}}
    count(deny) > 0
}

# Test uppercase letters (should fail)
test_uppercase_letters if {
    input := {"kind": "Service", "metadata": {"name": "dev-MyService-svc-v1.0.0"}}
    count(deny) > 0
}

# Test complex compliant name with hyphens
test_complex_compliant_name if {
    input := {"kind": "Deployment", "metadata": {"name": "prod-user-auth-service-deploy-v3.2.1"}}
    count(deny) == 0
}
