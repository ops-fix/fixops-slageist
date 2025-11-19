package namespace.naming

# Tests for namespace naming policy
# Run with: conftest test -p path/to/namespace_naming.rego tests/

test_valid_namespace_name {
    allow with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "ai-governance-platform",
            "labels": {
                "app.kubernetes.io/name": "governance",
                "app.kubernetes.io/instance": "main",
                "app.kubernetes.io/managed-by": "kustomize"
            },
            "annotations": {
                "governance.ai/owner": "platform-team",
                "governance.ai/resource-quota": "enabled",
                "governance.ai/network-policy": "enabled"
            }
        }
    }
}

test_reject_uppercase_letters {
    not allow with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "AI-Governance",
            "labels": {
                "app.kubernetes.io/name": "governance",
                "app.kubernetes.io/instance": "main",
                "app.kubernetes.io/managed-by": "kustomize"
            },
            "annotations": {
                "governance.ai/owner": "platform-team"
            }
        }
    }
}

test_reject_starts_with_hyphen {
    not allow with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "-ai-governance",
            "labels": {
                "app.kubernetes.io/name": "governance",
                "app.kubernetes.io/instance": "main",
                "app.kubernetes.io/managed-by": "kustomize"
            },
            "annotations": {
                "governance.ai/owner": "platform-team"
            }
        }
    }
}

test_reject_ends_with_hyphen {
    not allow with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "ai-governance-",
            "labels": {
                "app.kubernetes.io/name": "governance",
                "app.kubernetes.io/instance": "main",
                "app.kubernetes.io/managed-by": "kustomize"
            },
            "annotations": {
                "governance.ai/owner": "platform-team"
            }
        }
    }
}

test_reject_reserved_namespace {
    not allow with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "kube-system",
            "labels": {
                "app.kubernetes.io/name": "governance",
                "app.kubernetes.io/instance": "main",
                "app.kubernetes.io/managed-by": "kustomize"
            },
            "annotations": {
                "governance.ai/owner": "platform-team"
            }
        }
    }
}

test_reject_too_short_name {
    not allow with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "ai",
            "labels": {
                "app.kubernetes.io/name": "governance",
                "app.kubernetes.io/instance": "main",
                "app.kubernetes.io/managed-by": "kustomize"
            },
            "annotations": {
                "governance.ai/owner": "platform-team"
            }
        }
    }
}

test_reject_missing_required_label {
    not allow with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "ai-governance",
            "labels": {
                "app.kubernetes.io/name": "governance"
            },
            "annotations": {
                "governance.ai/owner": "platform-team"
            }
        }
    }
}

test_reject_missing_owner_annotation {
    not allow with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "ai-governance",
            "labels": {
                "app.kubernetes.io/name": "governance",
                "app.kubernetes.io/instance": "main",
                "app.kubernetes.io/managed-by": "kustomize"
            },
            "annotations": {}
        }
    }
}

test_violation_message_for_uppercase {
    violation["Namespace name must not contain uppercase letters"] with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "AI-Governance",
            "labels": {
                "app.kubernetes.io/name": "governance",
                "app.kubernetes.io/instance": "main",
                "app.kubernetes.io/managed-by": "kustomize"
            },
            "annotations": {
                "governance.ai/owner": "platform-team"
            }
        }
    }
}

test_violation_message_for_reserved {
    count([msg | msg := violation[_]; startswith(msg, "Namespace name")]) > 0 with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "default",
            "labels": {
                "app.kubernetes.io/name": "governance",
                "app.kubernetes.io/instance": "main",
                "app.kubernetes.io/managed-by": "kustomize"
            },
            "annotations": {
                "governance.ai/owner": "platform-team"
            }
        }
    }
}

test_multiple_pattern_match {
    allow with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "platform-monitoring",
            "labels": {
                "app.kubernetes.io/name": "monitoring",
                "app.kubernetes.io/instance": "main",
                "app.kubernetes.io/managed-by": "kustomize"
            },
            "annotations": {
                "governance.ai/owner": "platform-team",
                "governance.ai/resource-quota": "enabled",
                "governance.ai/network-policy": "enabled"
            }
        }
    }
}

test_app_prefix_pattern {
    allow with input as {
        "kind": "Namespace",
        "metadata": {
            "name": "app-frontend",
            "labels": {
                "app.kubernetes.io/name": "frontend",
                "app.kubernetes.io/instance": "main",
                "app.kubernetes.io/managed-by": "kustomize"
            },
            "annotations": {
                "governance.ai/owner": "frontend-team",
                "governance.ai/resource-quota": "enabled",
                "governance.ai/network-policy": "enabled"
            }
        }
    }
}
