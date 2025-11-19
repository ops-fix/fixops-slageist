# Regulatory Agency Proxy - Main Makefile

.PHONY: help
help: ## Display this help
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage:\n  make \033[36m<target>\033[0m\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2 } /^##@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 5) } ' $(MAKEFILE_LIST)

##@ Architect Control Plane

.PHONY: architect-install
architect-install: ## Install architect control plane
	@$(MAKE) -C architect install

.PHONY: architect-test
architect-test: ## Test architect policies and operator
	@$(MAKE) -C architect test

.PHONY: architect-bootstrap
architect-bootstrap: ## Bootstrap architect system
	@$(MAKE) -C architect bootstrap

##@ Services

.PHONY: services-build
services-build: ## Build all services
	@echo "Building services..."
	@for dir in services/*/; do \
		if [ -f "$$dir/Makefile" ]; then \
			$(MAKE) -C "$$dir" build; \
		fi; \
	done

.PHONY: services-test
services-test: ## Test all services
	@echo "Testing services..."
	@for dir in services/*/; do \
		if [ -f "$$dir/Makefile" ]; then \
			$(MAKE) -C "$$dir" test; \
		fi; \
	done

##@ Web

.PHONY: web-build
web-build: ## Build web applications
	@echo "Building web apps..."
	@cd web && npm install && npm run build

.PHONY: web-test
web-test: ## Test web applications
	@cd web && npm test

##@ Infrastructure

.PHONY: infra-plan
infra-plan: ## Plan infrastructure changes
	@cd platform-infra/terraform && terraform plan

.PHONY: infra-apply
infra-apply: ## Apply infrastructure changes
	@cd platform-infra/terraform && terraform apply

.PHONY: k8s-apply
k8s-apply: ## Apply Kubernetes manifests
	@kubectl apply -f platform-infra/k8s/helm/

##@ Supply Chain

.PHONY: sbom
sbom: ## Generate SBOM for entire project
	@mkdir -p build/sbom
	@syft . -o spdx-json=build/sbom/project-sbom.spdx.json

.PHONY: scan
scan: sbom ## Scan for vulnerabilities
	@grype build/sbom/project-sbom.spdx.json

.PHONY: sign
sign: sbom ## Sign artifacts
	@cosign sign-blob --yes build/sbom/project-sbom.spdx.json

##@ Development

.PHONY: lint
lint: ## Lint all code
	@echo "Linting..."
	@$(MAKE) -C architect lint
	@cd web && npm run lint

.PHONY: format
format: ## Format all code
	@echo "Formatting..."
	@cd web && npm run format

.PHONY: clean
clean: ## Clean build artifacts
	@echo "Cleaning..."
	@$(MAKE) -C architect clean
	@rm -rf build/
	@rm -rf web/dist/
	@rm -rf web/node_modules/

##@ Documentation

.PHONY: docs
docs: ## Generate documentation
	@echo "Documentation:"
	@echo "  - Architect: architect/README.md"
	@echo "  - Services: services/README.md"
	@echo "  - Web: web/README.md"
	@echo "  - Platform: platform-infra/README.md"

##@ All-in-One

.PHONY: build
build: services-build web-build ## Build everything

.PHONY: test
test: architect-test services-test web-test ## Run all tests

.PHONY: deploy
deploy: architect-install k8s-apply ## Deploy everything

.PHONY: validate
validate: lint test ## Validate code (lint + test)
