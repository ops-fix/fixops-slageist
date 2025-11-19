#!/bin/bash
# Chaos Engineering Experiments
# Tests system resilience through controlled failure injection

set -e

echo "💥 Starting Chaos Engineering Suite"
echo "===================================="

# Configuration
TEST_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$TEST_DIR/../.." && pwd)"
EXPERIMENT_RESULTS="$TEST_DIR/experiment-results"

mkdir -p "$EXPERIMENT_RESULTS"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo ""
echo "📋 Chaos Test Configuration"
echo "---------------------------"
echo "Repo Root: $REPO_ROOT"
echo "Results Dir: $EXPERIMENT_RESULTS"
echo ""
echo -e "${YELLOW}⚠️  WARNING: These tests introduce failures!${NC}"
echo -e "${YELLOW}   Only run in test environments!${NC}"
echo ""

# Check if running in safe environment
if [ -z "$CHAOS_EXPERIMENTS_ENABLED" ]; then
    echo -e "${RED}❌ Chaos experiments not enabled!${NC}"
    echo "   Set CHAOS_EXPERIMENTS_ENABLED=true to proceed"
    echo "   Example: CHAOS_EXPERIMENTS_ENABLED=true ./run-chaos-tests.sh"
    exit 1
fi

echo -e "${GREEN}✅ Chaos experiments enabled${NC}"
echo ""

# Experiment 1: Network Latency Injection
echo "1️⃣  Experiment: Network Latency Injection"
echo "-------------------------------------------"
echo "  Objective: Test system behavior under network latency"
echo "  Method: Add artificial latency to network calls"
echo ""

cat > "$EXPERIMENT_RESULTS/exp1-network-latency.yaml" << 'EOF'
apiVersion: chaos-mesh.org/v1alpha1
kind: NetworkChaos
metadata:
  name: network-latency-test
  namespace: chaos-testing
spec:
  action: delay
  mode: all
  selector:
    namespaces:
      - governance-system
  delay:
    latency: "200ms"
    correlation: "100"
    jitter: "50ms"
  duration: "30s"
EOF

echo "  Experiment config: $EXPERIMENT_RESULTS/exp1-network-latency.yaml"
echo "  Expected outcome: System should handle 200ms latency gracefully"
echo "  Metrics to monitor: request timeout rate, retry attempts, user experience"
echo ""

# Experiment 2: Pod Failure
echo "2️⃣  Experiment: Pod Failure Injection"
echo "---------------------------------------"
echo "  Objective: Test resilience to pod crashes"
echo "  Method: Randomly kill pods"
echo ""

cat > "$EXPERIMENT_RESULTS/exp2-pod-failure.yaml" << 'EOF'
apiVersion: chaos-mesh.org/v1alpha1
kind: PodChaos
metadata:
  name: pod-failure-test
  namespace: chaos-testing
spec:
  action: pod-kill
  mode: one
  selector:
    namespaces:
      - governance-system
    labelSelectors:
      app: policy-evaluator
  scheduler:
    cron: "@every 2m"
  duration: "10m"
EOF

echo "  Experiment config: $EXPERIMENT_RESULTS/exp2-pod-failure.yaml"
echo "  Expected outcome: System should recover automatically"
echo "  Metrics to monitor: pod restart count, service availability, recovery time"
echo ""

# Experiment 3: Resource Stress
echo "3️⃣  Experiment: Resource Stress (CPU/Memory)"
echo "----------------------------------------------"
echo "  Objective: Test behavior under resource constraints"
echo "  Method: Stress CPU and memory"
echo ""

cat > "$EXPERIMENT_RESULTS/exp3-resource-stress.yaml" << 'EOF'
apiVersion: chaos-mesh.org/v1alpha1
kind: StressChaos
metadata:
  name: resource-stress-test
  namespace: chaos-testing
spec:
  mode: one
  selector:
    namespaces:
      - governance-system
  stressors:
    cpu:
      workers: 2
      load: 80
    memory:
      workers: 1
      size: "256MB"
  duration: "5m"
EOF

echo "  Experiment config: $EXPERIMENT_RESULTS/exp3-resource-stress.yaml"
echo "  Expected outcome: System should throttle gracefully, no OOM kills"
echo "  Metrics to monitor: CPU/memory usage, throttling rate, response times"
echo ""

# Experiment 4: Disk Pressure
echo "4️⃣  Experiment: Disk I/O Stress"
echo "--------------------------------"
echo "  Objective: Test behavior when disk is full/slow"
echo "  Method: Fill disk or slow I/O"
echo ""

