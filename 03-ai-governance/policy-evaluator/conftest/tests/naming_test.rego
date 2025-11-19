package governance.naming

import future.keywords.if

# Test valid namespace names
test_valid_namespace_name if {
    valid_namespace_name("prod-myapp-123")
    valid_namespace_name("staging-service")
    valid_namespace_name("dev-test")
}

# Test invalid namespace names
test_invalid_namespace_name if {
    not valid_namespace_name("UPPERCASE")
    not valid_namespace_name("has_underscore")
    not valid_namespace_name("123start")  # starts with number
    not valid_namespace_name("ab")  # too short
    not valid_namespace_name("-startswithhyphen")
}

# Test namespace with valid labels
test_namespace_with_required_labels if {
    namespace := {
        "kind": "Namespace",
        "metadata": {
            "name": "prod-myapp",
            "labels": {
                "team": "platform",
                "environment": "production",
                "owner": "platform-team"
            }
        }
    }
    
    count(deny) == 0 with input as namespace
}

# Test namespace without required labels
test_namespace_missing_labels if {
    namespace := {
        "kind": "Namespace",
        "metadata": {
            "name": "prod-myapp",
            "labels": {
                "team": "platform"
            }
        }
    }
    
    count(deny) > 0 with input as namespace
}

# Test production namespace without prod- prefix
test_prod_namespace_naming if {
    namespace := {
        "kind": "Namespace",
        "metadata": {
            "name": "myapp",
            "labels": {
                "team": "platform",
                "environment": "production",
                "owner": "platform-team"
            }
        }
    }
    
    count(deny) > 0 with input as namespace
}

# Test valid production namespace
test_valid_prod_namespace if {
    namespace := {
        "kind": "Namespace",
        "metadata": {
            "name": "prod-myapp",
            "labels": {
                "team": "platform",
                "environment": "production",
                "owner": "platform-team"
            }
        }
    }
    
    count(deny) == 0 with input as namespace
}

# Test reserved namespace name
test_reserved_namespace if {
    namespace := {
        "kind": "Namespace",
        "metadata": {
            "name": "kube-system",
            "labels": {
                "team": "platform",
                "environment": "production",
                "owner": "platform-team"
            }
        }
    }
    
    count(deny) > 0 with input as namespace
}

# Test invalid environment label
test_invalid_environment if {
    namespace := {
        "kind": "Namespace",
        "metadata": {
            "name": "myapp",
            "labels": {
                "team": "platform",
                "environment": "invalid-env",
                "owner": "platform-team"
            }
        }
    }
    
    count(deny) > 0 with input as namespace
}
