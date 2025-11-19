#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
MODULE_ROOT=$(cd "${SCRIPT_DIR}/.." && pwd)
K6_DIR="${MODULE_ROOT}/k6"
REPORT_DIR="${MODULE_ROOT}/performance-reports"

BASE_URL=${BASE_URL:-"http://localhost:8080"}
TEST_DURATION=${TEST_DURATION:-"10m"}
VUS=${VUS:-100}

mkdir -p "${REPORT_DIR}"

TIMESTAMP=$(date +%Y%m%d-%H%M%S)

echo "Starting performance tests..."
echo "Base URL: ${BASE_URL}"
echo "Duration: ${TEST_DURATION}"
echo "Virtual Users: ${VUS}"

echo "Running load test..."
k6 run \
  --env BASE_URL="${BASE_URL}" \
  --duration="${TEST_DURATION}" \
  --vus="${VUS}" \
  --out json="${REPORT_DIR}/load-test-${TIMESTAMP}.json" \
  --out html="${REPORT_DIR}/load-test-${TIMESTAMP}.html" \
  "${K6_DIR}/load-test.js"

echo "Running stress test..."
k6 run \
  --env BASE_URL="${BASE_URL}" \
  --duration="5m" \
  --vus=300 \
  --out json="${REPORT_DIR}/stress-test-${TIMESTAMP}.json" \
  "${K6_DIR}/stress-test.js"

echo "Running spike test..."
k6 run \
  --env BASE_URL="${BASE_URL}" \
  --out json="${REPORT_DIR}/spike-test-${TIMESTAMP}.json" \
  "${K6_DIR}/spike-test.js"

echo "Generating performance report..."
node "${SCRIPT_DIR}/generate-performance-report.js" "${REPORT_DIR}"

echo "Performance tests completed!"
echo "Reports available in: ${REPORT_DIR}"
