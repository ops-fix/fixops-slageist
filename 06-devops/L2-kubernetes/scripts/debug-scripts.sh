#!/bin/bash
# Troubleshooting toolkit helpers for Kubernetes operations.

set -euo pipefail

usage() {
  cat <<USAGE
Usage: $0 {pods|nodes|network|resources|events|all}

Subcommands:
  pods       Inspect pod status across namespaces
  nodes      Inspect node readiness and taints
  network    Launch ad-hoc network diagnostics
  resources  Review cluster resource utilization
  events     Tail recent cluster events
  all        Run the pod, node, resource, and event checks sequentially
USAGE
}

check_pod_status() {
  echo "=== Pod Status Check ==="
  kubectl get pods --all-namespaces -o wide
  kubectl get pods --all-namespaces --field-selector=status.phase!=Running || true
}

check_node_status() {
  echo "=== Node Status Check ==="
  kubectl get nodes -o wide
  kubectl describe nodes | grep -A 5 -B 5 "Conditions\|Capacity\|Allocatable" || true
}

check_network() {
  echo "=== Network Connectivity Check ==="
  kubectl run network-test --rm -i --restart=Never \
    --image=nicolaka/netshoot -- \
    /bin/bash -c "\
      nslookup kubernetes.default.svc.cluster.local && \
      ping -c 3 8.8.8.8 && \
      curl -I https://google.com\
    "
}

check_resources() {
  echo "=== Resource Usage Check ==="
  kubectl top nodes
  kubectl top pods --all-namespaces
  kubectl describe nodes | grep -A 5 "Allocated resources" || true
}

check_events() {
  echo "=== Recent Events ==="
  kubectl get events --all-namespaces --sort-by='.lastTimestamp' | tail -20
}

main() {
  if [[ $# -ne 1 ]]; then
    usage
    exit 1
  fi

  case "$1" in
    pods)
      check_pod_status
      ;;
    nodes)
      check_node_status
      ;;
    network)
      check_network
      ;;
    resources)
      check_resources
      ;;
    events)
      check_events
      ;;
    all)
      check_pod_status
      check_node_status
      check_resources
      check_events
      ;;
    -h|--help)
      usage
      ;;
    *)
      usage
      exit 1
      ;;
  esac
}

main "$@"
