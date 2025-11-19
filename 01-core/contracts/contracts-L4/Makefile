.PHONY: help install build test clean terraform-init terraform-plan terraform-apply terraform-destroy

help:
	@echo "contracts-L4 Makefile - Multi-Cloud Deployment"
	@echo ""
	@echo "Available targets:"
	@echo "  install           - Install dependencies"
	@echo "  build             - Build TypeScript code"
	@echo "  test              - Run tests"
	@echo "  clean             - Clean build artifacts"
	@echo ""
	@echo "Terraform commands:"
	@echo "  terraform-init    - Initialize Terraform"
	@echo "  terraform-plan    - Plan infrastructure changes"
	@echo "  terraform-apply   - Apply infrastructure changes"
	@echo "  terraform-destroy - Destroy infrastructure"
	@echo ""
	@echo "Kubernetes commands:"
	@echo "  k8s-deploy-multi  - Deploy to multiple regions"
	@echo "  k8s-status        - Check deployment status"

install:
	@echo "Installing dependencies..."
	npm install

build:
	@echo "Building TypeScript..."
	npm run build

test:
	@echo "Running tests..."
	npm test

clean:
	@echo "Cleaning artifacts..."
	npm run clean
	rm -rf node_modules

# Terraform commands
terraform-init:
	@echo "Initializing Terraform..."
	cd terraform && terraform init

terraform-plan:
	@echo "Planning infrastructure..."
	cd terraform && terraform plan

terraform-apply:
	@echo "Applying infrastructure..."
	cd terraform && terraform apply

terraform-destroy:
	@echo "Destroying infrastructure..."
	cd terraform && terraform destroy

# Kubernetes multi-region deployment
k8s-deploy-multi:
	@echo "Deploying to multiple regions..."
	kubectl apply -k manifests/overlays/us-east-1/
	kubectl apply -k manifests/overlays/us-west-2/

k8s-status:
	@echo "Checking deployment status..."
	kubectl get pods -n ops-core -l tier=L4 --all-namespaces

# Cost optimization
cost-report:
	@echo "Generating cost report..."
	@echo "Not implemented - integrate with cloud billing APIs"

# DR testing
dr-test:
	@echo "Testing disaster recovery..."
	@echo "Not implemented - add DR test scenarios"
