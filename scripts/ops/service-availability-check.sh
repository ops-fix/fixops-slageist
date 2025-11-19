#!/bin/bash
# Service Availability Monitoring Script
# Checks and reports on service availability and response times
# Reference: operational-runbooks/01-daily-health-check.md

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
REPORT_FILE="/tmp/service-availability-$(date +%Y%m%d-%H%M%S).md"
LOG_DIR="/var/log/service-monitoring"
ALERT_THRESHOLD_MS=1000  # Alert if response time > 1000ms
ERROR_THRESHOLD=0.01     # Alert if error rate > 1%

mkdir -p "$LOG_DIR" 2>/dev/null || true

echo "🔍 Service Availability Monitoring - $(date)"
echo "================================================"
echo ""

# Initialize report
cat > "$REPORT_FILE" << 'EOF'
# Service Availability Report
**Date**: $(date '+%Y-%m-%d %H:%M:%S %Z')
**Type**: Service Availability Monitoring

---

## Services Monitored

EOF

TOTAL_SERVICES=0
AVAILABLE_SERVICES=0
DEGRADED_SERVICES=0
UNAVAILABLE_SERVICES=0

# Function to check service with response time
check_service_availability() {
    local service_name=$1
    local url=$2
    local expected_status=${3:-200}
    
    TOTAL_SERVICES=$((TOTAL_SERVICES + 1))
    
    if ! command -v curl &> /dev/null; then
        echo -e "${YELLOW}⚠️${NC} curl not available, skipping $service_name"
        return 1
    fi
    
    # Make request and measure time
    local start_time=$(date +%s%3N)
    local http_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$url" 2>/dev/null || echo "000")
    local end_time=$(date +%s%3N)
    local response_time=$((end_time - start_time))
    
    if [ "$http_code" = "$expected_status" ]; then
        if [ "$response_time" -lt "$ALERT_THRESHOLD_MS" ]; then
            echo -e "${GREEN}✅${NC} $service_name: Available (${response_time}ms)"
            echo "- ✅ **$service_name**: Available - Response: ${response_time}ms" >> "$REPORT_FILE"
            AVAILABLE_SERVICES=$((AVAILABLE_SERVICES + 1))
            return 0
        else
            echo -e "${YELLOW}⚠️${NC} $service_name: Slow response (${response_time}ms)"
            echo "- ⚠️ **$service_name**: Degraded - Slow response: ${response_time}ms" >> "$REPORT_FILE"
            DEGRADED_SERVICES=$((DEGRADED_SERVICES + 1))
            return 1
        fi
    else
        echo -e "${RED}❌${NC} $service_name: Unavailable (HTTP $http_code)"
        echo "- ❌ **$service_name**: Unavailable - HTTP $http_code" >> "$REPORT_FILE"
        UNAVAILABLE_SERVICES=$((UNAVAILABLE_SERVICES + 1))
        return 1
    fi
}

# Check all services
echo "Checking service endpoints..."
echo ""

check_service_availability "Identity Service" "http://localhost:3001/health"
check_service_availability "AI Agent" "http://localhost:3002/health"
check_service_availability "Policy Evaluator" "http://localhost:3003/health"
check_service_availability "Backend API" "http://localhost:3004/health"
check_service_availability "Frontend" "http://localhost:5173/"
check_service_availability "Prometheus" "http://localhost:9090/-/healthy"
check_service_availability "Grafana" "http://localhost:3001/api/health"
check_service_availability "FixOps SLAgeist" "http://localhost:3010/consciousness"

echo "" >> "$REPORT_FILE"

# Calculate availability percentage
if [ "$TOTAL_SERVICES" -gt 0 ]; then
    AVAILABILITY_PCT=$(awk "BEGIN {printf \"%.2f\", ($AVAILABLE_SERVICES / $TOTAL_SERVICES) * 100}")
else
    AVAILABILITY_PCT="0.00"
fi

# Generate summary
echo ""
echo "================================================"
echo "📊 Availability Summary"
echo "================================================"
echo "Total Services: $TOTAL_SERVICES"
echo -e "${GREEN}Available: $AVAILABLE_SERVICES${NC}"
echo -e "${YELLOW}Degraded: $DEGRADED_SERVICES${NC}"
echo -e "${RED}Unavailable: $UNAVAILABLE_SERVICES${NC}"
echo "Overall Availability: ${AVAILABILITY_PCT}%"
echo ""

# Add to report
cat >> "$REPORT_FILE" << EOF

## Summary

- **Total Services**: $TOTAL_SERVICES
- **Available**: $AVAILABLE_SERVICES
- **Degraded**: $DEGRADED_SERVICES
- **Unavailable**: $UNAVAILABLE_SERVICES
- **Overall Availability**: ${AVAILABILITY_PCT}%

## SLO Status

EOF

# Check against SLO (99.9% target)
if (( $(echo "$AVAILABILITY_PCT >= 99.9" | bc -l) )); then
    echo "✅ **SLO Met**: System availability is ${AVAILABILITY_PCT}% (target: 99.9%)" >> "$REPORT_FILE"
    echo -e "${GREEN}✅ SLO Met: ${AVAILABILITY_PCT}% (target: 99.9%)${NC}"
elif (( $(echo "$AVAILABILITY_PCT >= 99.0" | bc -l) )); then
    echo "⚠️ **SLO Warning**: System availability is ${AVAILABILITY_PCT}% (target: 99.9%)" >> "$REPORT_FILE"
    echo -e "${YELLOW}⚠️ SLO Warning: ${AVAILABILITY_PCT}% (target: 99.9%)${NC}"
else
    echo "❌ **SLO Breach**: System availability is ${AVAILABILITY_PCT}% (target: 99.9%)" >> "$REPORT_FILE"
    echo -e "${RED}❌ SLO Breach: ${AVAILABILITY_PCT}% (target: 99.9%)${NC}"
fi

cat >> "$REPORT_FILE" << EOF

---

**Report Generated**: $(date)
**Report Location**: $REPORT_FILE
EOF

echo ""
echo "Report saved to: $REPORT_FILE"
echo ""

# Save to log directory
cp "$REPORT_FILE" "$LOG_DIR/availability-$(date +%Y%m%d-%H%M%S).md" 2>/dev/null || true

# Determine exit code
if [ "$UNAVAILABLE_SERVICES" -gt 0 ]; then
    echo -e "${RED}⚠️ Monitoring completed with unavailable services${NC}"
    exit 1
elif [ "$DEGRADED_SERVICES" -gt 0 ]; then
    echo -e "${YELLOW}⚠️ Monitoring completed with degraded services${NC}"
    exit 0
else
    echo -e "${GREEN}✅ All services available${NC}"
    exit 0
fi
