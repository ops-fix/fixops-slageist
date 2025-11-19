.PHONY: help install build test clean docker-build docker-up docker-down k8s-deploy k8s-delete verify

# Default target
help:
	@echo "contracts-L1 Makefile"
	@echo ""
	@echo "Available targets:"
	@echo "  install       - Install dependencies"
	@echo "  build         - Build TypeScript code"
	@echo "  test          - Run unit tests"
	@echo "  test-coverage - Run tests with coverage"
	@echo "  lint          - Run linter"
	@echo "  format        - Format code"
	@echo "  clean         - Clean build artifacts"
	@echo "  docker-build  - Build Docker image"
	@echo "  docker-up     - Start with Docker Compose"
	@echo "  docker-down   - Stop Docker Compose"
	@echo "  k8s-deploy    - Deploy to Kubernetes"
	@echo "  k8s-delete    - Delete from Kubernetes"
	@echo "  verify        - Run verification script"

# Install dependencies
install:
	@echo "Installing dependencies..."
	npm install

# Build
build:
	@echo "Building TypeScript..."
	npm run build

# Run tests
test:
	@echo "Running tests..."
	npm test

# Run tests with coverage
test-coverage:
	@echo "Running tests with coverage..."
	npm run test:coverage

# Lint code
lint:
	@echo "Linting code..."
	npm run lint

# Format code
format:
	@echo "Formatting code..."
	npm run format

# Clean artifacts
clean:
	@echo "Cleaning artifacts..."
	npm run clean
	rm -rf node_modules

# Docker build
docker-build:
	@echo "Building Docker image..."
	docker build -t contracts-l1:latest .

# Docker Compose up
docker-up:
	@echo "Starting with Docker Compose..."
	docker-compose up -d

# Docker Compose down
docker-down:
	@echo "Stopping Docker Compose..."
	docker-compose down

# Kubernetes deploy
k8s-deploy:
	@echo "Deploying to Kubernetes..."
	kubectl apply -f manifests/

# Kubernetes delete
k8s-delete:
	@echo "Deleting from Kubernetes..."
	kubectl delete -f manifests/

# Verify deployment
verify:
	@echo "Running verification..."
	./scripts/verify.sh

# Run all checks
check-all: install build lint test verify

# Development workflow
dev: install build
	@echo "Starting development server..."
	npm run dev
