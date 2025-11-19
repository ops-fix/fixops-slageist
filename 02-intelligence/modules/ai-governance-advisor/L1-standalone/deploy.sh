#!/bin/bash
set -e

echo "================================================"
echo "  AI Governance Advisor - L1 Standalone Deploy"
echo "================================================"
echo ""

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed"
    exit 1
fi

echo "✓ Docker is installed"
echo "✓ Docker Compose is installed"
echo ""

# Check Docker daemon
if ! docker info &> /dev/null; then
    echo "❌ Docker daemon is not running"
    exit 1
fi

echo "✓ Docker daemon is running"
echo ""

# Display resource requirements
echo "Resource Requirements:"
echo "  - RAM: 8GB minimum (16GB recommended)"
echo "  - Disk: 20GB free space"
echo "  - Ports: 3000, 8080, 5432, 6333, 4222, 6379, 11434"
echo ""

read -p "Continue with deployment? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled"
    exit 0
fi

# Pull images
echo ""
echo "Pulling Docker images..."
docker-compose pull

# Start services
echo ""
echo "Starting services..."
docker-compose up -d

# Wait for services to be healthy
echo ""
echo "Waiting for services to be healthy..."
sleep 5

# Check health
echo ""
echo "Checking service health..."

RETRY=0
MAX_RETRIES=30

while [ $RETRY -lt $MAX_RETRIES ]; do
    if curl -sf http://localhost:8080/health > /dev/null 2>&1; then
        echo "✓ API service is healthy"
        break
    fi

    RETRY=$((RETRY + 1))
    echo "  Waiting for API service... ($RETRY/$MAX_RETRIES)"
    sleep 2
done

if [ $RETRY -eq $MAX_RETRIES ]; then
    echo "❌ API service failed to start"
    echo ""
    echo "Logs:"
    docker-compose logs api-service
    exit 1
fi

RETRY=0
while [ $RETRY -lt $MAX_RETRIES ]; do
    if curl -sf http://localhost:3000/health > /dev/null 2>&1; then
        echo "✓ Web dashboard is healthy"
        break
    fi

    RETRY=$((RETRY + 1))
    echo "  Waiting for web dashboard... ($RETRY/$MAX_RETRIES)"
    sleep 2
done

if [ $RETRY -eq $MAX_RETRIES ]; then
    echo "❌ Web dashboard failed to start"
    echo ""
    echo "Logs:"
    docker-compose logs web-dashboard
    exit 1
fi

# Check database
if docker-compose exec -T postgres pg_isready -U advisor > /dev/null 2>&1; then
    echo "✓ PostgreSQL is healthy"
else
    echo "⚠ PostgreSQL is not responding"
fi

# Display status
echo ""
echo "================================================"
echo "  Deployment Successful!"
echo "================================================"
echo ""
echo "Services:"
echo "  • Web Dashboard:  http://localhost:3000"
echo "  • API Service:    http://localhost:8080"
echo "  • API Health:     http://localhost:8080/health"
echo "  • Metrics:        http://localhost:8080/metrics"
echo ""
echo "Quick Test:"
echo "  curl http://localhost:8080/health"
echo ""
echo "View Logs:"
echo "  docker-compose logs -f"
echo ""
echo "Stop Services:"
echo "  docker-compose down"
echo ""
echo "Note: Ollama is downloading the LLM model in the background."
echo "This may take 5-10 minutes. Check progress:"
echo "  docker-compose logs -f ollama-init"
echo ""
