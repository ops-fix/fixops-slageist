package fixops.remediation

import future.keywords.contains
import future.keywords.if
import future.keywords.in

allow_scale_up if {
    input.metric_type == "latency"
    input.breach_type == "sla_breach"
    input.severity == "critical"
    input.duration_seconds >= 60
    input.current_value > input.threshold * 1.5
    input.roi > 1.0
    input.confidence > 0.85
}

allow_pod_restart if {
    input.error_type == "pod_restart_loop"
    input.restart_count >= 3
    input.duration_seconds >= 300
    input.confidence > 0.80
}

allow_error_recovery if {
    input.metric_type == "error_rate"
    input.current_value > input.threshold
    input.duration_seconds >= 120
    input.confidence > 0.75
    not contains_data_mutation(input.action)
}

deny_database_operations if {
    input.system == "database-prod"
    input.action == "delete"
}

deny_direct_config_changes if {
    input.action == "direct_config_modification"
    not input.source == "gitops"
}

deny_without_backup if {
    input.action == "destructive"
    not input.has_backup == true
}

must_escalate if {
    input.confidence < 0.70
}

must_escalate if {
    count(input.affected_systems) > 2
}

must_escalate if {
    input.previous_repair_attempts >= 2
}

must_escalate if {
    input.involves_sensitive_data == true
}

contains_data_mutation(action) if {
    action in ["delete", "drop", "truncate", "purge"]
}

contains_data_mutation(action) if {
    startswith(action, "destructive_")
}

decision := "auto_execute" if {
    allow_scale_up
    not deny_database_operations
    not deny_direct_config_changes
    not deny_without_backup
    not must_escalate
}

decision := "auto_execute" if {
    allow_pod_restart
    not must_escalate
}

decision := "escalate_to_human" if {
    must_escalate
}

decision := "monitor_only" if {
    not allow_scale_up
    not allow_pod_restart
    not deny_database_operations
    input.confidence >= 0.50
}

decision := "reject" if {
    deny_database_operations
}

decision := "reject" if {
    deny_direct_config_changes
}

decision := "reject" if {
    deny_without_backup
}