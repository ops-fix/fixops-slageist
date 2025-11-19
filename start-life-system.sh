#!/bin/bash

# FixOps Life System Startup - 01-core Vital Organs Integration
# Brain + Heart + Heartbeat + FixOps SLAgeist (Consciousness)

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" &> /dev/null && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
LOGS_DIR="$ROOT_DIR/logs"

# Service Configuration
export NODE_ENV=${NODE_ENV:-development}
export LOG_LEVEL=${LOG_LEVEL:-info}

# Port Configuration
export FIXOPS_SLAGEIST_PORT=${FIXOPS_SLAGEIST_PORT:-3010}
export BRAIN_PORT=${BRAIN_PORT:-3011}
export HEART_PORT=${HEART_PORT:-3012}
export HEARTBEAT_PORT=${HEARTBEAT_PORT:-3013}

# Integration Configuration
export PULSE_INTERVAL=${PULSE_INTERVAL:-30000}
export GITHUB_WEBHOOK_SECRET=${GITHUB_WEBHOOK_SECRET:-dev-secret}

echo -e "${PURPLE}🧬 FixOps Life System Startup${NC}"
echo -e "${CYAN}============================================${NC}"
echo -e "Environment: $NODE_ENV"
echo -e "Log Level: $LOG_LEVEL"
echo -e "Root Directory: $ROOT_DIR"
echo ""

# Create logs directory
mkdir -p "$LOGS_DIR"

# Function to check if port is available
check_port() {
    local port=$1
    local service=$2
    
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo -e "${YELLOW}⚠️  Port $port is already in use (for $service)${NC}"
        echo -e "   Kill existing process? [y/N]"
        read -r response
        if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
            lsof -ti:$port | xargs kill -9 2>/dev/null || true
            sleep 2
        else
            echo -e "${RED}❌ Cannot start $service on port $port${NC}"
            exit 1
        fi
    fi
}

# Function to wait for service to be ready
wait_for_service() {
    local url=$1
    local service=$2
    local max_attempts=30
    local attempt=1
    
    echo -e "${BLUE}⏳ Waiting for $service to be ready...${NC}"
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s "$url/health" >/dev/null 2>&1; then
            echo -e "${GREEN}✅ $service is ready${NC}"
            return 0
        fi
        
        echo -ne "${YELLOW}   Attempt $attempt/$max_attempts...${NC}\r"
        sleep 2
        ((attempt++))
    done
    
    echo -e "${RED}❌ $service failed to start within timeout${NC}"
    return 1
}

# Function to start a service
start_service() {
    local service_name=$1
    local service_dir=$2
    local service_script=$3
    local port=$4
    local log_file="$LOGS_DIR/$service_name.log"
    
    echo -e "${BLUE}🚀 Starting $service_name...${NC}"
    
    # Check port availability
    check_port "$port" "$service_name"
    
    # Change to service directory
    cd "$service_dir"
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        echo -e "${YELLOW}📦 Installing dependencies for $service_name...${NC}"
        npm install > "$log_file" 2>&1
    fi
    
    # Start service in background
    echo -e "   Command: node $service_script"
    echo -e "   Log: $log_file"
    echo -e "   Port: $port"
    
    nohup node "$service_script" > "$log_file" 2>&1 &
    local pid=$!
    echo $pid > "$LOGS_DIR/$service_name.pid"
    
    echo -e "${GREEN}   Started $service_name (PID: $pid)${NC}"
    
    # Return to original directory
    cd "$ROOT_DIR"
}

# Function to stop all services
stop_all_services() {
    echo -e "${RED}🛑 Stopping all life system services...${NC}"
    
    services=("heartbeat" "heart" "brain" "fixops-slageist")
    
    for service in "${services[@]}"; do
        local pid_file="$LOGS_DIR/$service.pid"
        if [ -f "$pid_file" ]; then
            local pid=$(cat "$pid_file")
            if kill -0 "$pid" 2>/dev/null; then
                echo -e "${YELLOW}   Stopping $service (PID: $pid)...${NC}"
                kill "$pid"
                sleep 2
                
                # Force kill if still running
                if kill -0 "$pid" 2>/dev/null; then
                    echo -e "${RED}   Force killing $service...${NC}"
                    kill -9 "$pid" 2>/dev/null || true
                fi
            fi
            rm -f "$pid_file"
        fi
    done
    
    echo -e "${GREEN}✅ All services stopped${NC}"
}