cat > "$EXPERIMENT_RESULTS/exp4-disk-stress.yaml" << 'EOF'
apiVersion: chaos-mesh.org/v1alpha1
kind: IOChaos
metadata:
  name: disk-io-stress-test
  namespace: chaos-testing
spec:
  action: latency
  mode: one
  selector:
    namespaces:
      - governance-system
  volumePath: /var/lib/data
  path: /var/lib/data/**/*
  delay: "500ms"
  percent: 50
  duration: "3m"
EOF

echo "  Experiment config: $EXPERIMENT_RESULTS/exp4-disk-stress.yaml"
echo "  Expected outcome: System should handle slow disk I/O"
echo "  Metrics to monitor: disk I/O wait time, database query latency"
echo ""

# Experiment 5: DNS Failure
echo "5️⃣  Experiment: DNS Resolution Failure"
echo "----------------------------------------"
echo "  Objective: Test resilience to DNS failures"
echo "  Method: Inject DNS errors"
echo ""

cat > "$EXPERIMENT_RESULTS/exp5-dns-failure.yaml" << 'EOF'
apiVersion: chaos-mesh.org/v1alpha1
kind: NetworkChaos
metadata:
  name: dns-failure-test
  namespace: chaos-testing
spec:
  action: partition
  mode: all
  selector:
    namespaces:
      - governance-system
  direction: to
  target:
    mode: all
    selector:
      namespaces:
        - kube-system
      labelSelectors:
        k8s-app: kube-dns
  duration: "2m"
EOF

echo "  Experiment config: $EXPERIMENT_RESULTS/exp5-dns-failure.yaml"
echo "  Expected outcome: System should use cached DNS or fallback"
echo "  Metrics to monitor: DNS resolution errors, connection failures"
echo ""

# Experiment 6: Clock Skew
echo "6️⃣  Experiment: Time/Clock Skew"
echo "--------------------------------"
echo "  Objective: Test handling of clock drift"
echo "  Method: Adjust system clock"
echo ""

cat > "$EXPERIMENT_RESULTS/exp6-time-chaos.yaml" << 'EOF'
apiVersion: chaos-mesh.org/v1alpha1
kind: TimeChaos
metadata:
  name: time-chaos-test
  namespace: chaos-testing
spec:
  mode: one
  selector:
    namespaces:
      - governance-system
  timeOffset: "-5m"
  duration: "3m"
EOF

echo "  Experiment config: $EXPERIMENT_RESULTS/exp6-time-chaos.yaml"
echo "  Expected outcome: System should handle timestamp discrepancies"
echo "  Metrics to monitor: token expiration errors, cache staleness"
echo ""

# Experiment 7: Cascading Failure
echo "7️⃣  Experiment: Cascading Failure Simulation"
echo "----------------------------------------------"
echo "  Objective: Test circuit breaker and bulkhead patterns"
echo "  Method: Trigger multiple simultaneous failures"
echo ""

cat > "$EXPERIMENT_RESULTS/exp7-cascading-failure.sh" << 'EOF'
#!/bin/bash
# Simulate cascading failure by triggering multiple chaos experiments

echo "Starting cascading failure simulation..."

# Apply multiple chaos experiments simultaneously
kubectl apply -f exp2-pod-failure.yaml
kubectl apply -f exp3-resource-stress.yaml
kubectl apply -f exp1-network-latency.yaml

echo "Waiting 5 minutes for observation..."
sleep 300

echo "Cleaning up chaos experiments..."
kubectl delete -f exp2-pod-failure.yaml
kubectl delete -f exp3-resource-stress.yaml
kubectl delete -f exp1-network-latency.yaml

echo "Cascading failure simulation complete"
EOF

chmod +x "$EXPERIMENT_RESULTS/exp7-cascading-failure.sh"

echo "  Experiment script: $EXPERIMENT_RESULTS/exp7-cascading-failure.sh"
echo "  Expected outcome: Circuit breakers trip, system degrades gracefully"
echo "  Metrics to monitor: error rates, circuit breaker status, fallback usage"
echo ""

# Experiment 8: Database Failure
echo "8️⃣  Experiment: Database Partition/Failure"
echo "--------------------------------------------"
echo "  Objective: Test resilience to database outages"
echo "  Method: Partition database pod"
echo ""

