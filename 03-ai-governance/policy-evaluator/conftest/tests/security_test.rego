package governance.security

import future.keywords.if

# Test: Deny containers running as root
test_deny_root_container if {
    pod := {
        "kind": "Pod",
        "metadata": {"name": "test-pod"},
        "spec": {
            "containers": [{
                "name": "app",
                "image": "nginx:1.21",
                "securityContext": {
                    "runAsNonRoot": false
                }
            }]
        }
    }
    
    count(deny) > 0 with input as pod
}

# Test: Allow non-root containers
test_allow_non_root_container if {
    pod := {
        "kind": "Pod",
        "metadata": {"name": "test-pod"},
        "spec": {
            "containers": [{
                "name": "app",
                "image": "nginx:1.21",
                "securityContext": {
                    "runAsNonRoot": true,
                    "readOnlyRootFilesystem": true,
                    "capabilities": {
                        "drop": ["ALL"]
                    }
                }
            }]
        }
    }
    
    count(deny) == 0 with input as pod
}

# Test: Deny privileged containers
test_deny_privileged_container if {
    deployment := {
        "kind": "Deployment",
        "metadata": {"name": "test-deploy"},
        "spec": {
            "template": {
                "spec": {
                    "containers": [{
                        "name": "app",
                        "image": "nginx:1.21",
                        "securityContext": {
                            "privileged": true,
                            "runAsNonRoot": true
                        }
                    }]
                }
            }
        }
    }
    
    count(deny) > 0 with input as deployment
}

# Test: Deny containers without read-only root filesystem
test_deny_writable_rootfs if {
    pod := {
        "kind": "Pod",
        "metadata": {"name": "test-pod"},
        "spec": {
            "containers": [{
                "name": "app",
                "image": "nginx:1.21",
                "securityContext": {
                    "runAsNonRoot": true
                }
            }]
        }
    }
    
    count(deny) > 0 with input as pod
}

# Test: Deny disallowed capabilities
test_deny_disallowed_capabilities if {
    pod := {
        "kind": "Pod",
        "metadata": {"name": "test-pod"},
        "spec": {
            "containers": [{
                "name": "app",
                "image": "nginx:1.21",
                "securityContext": {
                    "runAsNonRoot": true,
                    "readOnlyRootFilesystem": true,
                    "capabilities": {
                        "add": ["SYS_ADMIN"],
                        "drop": ["ALL"]
                    }
                }
            }]
        }
    }
    
    count(deny) > 0 with input as pod
}

# Test: Warn when ALL capabilities not dropped
test_warn_capabilities_not_dropped if {
    pod := {
        "kind": "Pod",
        "metadata": {"name": "test-pod"},
        "spec": {
            "containers": [{
                "name": "app",
                "image": "nginx:1.21",
                "securityContext": {
                    "runAsNonRoot": true,
                    "readOnlyRootFilesystem": true,
                    "capabilities": {
                        "drop": ["NET_RAW"]
                    }
                }
            }]
        }
    }
    
    count(warn) > 0 with input as pod
}

# Test: Deny host network usage
test_deny_host_network if {
    pod := {
        "kind": "Pod",
        "metadata": {
            "name": "test-pod",
            "namespace": "default"
        },
        "spec": {
            "hostNetwork": true,
            "containers": [{
                "name": "app",
                "image": "nginx:1.21"
            }]
        }
    }
    
    count(deny) > 0 with input as pod
}

# Test: Deny latest tag in production
test_deny_latest_tag_production if {
    deployment := {
        "kind": "Deployment",
        "metadata": {
            "name": "test-deploy",
            "namespace": "prod-myapp"
        },
        "spec": {
            "template": {
                "spec": {
                    "containers": [{
                        "name": "app",
                        "image": "nginx:latest",
                        "securityContext": {
                            "runAsNonRoot": true,
                            "readOnlyRootFilesystem": true
                        }
                    }]
                }
            }
        }
    }
    
    count(deny) > 0 with input as deployment
}

# Test: Require security labels
test_require_security_labels if {
    deployment := {
        "kind": "Deployment",
        "metadata": {
            "name": "test-deploy",
            "labels": {
                "app": "myapp"
            }
        },
        "spec": {
            "template": {
                "spec": {
                    "containers": [{
                        "name": "app",
                        "image": "nginx:1.21"
                    }]
                }
            }
        }
    }
    
    count(deny) > 0 with input as deployment
}

# Test: Valid security labels
test_valid_security_labels if {
    deployment := {
        "kind": "Deployment",
        "metadata": {
            "name": "test-deploy",
            "labels": {
                "app": "myapp",
                "security-tier": "high",
                "data-classification": "confidential"
            }
        },
        "spec": {
            "template": {
                "spec": {
                    "containers": [{
                        "name": "app",
                        "image": "nginx:1.21",
                        "securityContext": {
                            "runAsNonRoot": true,
                            "readOnlyRootFilesystem": true,
                            "capabilities": {
                                "drop": ["ALL"]
                            }
                        },
                        "imagePullPolicy": "Always",
                        "resources": {
                            "limits": {
                                "cpu": "100m",
                                "memory": "128Mi"
                            }
                        }
                    }]
                }
            }
        }
    }
    
    # Should have minimal denies (none for security labels)
    result := deny with input as deployment
    not contains_security_label_error(result)
}

contains_security_label_error(denies) {
    deny := denies[_]
    contains(deny, "security labels")
}

# Test: Invalid security tier
test_invalid_security_tier if {
    deployment := {
        "kind": "Deployment",
        "metadata": {
            "name": "test-deploy",
            "labels": {
                "security-tier": "invalid",
                "data-classification": "public"
            }
        },
        "spec": {
            "template": {
                "spec": {
                    "containers": [{
                        "name": "app",
                        "image": "nginx:1.21"
                    }]
                }
            }
        }
    }
    
    count(deny) > 0 with input as deployment
}

# Test: Require resource limits for critical workloads
test_require_limits_critical if {
    deployment := {
        "kind": "Deployment",
        "metadata": {
            "name": "test-deploy",
            "labels": {
                "security-tier": "critical",
                "data-classification": "restricted"
            }
        },
        "spec": {
            "template": {
                "spec": {
                    "containers": [{
                        "name": "app",
                        "image": "nginx:1.21",
                        "securityContext": {
                            "runAsNonRoot": true,
                            "readOnlyRootFilesystem": true
                        }
                    }]
                }
            }
        }
    }
    
    count(deny) > 0 with input as deployment
}

# Test: Require Pod Security Standards labels for production namespaces
test_require_pod_security_standards if {
    namespace := {
        "kind": "Namespace",
        "metadata": {
            "name": "prod-myapp",
            "labels": {
                "environment": "production",
                "team": "platform"
            }
        }
    }
    
    count(deny) > 0 with input as namespace
}

# Test: Valid Pod Security Standards
test_valid_pod_security_standards if {
    namespace := {
        "kind": "Namespace",
        "metadata": {
            "name": "prod-myapp",
            "labels": {
                "environment": "production",
                "team": "platform",
                "pod-security.kubernetes.io/enforce": "restricted",
                "pod-security.kubernetes.io/audit": "restricted"
            }
        }
    }
    
    count(deny) == 0 with input as namespace
}