# Function to show service status
show_status() {
    echo -e "${CYAN}📊 Life System Status${NC}"
    echo -e "${CYAN}=====================${NC}"
    
    services=(
        "FixOps SLAgeist:consciousness:http://localhost:$FIXOPS_SLAGEIST_PORT"
        "Brain Controller:brain:http://localhost:$BRAIN_PORT"
        "Heart Engine:heart:http://localhost:$HEART_PORT"
        "Heartbeat Monitor:heartbeat:http://localhost:$HEARTBEAT_PORT"
    )
    
    for service_info in "${services[@]}"; do
        IFS=':' read -ra parts <<< "$service_info"
        local name="${parts[0]}"
        local component="${parts[1]}"
        local url="${parts[2]}"
        
        if curl -s "$url/health" >/dev/null 2>&1; then
            local status=$(curl -s "$url/health" | jq -r '.status // "unknown"' 2>/dev/null || echo "unknown")
            echo -e "${GREEN}✅ $name ($component): $status${NC}"
        else
            echo -e "${RED}❌ $name ($component): not responding${NC}"
        fi
    done
}

# Function to show live consciousness
show_consciousness() {
    echo -e "${PURPLE}🧠 Live System Consciousness${NC}"
    echo -e "${PURPLE}=============================${NC}"
    
    while true; do
        if curl -s "http://localhost:$FIXOPS_SLAGEIST_PORT/consciousness" >/dev/null 2>&1; then
            local consciousness_data=$(curl -s "http://localhost:$FIXOPS_SLAGEIST_PORT/consciousness")
            local consciousness=$(echo "$consciousness_data" | jq -r '.consciousness // 0' 2>/dev/null || echo "0")
            local mood=$(echo "$consciousness_data" | jq -r '.mood // "unknown"' 2>/dev/null || echo "unknown")
            local checks=$(echo "$consciousness_data" | jq -r '.checkCount // 0' 2>/dev/null || echo "0")
            
            echo -ne "\r${CYAN}Consciousness: ${consciousness}% | Mood: ${mood} | Checks: ${checks}${NC}"
        else
            echo -ne "\r${RED}Consciousness: disconnected${NC}"
        fi
        sleep 5
    done
}