cat > "$EXPERIMENT_RESULTS/exp8-db-partition.yaml" << 'EOF'
apiVersion: chaos-mesh.org/v1alpha1
kind: NetworkChaos
metadata:
  name: db-partition-test
  namespace: chaos-testing
spec:
  action: partition
  mode: all
  selector:
    namespaces:
      - governance-system
    labelSelectors:
      app: postgresql
  direction: both
  duration: "3m"
EOF

echo "  Experiment config: $EXPERIMENT_RESULTS/exp8-db-partition.yaml"
echo "  Expected outcome: System should use cache or queue requests"
echo "  Metrics to monitor: database connection errors, cache hit rate, queue depth"
echo ""

# Create Experiment Summary
cat > "$EXPERIMENT_RESULTS/README.md" << 'EOF'
# Chaos Engineering Experiments

## Overview
This directory contains chaos engineering experiments to test system resilience.

## Prerequisites
- Chaos Mesh installed: `kubectl apply -f https://mirrors.chaos-mesh.org/latest/crd.yaml`
- Monitoring stack (Prometheus/Grafana)
- Alert manager configured

## Running Experiments

### Option 1: Manual Execution
```bash
# Enable chaos experiments
export CHAOS_EXPERIMENTS_ENABLED=true

# Run chaos suite
./run-chaos-tests.sh
```

### Option 2: Apply Individual Experiments
```bash
# Apply specific experiment
kubectl apply -f experiment-results/exp1-network-latency.yaml

# Monitor with
kubectl get networkchaos -n chaos-testing

# Clean up
kubectl delete -f experiment-results/exp1-network-latency.yaml
```

## Experiment Catalog

1. **Network Latency** - Tests 200ms latency injection
2. **Pod Failure** - Random pod kills every 2 minutes
3. **Resource Stress** - CPU/memory stress testing
4. **Disk I/O Stress** - Disk latency injection
5. **DNS Failure** - DNS resolution failures
6. **Time Chaos** - Clock skew simulation
7. **Cascading Failure** - Multiple simultaneous failures
8. **Database Partition** - Database network partition

## Success Criteria

### Availability
- Service availability > 99.9% during experiments
- Recovery time < 30 seconds

### Performance
- P95 latency increase < 2x baseline
- Error rate < 1%

### Resilience Patterns
- Circuit breakers trip correctly
- Retries with exponential backoff
- Graceful degradation to cached/fallback data
- Request queuing when backend unavailable

## Monitoring

Key metrics to watch:
- Service availability (uptime)
- Error rates (4xx/5xx)
- Latency (P50, P95, P99)
- Resource utilization (CPU, memory, disk)
- Circuit breaker status
- Pod restart count

## Safety

### Pre-flight Checks
- [ ] Running in test environment
- [ ] Monitoring systems operational
- [ ] Rollback plan documented
- [ ] Team notified of chaos tests

### Emergency Stop
```bash
# Stop all chaos experiments
kubectl delete networkchaos --all -n chaos-testing
kubectl delete podchaos --all -n chaos-testing
kubectl delete stresschaos --all -n chaos-testing
kubectl delete iochaos --all -n chaos-testing
```

## Results Analysis

After each experiment:
1. Review metrics in Grafana
2. Check alert firing history
3. Analyze logs for errors
4. Document findings
5. Create improvement tickets

## References
- [Chaos Mesh Documentation](https://chaos-mesh.org/docs/)
- [Principles of Chaos Engineering](https://principlesofchaos.org/)
- [AWS Chaos Engineering](https://aws.amazon.com/blogs/architecture/chaos-engineering/)
EOF

# Summary
echo "📊 Chaos Experiment Summary"
echo "============================"
echo -e "${GREEN}Chaos experiments prepared!${NC}"
echo ""
echo "Experiment configs created in: $EXPERIMENT_RESULTS"
echo ""
echo "Next steps:"
echo "  1. Review experiment configurations"
echo "  2. Ensure Chaos Mesh is installed"
echo "  3. Verify monitoring is operational"
echo "  4. Apply experiments in test environment"
echo "  5. Analyze results and improve resilience"
echo ""
echo "Quick start:"
echo "  cd $EXPERIMENT_RESULTS"
echo "  kubectl apply -f exp1-network-latency.yaml"
echo ""
echo "Installation:"
echo "  # Install Chaos Mesh"
echo "  curl -sSL https://mirrors.chaos-mesh.org/latest/install.sh | bash"
echo ""

exit 0
