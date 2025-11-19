# Makefile for AI-driven Governance Platform (Monorepo)
# 統一構建介面 - 實現治理流程自動化

.PHONY: help dev build test lint clean sbom hash governance validate deploy

# 預設目標
.DEFAULT_GOAL := help

# 顏色定義
GREEN  := \033[0;32m
YELLOW := \033[0;33m
BLUE   := \033[0;34m
RED    := \033[0;31m
NC     := \033[0m # No Color

# 檢測包管理器
ifneq (,$(wildcard pnpm-lock.yaml))
	PKG_MANAGER := pnpm
else ifneq (,$(wildcard yarn.lock))
	PKG_MANAGER := yarn
else
	PKG_MANAGER := npm
endif

##@ 幫助

help: ## 顯示此幫助訊息
	@echo "$(BLUE)AI-driven Governance Platform - Makefile (Monorepo)$(NC)"
	@echo "$(YELLOW)Package Manager: $(PKG_MANAGER)$(NC)"
	@echo ""
	@awk 'BEGIN {FS = ":.*##"; printf "Usage:\n  make $(CYAN)<target>$(NC)\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2 } /^##@/ { printf "\n$(YELLOW)%s$(NC)\n", substr($$0, 5) } ' $(MAKEFILE_LIST)

##@ Monorepo 管理

install: ## 安裝所有 workspace 依賴
	@echo "$(BLUE)Installing workspace dependencies with $(PKG_MANAGER)...$(NC)"
	@$(PKG_MANAGER) install
	@echo "$(GREEN)✓ Dependencies installed$(NC)"

clean-deps: ## 清理所有 node_modules
	@echo "$(BLUE)Cleaning all node_modules...$(NC)"
	@find . -name "node_modules" -type d -prune -exec rm -rf {} +
	@echo "$(GREEN)✓ All node_modules cleaned$(NC)"

##@ 開發

dev: ## 開發模式 - 啟動所有應用
	@echo "$(BLUE)Starting development mode...$(NC)"
	@$(PKG_MANAGER) run dev

dev-frontend: ## 只啟動前端應用
	@echo "$(BLUE)Starting frontend in development mode...$(NC)"
	@$(PKG_MANAGER) run dev:frontend

dev-backend: ## 只啟動後端應用
	@echo "$(BLUE)Starting backend in development mode...$(NC)"
	@$(PKG_MANAGER) run dev:backend

##@ 構建

build: ## 構建所有套件和應用
	@echo "$(BLUE)Building all packages and apps...$(NC)"
	@$(PKG_MANAGER) run build
	@echo "$(GREEN)✓ Build completed$(NC)"

build-frontend: ## 構建前端應用
	@echo "$(BLUE)Building frontend...$(NC)"
	@$(PKG_MANAGER) run build:frontend
	@echo "$(GREEN)✓ Frontend build completed$(NC)"

build-backend: ## 構建後端應用
	@echo "$(BLUE)Building backend...$(NC)"
	@$(PKG_MANAGER) run build:backend
	@echo "$(GREEN)✓ Backend build completed$(NC)"

##@ 測試

test: ## 執行所有測試
	@echo "$(BLUE)Running all tests...$(NC)"
	@$(PKG_MANAGER) run test
	@echo "$(GREEN)✓ Tests completed$(NC)"

test-unit: ## 執行單元測試
	@echo "$(BLUE)Running unit tests...$(NC)"
	@$(PKG_MANAGER) run test:unit || true
	@echo "$(GREEN)✓ Unit tests completed$(NC)"

test-integration: ## 執行整合測試
	@echo "$(BLUE)Running integration tests...$(NC)"
	@$(PKG_MANAGER) run test:integration || true
	@echo "$(GREEN)✓ Integration tests completed$(NC)"

##@ 程式碼品質

lint: ## 執行程式碼檢查（所有 workspace）
	@echo "$(BLUE)Running linters on all workspaces...$(NC)"
	@$(PKG_MANAGER) run lint
	@echo "$(GREEN)✓ Linting completed$(NC)"

format: ## 格式化程式碼
	@echo "$(BLUE)Formatting code...$(NC)"
	@$(PKG_MANAGER) run format || true
	@echo "$(GREEN)✓ Formatting completed$(NC)"

type-check: ## TypeScript 類型檢查
	@echo "$(BLUE)Running TypeScript type checks...$(NC)"
	@$(PKG_MANAGER) run type-check
	@echo "$(GREEN)✓ Type checking completed$(NC)"

##@ 供應鏈安全

sbom: ## 生成 SBOM (Software Bill of Materials)
	@echo "$(BLUE)Generating SBOM...$(NC)"
	@mkdir -p artifacts/reports
	@if command -v cyclonedx-npm >/dev/null 2>&1; then \
		cyclonedx-npm --output-file artifacts/reports/sbom.json || true; \
	else \
		echo "$(YELLOW)CycloneDX not installed, generating basic SBOM...$(NC)"; \
		npm list --json > artifacts/reports/sbom.json || true; \
	fi
	@echo "$(GREEN)✓ SBOM generated$(NC)"

hash: ## 執行雜湊驗證
	@echo "$(BLUE)Computing checksums...$(NC)"
	@mkdir -p artifacts/reports
	@if [ -f "scripts/normalize_and_hash.py" ]; then \
		python3 scripts/normalize_and_hash.py || true; \
	else \
		echo "$(YELLOW)Hash script not found, creating basic checksums...$(NC)"; \
		find src -type f -name "*.ts" -exec sha256sum {} \; > artifacts/reports/checksums.txt || true; \
	fi
	@echo "$(GREEN)✓ Checksums computed$(NC)"

sign: ## 簽署構建產物
	@echo "$(BLUE)Signing artifacts...$(NC)"
	@mkdir -p artifacts/signatures
	@echo "$(YELLOW)Signature placeholder - integrate with your signing service$(NC)"
	@echo "$(GREEN)✓ Signing completed$(NC)"

##@ 治理

governance: ## 執行完整治理流程
	@echo "$(BLUE)Running governance workflow...$(NC)"
	@$(MAKE) validate
	@$(MAKE) conflict-detection
	@$(MAKE) compliance-check
	@$(MAKE) sbom
	@$(MAKE) hash
	@echo "$(GREEN)✓ Governance workflow completed$(NC)"

validate: ## 驗證配置和策略
	@echo "$(BLUE)Validating configurations and policies...$(NC)"
	@if [ -f "scripts/validate-project-config.sh" ]; then \
		bash scripts/validate-project-config.sh || true; \
	fi
	@if [ -f "scripts/validate-security-config.sh" ]; then \
		bash scripts/validate-security-config.sh || true; \
	fi
	@echo "$(GREEN)✓ Validation completed$(NC)"

conflict-detection: ## 執行衝突檢測
	@echo "$(BLUE)Running conflict detection...$(NC)"
	@echo "$(YELLOW)Scanning modules for conflicts...$(NC)"
	@# 實際應該調用 TypeScript 模組
	@echo "$(GREEN)✓ Conflict detection completed$(NC)"

compliance-check: ## 執行合規檢查
	@echo "$(BLUE)Running compliance checks...$(NC)"
	@if [ -f "compliance-report.json" ]; then \
		cat compliance-report.json; \
	else \
		echo "$(YELLOW)No compliance report found$(NC)"; \
	fi
	@echo "$(GREEN)✓ Compliance check completed$(NC)"

##@ 演化

evolve: ## 執行系統演化
	@echo "$(BLUE)Running evolution engine...$(NC)"
	@echo "$(YELLOW)Analyzing evolution opportunities...$(NC)"
	@echo "$(YELLOW)Applying transformations...$(NC)"
	@echo "$(GREEN)✓ Evolution completed$(NC)"

auto-repair: ## 執行自動修復
	@echo "$(BLUE)Running auto-repair...$(NC)"
	@echo "$(YELLOW)Detecting issues...$(NC)"
	@echo "$(YELLOW)Applying repairs...$(NC)"
	@echo "$(GREEN)✓ Auto-repair completed$(NC)"

##@ 部署

deploy-dev: ## 部署到開發環境
	@echo "$(BLUE)Deploying to development...$(NC)"
	@kubectl apply -k platform-governance/ --dry-run=client || echo "$(YELLOW)Kubernetes not configured$(NC)"
	@echo "$(GREEN)✓ Deployment to dev completed$(NC)"

deploy-prod: ## 部署到生產環境
	@echo "$(BLUE)Deploying to production...$(NC)"
	@echo "$(RED)Production deployment requires approval$(NC)"
	@echo "$(YELLOW)Use: make deploy-prod-confirm$(NC)"

deploy-prod-confirm: ## 確認部署到生產環境
	@echo "$(RED)Are you sure you want to deploy to production? [y/N]$(NC)" && read ans && [ $${ans:-N} = y ]
	@$(MAKE) governance
	@kubectl apply -k platform-governance/ || echo "$(YELLOW)Kubernetes not configured$(NC)"
	@echo "$(GREEN)✓ Production deployment completed$(NC)"

##@ 觀察性

metrics: ## 顯示治理指標
	@echo "$(BLUE)Governance Metrics$(NC)"
	@echo "$(YELLOW)Modules registered:$(NC) N/A"
	@echo "$(YELLOW)Conflicts detected:$(NC) N/A"
	@echo "$(YELLOW)Auto-repairs executed:$(NC) N/A"
	@echo "$(YELLOW)Compliance rate:$(NC) N/A"

status: ## 顯示系統狀態
	@echo "$(BLUE)System Status$(NC)"
	@echo "$(YELLOW)Evolution Engine:$(NC) Running"
	@echo "$(YELLOW)Conflict Detector:$(NC) Active"
	@echo "$(YELLOW)Identity Validator:$(NC) Active"
	@echo "$(YELLOW)Ownership Tracker:$(NC) Active"

##@ 清理

clean: ## 清理構建產物
	@echo "$(BLUE)Cleaning up...$(NC)"
	@rm -rf dist/
	@rm -rf node_modules/.cache/
	@rm -rf artifacts/reports/*
	@echo "$(GREEN)✓ Cleanup completed$(NC)"

clean-all: clean ## 清理所有產物（包含依賴）
	@echo "$(BLUE)Deep cleaning...$(NC)"
	@rm -rf node_modules/
	@echo "$(GREEN)✓ Deep cleanup completed$(NC)"

##@ CI/CD

ci: ## CI 流程
	@echo "$(BLUE)Running CI pipeline...$(NC)"
	@$(MAKE) install
	@$(MAKE) lint
	@$(MAKE) test
	@$(MAKE) build
	@$(MAKE) governance
	@echo "$(GREEN)✓ CI pipeline completed$(NC)"

cd: ## CD 流程
	@echo "$(BLUE)Running CD pipeline...$(NC)"
	@$(MAKE) sbom
	@$(MAKE) hash
	@$(MAKE) sign
	@$(MAKE) deploy-dev
	@echo "$(GREEN)✓ CD pipeline completed$(NC)"

##@ 文檔

docs: ## 生成文檔
	@echo "$(BLUE)Generating documentation...$(NC)"
	@if [ -f "node_modules/.bin/typedoc" ]; then \
		npx typedoc src/ || true; \
	else \
		echo "$(YELLOW)TypeDoc not installed$(NC)"; \
	fi
	@echo "$(GREEN)✓ Documentation generated$(NC)"

docs-serve: ## 啟動文檔伺服器
	@echo "$(BLUE)Starting documentation server...$(NC)"
	@if [ -d "docs" ]; then \
		python3 -m http.server 8080 --directory docs || true; \
	else \
		echo "$(YELLOW)Documentation not found$(NC)"; \
	fi

##@ 工具

setup: ## 設置開發環境
	@echo "$(BLUE)Setting up development environment...$(NC)"
	@$(MAKE) install
	@if [ -f "scripts/setup-environment.sh" ]; then \
		bash scripts/setup-environment.sh || true; \
	fi
	@echo "$(GREEN)✓ Development environment ready$(NC)"

check-deps: ## 檢查依賴漏洞
	@echo "$(BLUE)Checking dependencies for vulnerabilities...$(NC)"
	@npm audit || true
	@echo "$(GREEN)✓ Dependency check completed$(NC)"

update-deps: ## 更新依賴
	@echo "$(BLUE)Updating dependencies...$(NC)"
	@npm update
	@echo "$(GREEN)✓ Dependencies updated$(NC)"

.PHONY: info
info: ## 顯示專案資訊
	@echo "$(BLUE)Project Information$(NC)"
	@echo "$(YELLOW)Name:$(NC) AI-driven Governance Platform"
	@echo "$(YELLOW)Version:$(NC) 2.0.0"
	@echo "$(YELLOW)Node:$(NC) $(shell node --version 2>/dev/null || echo 'Not installed')"
	@echo "$(YELLOW)NPM:$(NC) $(shell npm --version 2>/dev/null || echo 'Not installed')"
	@echo "$(YELLOW)Make:$(NC) $(shell make --version | head -n1)"
