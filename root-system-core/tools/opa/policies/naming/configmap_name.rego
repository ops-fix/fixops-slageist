package naming.configmap

import data.common

# File purpose: Naming and required labels for ConfigMap resources.

default allow = false

required_labels := {
  "namespace.io/team",
  "namespace.io/environment",
  "namespace.io/lifecycle",
  "namespace.io/managed-by",
  "namespace.io/contract-ref",
}

allow {
  input.kind == "ConfigMap"
  name_ok
  labels_ok
}

name_ok {
  common.is_k8s_name(input.metadata.name)
  re_match("^(team|tenant|feature)-[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$", input.metadata.name)
  count(input.metadata.name) <= 63
}

labels_ok {
  count([k | k := required_labels[_]; not input.metadata.labels[k]]) == 0
}

violation[msg] {
  input.kind == "ConfigMap"
  not allow
  msg := sprintf("configmap '%s' violates naming/labels policy", [input.metadata.name])
}