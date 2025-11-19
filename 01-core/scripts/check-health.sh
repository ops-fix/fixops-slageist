#!/bin/bash
# Health check script for all 01-core modules including new additions
# Tests all core life system components

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${PURPLE}🏥 01-core Life System Health Check${NC}"
echo -e "${CYAN}=====================================${NC}\n"

# Function to check service health
check_service() {
    local name=$1
    local port=$2
    local endpoint=${3:-/health}
    
    printf "%-30s " "$name"
    
    if curl -s "http://localhost:${port}${endpoint}" >/dev/null 2>&1; then
        local status=$(curl -s "http://localhost:${port}${endpoint}" | jq -r '.status // "unknown"' 2>/dev/null || echo "running")
        if [ "$status" = "healthy" ] || [ "$status" = "running" ]; then
            echo -e "${GREEN}✅ Healthy${NC} (port $port)"
        else
            echo -e "${YELLOW}⚠️  $status${NC} (port $port)"
        fi
        return 0
    else
        echo -e "${RED}❌ Not responding${NC} (port $port)"
        return 1
    fi
}

# Track overall health
total=0
healthy=0

# Core Infrastructure
echo -e "${BLUE}🏛️  Core Infrastructure:${NC}"
((total++)) && check_service "Identity" 3001 && ((healthy++)) || true
((total++)) && check_service "Redis/Eventing" 6379 && ((healthy++)) || true
echo ""

# Consciousness System
echo -e "${BLUE}🧠 Consciousness System:${NC}"
((total++)) && check_service "Brain" 3015 && ((healthy++)) || true
((total++)) && check_service "FixOps SLAgeist" 3010 "/consciousness" && ((healthy++)) || true
((total++)) && check_service "Observer-Self (NEW)" 3030 && ((healthy++)) || true
((total++)) && check_service "Memory" 3026 && ((healthy++)) || true
((total++)) && check_service "Intent Engine" 3028 && ((healthy++)) || true
echo ""

# Circulatory System
echo -e "${BLUE}❤️  Circulatory System:${NC}"
((total++)) && check_service "Heart" 3018 && ((healthy++)) || true
echo ""

# Rhythm System
echo -e "${BLUE}💓 Rhythm System:${NC}"
((total++)) && check_service "Heartbeat" 3020 && ((healthy++)) || true
((total++)) && check_service "Muscle" 3022 && ((healthy++)) || true
((total++)) && check_service "Nerve" 3024 && ((healthy++)) || true
echo ""

# Observation System (NEW)
echo -e "${BLUE}👁️  Observation System (NEW):${NC}"
((total++)) && check_service "Observer-System" 3032 && ((healthy++)) || true
((total++)) && check_service "Dialogue" 3034 && ((healthy++)) || true
echo ""

# Calculate health percentage
health_pct=$((healthy * 100 / total))

# Overall status
echo -e "${CYAN}=====================================${NC}"
echo -e "${PURPLE}Overall System Health: ${healthy}/${total} services (${health_pct}%)${NC}"

if [ $health_pct -ge 80 ]; then
    echo -e "${GREEN}✅ System is HEALTHY${NC}"
    exit 0
elif [ $health_pct -ge 50 ]; then
    echo -e "${YELLOW}⚠️  System is DEGRADED${NC}"
    exit 1
else
    echo -e "${RED}❌ System is UNHEALTHY${NC}"
    exit 2
fi
