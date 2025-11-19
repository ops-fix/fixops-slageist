# Makefile for ai-governance auto-remediation module coverage and quality automation

.PHONY: test test-coverage test-coverage-detailed test-coverage-by-package coverage-report test-integration clean

COVERAGE_PROFILE ?= coverage.out
COVERAGE_HTML ?= coverage.html
COVERAGE_TXT ?= coverage.txt
COVERAGE_THRESHOLD ?= 95

GO_PACKAGES := $(shell go list ./... | grep -v '/scripts')
COVERPKG := $(shell go list ./... | grep -v '/scripts' | paste -sd, -)

export GOFLAGS ?=

test:
	@if [ -z "$(GO_PACKAGES)" ]; then \
		echo "No Go packages discovered."; \
	else \
		echo "Running Go tests..."; \
		go test -v $(GO_PACKAGES); \
	fi

# Generate module-wide coverage results and HTML report
test-coverage: clean
	@if [ -z "$(GO_PACKAGES)" ]; then \
		echo "No Go packages discovered."; \
		exit 0; \
	fi
	@echo "Running tests with coverage profile $(COVERAGE_PROFILE)..."
	@go test -v -race -covermode=atomic -coverprofile=$(COVERAGE_PROFILE) $(GO_PACKAGES)
	@go tool cover -html=$(COVERAGE_PROFILE) -o $(COVERAGE_HTML)
	@go tool cover -func=$(COVERAGE_PROFILE) | grep total:

# Generate coverage using all packages for detailed analysis and enforce threshold
test-coverage-detailed: clean
	@echo "Running detailed coverage with threshold $(COVERAGE_THRESHOLD)%..."
	@PKGS="$(COVERPKG)"; \
	if [ -z "$$PKGS" ]; then \
		echo "No Go packages discovered"; \
		exit 0; \
	fi; \
	go test -v -covermode=atomic -coverpkg="$$PKGS" -coverprofile=$(COVERAGE_PROFILE) $(GO_PACKAGES)
	@go tool cover -func=$(COVERAGE_PROFILE) > $(COVERAGE_TXT)
	@echo "Coverage threshold: $(COVERAGE_THRESHOLD)%"
	@awk -v threshold=$(COVERAGE_THRESHOLD) '/^total:/ {gsub("%", "", $$3); if ($$3+0 < threshold) { printf "Coverage %s%% is below threshold %s%%\n", $$3, threshold; exit 1 }}' $(COVERAGE_TXT)

# Run coverage suite for each package separately
test-coverage-by-package:
	@if [ -z "$(GO_PACKAGES)" ]; then \
		echo "No Go packages discovered."; \
		exit 0; \
	fi
	@echo "Running coverage by package..."
	@for pkg in $(GO_PACKAGES); do \
		echo "Testing package: $$pkg"; \
		go test -coverprofile=tmp.out $$pkg; \
		if [ -f tmp.out ]; then \
			go tool cover -func=tmp.out | tail -1; \
			rm -f tmp.out; \
		fi; \
	done

coverage-report:
	@if [ ! -f $(COVERAGE_PROFILE) ]; then \
		echo "Coverage profile $(COVERAGE_PROFILE) not found. Run make test-coverage first."; \
		exit 1; \
	fi
	@echo "Generating advanced coverage report..."
	@go run ./scripts/coverage-report.go $(COVERAGE_PROFILE)

test-integration:
	@echo "Running integration tests (if available)..."
	@if [ -d "tests/integration" ]; then \
		go test -v -race ./tests/integration/...; \
	else \
		echo "No integration tests directory found. Skipping."; \
	fi

clean:
	@rm -f $(COVERAGE_PROFILE) $(COVERAGE_HTML) $(COVERAGE_TXT)
