.PHONY: help install build test clean docker-build docker-up docker-down k8s-deploy k8s-delete verify

help:
	@echo "contracts-L2 Makefile"
	@echo "Available targets:"
	@echo "  install       - Install dependencies"
	@echo "  build         - Build TypeScript code"
	@echo "  test          - Run tests"
	@echo "  docker-up     - Start with Docker Compose (includes PostgreSQL and Redis)"
	@echo "  docker-down   - Stop Docker Compose"
	@echo "  k8s-deploy    - Deploy to Kubernetes"
	@echo "  verify        - Run verification script"

install:
	@echo "Installing dependencies..."
	npm install

build:
	@echo "Building TypeScript..."
	npm run build

test:
	@echo "Running tests..."
	npm test

test-integration:
	@echo "Running integration tests..."
	npm run test:integration

docker-build:
	@echo "Building Docker image..."
	docker build -t contracts-l2:latest .

docker-up:
	@echo "Starting with Docker Compose..."
	docker-compose up -d

docker-down:
	@echo "Stopping Docker Compose..."
	docker-compose down -v

k8s-deploy:
	@echo "Deploying to Kubernetes..."
	kubectl apply -k manifests/overlays/production/

k8s-delete:
	@echo "Deleting from Kubernetes..."
	kubectl delete -k manifests/overlays/production/

verify:
	@echo "Running verification..."
	./scripts/verify-l2.sh

clean:
	@echo "Cleaning artifacts..."
	npm run clean
	docker-compose down -v
