.PHONY: help
help: ## Display this help
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage:\n  make \033[36m<target>\033[0m\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2 } /^##@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 5) } ' $(MAKEFILE_LIST)

##@ Development

.PHONY: test
test: test-policies test-operator ## Run all tests

.PHONY: test-policies
test-policies: ## Test OPA policies with conftest
	@echo "Testing baseline security policies..."
	@conftest test ../platform-infra/k8s --policy policies/rego/baseline-security.rego || true
	@echo "Testing CIS policies..."
	@conftest test ../platform-infra/k8s --policy policies/packs/cis-k8s/rego/cis.rego || true

.PHONY: test-operator
test-operator: ## Run operator tests
	@cd deploy/operator && go test ./...

.PHONY: lint
lint: lint-policies lint-go ## Lint all code

.PHONY: lint-policies
lint-policies: ## Lint OPA policies
	@echo "Linting OPA policies..."
	@opa check policies/rego/*.rego
	@opa check policies/packs/*/rego/*.rego

.PHONY: lint-go
lint-go: ## Lint Go code
	@cd deploy/operator && golangci-lint run

##@ Build

.PHONY: build
build: build-operator ## Build all components

.PHONY: build-operator
build-operator: ## Build operator binary
	@cd deploy/operator && go build -o bin/manager cmd/manager/main.go

.PHONY: docker-build
docker-build: ## Build operator Docker image
	@docker build -t ghcr.io/root-gov-dev/architect-operator:latest -f deploy/operator/Dockerfile deploy/operator

.PHONY: docker-push
docker-push: ## Push operator Docker image
	@docker push ghcr.io/root-gov-dev/architect-operator:latest

##@ Deployment

.PHONY: install
install: ## Install architect using Helm
	@helm install architect deploy/helm \
		--namespace architect-system \
		--create-namespace \
		--values deploy/helm/values.yaml

.PHONY: upgrade
upgrade: ## Upgrade architect Helm release
	@helm upgrade architect deploy/helm \
		--namespace architect-system \
		--values deploy/helm/values.yaml

.PHONY: uninstall
uninstall: ## Uninstall architect
	@helm uninstall architect --namespace architect-system

##@ Policy Management

.PHONY: policy-bundle
policy-bundle: ## Create policy bundle
	@mkdir -p bundles/output
	@tar czf bundles/output/policies-$(shell date +%Y%m%d).tar.gz \
		policies/rego policies/constraints policies/packs

.PHONY: policy-sign
policy-sign: policy-bundle ## Sign policy bundle
	@cosign sign-blob --yes bundles/output/policies-*.tar.gz

.PHONY: policy-push
policy-push: ## Push policies to cluster
	@kubectl create configmap architect-policies \
		--from-file=policies/rego \
		--namespace architect-system \
		--dry-run=client -o yaml | kubectl apply -f -

##@ Supply Chain

.PHONY: sbom
sbom: ## Generate SBOM
	@mkdir -p ../build/sbom
	@syft . -o spdx-json=../build/sbom/sbom.spdx.json

.PHONY: sign
sign: sbom ## Sign SBOM
	@cosign sign-blob --yes ../build/sbom/sbom.spdx.json \
		--output-signature ../build/sbom/sbom.spdx.json.sig

.PHONY: attest
attest: ## Create attestation
	@cosign attest-blob --yes \
		--predicate bundles/jobs/attestation-provenance.bundle.v1.yaml \
		--type slsaprovenance \
		../build/sbom/sbom.spdx.json

.PHONY: verify
verify: ## Verify signatures
	@cosign verify-blob --signature ../build/sbom/sbom.spdx.json.sig \
		../build/sbom/sbom.spdx.json

##@ CRD Management

.PHONY: manifests
manifests: ## Generate CRD manifests
	@cd deploy/operator && controller-gen crd \
		paths=./api/... \
		output:crd:dir=config/crd

.PHONY: generate
generate: ## Generate code
	@cd deploy/operator && controller-gen object \
		paths=./api/...

.PHONY: install-crds
install-crds: ## Install CRDs to cluster
	@kubectl apply -f deploy/operator/config/crd/

.PHONY: uninstall-crds
uninstall-crds: ## Uninstall CRDs from cluster
	@kubectl delete -f deploy/operator/config/crd/

##@ Bootstrap

.PHONY: bootstrap
bootstrap: ## Run bootstrap scripts
	@source init/.architect.env.sh && \
	for script in init/.architect.init.d/L*.sh; do \
		echo "Running $$script..."; \
		bash $$script; \
	done

.PHONY: env
env: ## Show environment variables
	@source init/.architect.env.sh && env | grep ARCH_

##@ Validation

.PHONY: validate
validate: validate-yaml validate-json ## Validate all files

.PHONY: validate-yaml
validate-yaml: ## Validate YAML files
	@find . -name "*.yaml" -o -name "*.yml" | xargs yamllint -d relaxed

.PHONY: validate-json
validate-json: ## Validate JSON schemas
	@find policies/schemas -name "*.json" | while read file; do \
		echo "Validating $$file..."; \
		jq empty "$$file" || exit 1; \
	done

##@ Clean

.PHONY: clean
clean: ## Clean build artifacts
	@rm -rf bundles/output
	@rm -rf deploy/operator/bin
	@rm -rf ../build/sbom
	@rm -rf ../build/provenance

##@ Documentation

.PHONY: docs
docs: ## Generate documentation
	@echo "Documentation available in README.md and VERSIONING.md"

.PHONY: api-docs
api-docs: ## Generate API documentation
	@cd deploy/operator && controller-gen crd paths=./api/... output:stdout > ../../docs/api-reference.yaml