# Main execution based on command
case "${1:-start}" in
    start)
        echo -e "${GREEN}🔋 Starting FixOps Life System...${NC}"
        
        # Step 1: Start FixOps SLAgeist (Consciousness)
        echo -e "\n${PURPLE}1️⃣ Starting Consciousness System (FixOps SLAgeist)${NC}"
        start_service "fixops-slageist" "$ROOT_DIR/01-core/lifecycle/fixops-slageist/fixops-slageist-L1" "src/index.js" "$FIXOPS_SLAGEIST_PORT"
        wait_for_service "http://localhost:$FIXOPS_SLAGEIST_PORT" "FixOps SLAgeist" || exit 1
        
        # Step 2: Start Brain (Decision Center)
        echo -e "\n${BLUE}2️⃣ Starting Brain Controller (Decision Center)${NC}"
        start_service "brain" "$ROOT_DIR/01-core/brain/brain-L1" "src/controller.js" "$BRAIN_PORT"
        wait_for_service "http://localhost:$BRAIN_PORT" "Brain Controller" || exit 1
        
        # Step 3: Start Heart (Execution Engine)
        echo -e "\n${RED}3️⃣ Starting Heart Engine (Execution Center)${NC}"
        start_service "heart" "$ROOT_DIR/01-core/heart/heart-L1" "src/engine.js" "$HEART_PORT"
        wait_for_service "http://localhost:$HEART_PORT" "Heart Engine" || exit 1
        
        # Step 4: Start Heartbeat (Rhythm Monitor)
        echo -e "\n${CYAN}4️⃣ Starting Heartbeat Monitor (Rhythm Center)${NC}"
        start_service "heartbeat" "$ROOT_DIR/01-core/heartbeat/heartbeat-L1" "src/monitor.js" "$HEARTBEAT_PORT"
        wait_for_service "http://localhost:$HEARTBEAT_PORT" "Heartbeat Monitor" || exit 1
        
        echo -e "\n${GREEN}🎉 FixOps Life System fully operational!${NC}"
        echo -e "${CYAN}=======================================${NC}"
        
        # Show status
        sleep 2
        show_status
        
        echo -e "\n${YELLOW}📊 Access Points:${NC}"
        echo -e "   • Consciousness: http://localhost:$FIXOPS_SLAGEIST_PORT/consciousness"
        echo -e "   • Brain Status:  http://localhost:$BRAIN_PORT/status"
        echo -e "   • Heart Status:  http://localhost:$HEART_PORT/status" 
        echo -e "   • Heartbeat:     http://localhost:$HEARTBEAT_PORT/status"
        echo -e "   • Live Events:   http://localhost:$HEARTBEAT_PORT/events"
        
        echo -e "\n${GREEN}Use 'Ctrl+C' to stop all services${NC}"
        
        # Wait for interrupt
        trap stop_all_services EXIT INT TERM
        
        # Show live consciousness
        sleep 3
        show_consciousness
        ;;
        
    stop)
        stop_all_services
        ;;
        
    restart)
        echo -e "${YELLOW}🔄 Restarting FixOps Life System...${NC}"
        stop_all_services
        sleep 3
        "$0" start
        ;;
        
    status)
        show_status
        ;;
        
    consciousness)
        show_consciousness
        ;;
        
    logs)
        service=${2:-all}
        if [ "$service" = "all" ]; then
            echo -e "${CYAN}📜 All Service Logs:${NC}"
            tail -f "$LOGS_DIR"/*.log
        else
            if [ -f "$LOGS_DIR/$service.log" ]; then
                echo -e "${CYAN}📜 $service Logs:${NC}"
                tail -f "$LOGS_DIR/$service.log"
            else
                echo -e "${RED}❌ Log file not found: $LOGS_DIR/$service.log${NC}"
                echo -e "Available logs:"
                ls -la "$LOGS_DIR"/*.log 2>/dev/null || echo "No log files found"
            fi
        fi
        ;;
        
    test)
        echo -e "${BLUE}🧪 Testing Life System Integration...${NC}"
        
        # Test consciousness
        if curl -s "http://localhost:$FIXOPS_SLAGEIST_PORT/consciousness" >/dev/null; then
            echo -e "${GREEN}✅ Consciousness responsive${NC}"
        else
            echo -e "${RED}❌ Consciousness not responding${NC}"
        fi
        
        # Test brain
        if curl -s "http://localhost:$BRAIN_PORT/health" >/dev/null; then
            echo -e "${GREEN}✅ Brain responsive${NC}"
        else
            echo -e "${RED}❌ Brain not responding${NC}"
        fi
        
        # Test heart  
        if curl -s "http://localhost:$HEART_PORT/health" >/dev/null; then
            echo -e "${GREEN}✅ Heart responsive${NC}"
        else
            echo -e "${RED}❌ Heart not responding${NC}"
        fi
        
        # Test heartbeat
        if curl -s "http://localhost:$HEARTBEAT_PORT/health" >/dev/null; then
            echo -e "${GREEN}✅ Heartbeat responsive${NC}"
        else
            echo -e "${RED}❌ Heartbeat not responding${NC}"
        fi
        ;;
        
    *)
        echo -e "${CYAN}FixOps Life System Control${NC}"
        echo -e "${CYAN}=========================${NC}"
        echo ""
        echo "Usage: $0 [command]"
        echo ""
        echo "Commands:"
        echo "  start         Start all life system components (default)"
        echo "  stop          Stop all life system components"
        echo "  restart       Restart all life system components"
        echo "  status        Show current status of all components"
        echo "  consciousness Show live consciousness monitoring"
        echo "  logs [service] Show logs (all|brain|heart|heartbeat|fixops-slageist)"
        echo "  test          Test all component connectivity"
        echo ""
        echo "Components:"
        echo "  • FixOps SLAgeist (Consciousness) - Port $FIXOPS_SLAGEIST_PORT"
        echo "  • Brain Controller (Decisions)    - Port $BRAIN_PORT"
        echo "  • Heart Engine (Execution)        - Port $HEART_PORT"
        echo "  • Heartbeat Monitor (Rhythm)      - Port $HEARTBEAT_PORT"
        echo ""
        ;;
esac