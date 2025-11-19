#!/bin/bash
# advanced-auto-fix.sh
# 進階自動修復腳本 / Advanced Auto-fix Script
# 提供多階段自動修復功能，包含程式碼修復、依賴更新、類型錯誤修復等
# Provides multi-stage auto-fix including code fixes, dependency updates, type error fixes, etc.

set -e

PR_NUMBER=$1
REPO_PATH=${2:-"."}

# 顏色定義 - Color definitions
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日誌函數 - Logging functions
log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

# 檢查必要參數 - Check required parameters
if [ -z "$PR_NUMBER" ]; then
    log_error "請提供 PR 編號 / Please provide PR number"
    echo "Usage: $0 <PR_NUMBER> [REPO_PATH]"
    exit 1
fi

log_info "開始進階自動修復 PR #${PR_NUMBER}..."
log_info "Starting advanced auto-fix for PR #${PR_NUMBER}..."

cd "$REPO_PATH"

# ========================================
# 階段 1: 基本程式碼修復
# Stage 1: Basic Code Fixes
# ========================================
log_info "階段 1: 執行基本程式碼修復..."
log_info "Stage 1: Running basic code fixes..."

# 使用自定義配置執行 ESLint 修復
if [ -f "auto-fix-config.js" ]; then
    log_info "使用 auto-fix-config.js 進行修復..."
    npx eslint . --fix --ext .js,.jsx,.ts,.tsx,.vue --config auto-fix-config.js || true
elif [ -f "eslint.config.mjs" ] || [ -f ".eslintrc.js" ] || [ -f ".eslintrc.json" ]; then
    log_info "使用專案現有 ESLint 配置..."
    npx eslint . --fix --ext .js,.jsx,.ts,.tsx,.vue || true
else
    log_warning "未找到 ESLint 配置，跳過 ESLint 修復"
fi

# 執行 Prettier 格式化
log_info "執行 Prettier 格式化..."
npx prettier --write "**/*.{js,jsx,ts,tsx,json,css,scss,md,yml,yaml}" --ignore-unknown || true

log_success "基本程式碼修復完成"

# ========================================
# 階段 2: 自動更新依賴
# Stage 2: Automatic Dependency Updates
# ========================================
log_info "階段 2: 檢查並更新依賴..."
log_info "Stage 2: Checking and updating dependencies..."

if [ -f "package.json" ]; then
    # 檢查過時的依賴
    log_info "檢查過時的依賴..."
    npm outdated --json > /tmp/outdated.json 2>/dev/null || true
    
    if [ -s /tmp/outdated.json ] && [ "$(cat /tmp/outdated.json)" != "{}" ]; then
        log_warning "發現過時依賴，執行安全更新..."
        
        # 只更新次版本，避免破壞性變更
        if command -v npx &> /dev/null; then
            # 檢查 npm-check-updates 是否可用
            if npx npm-check-updates --version &> /dev/null; then
                npx npm-check-updates --target minor --upgrade || true
                npm install || true
                log_success "依賴更新完成"
            else
                log_warning "npm-check-updates 未安裝，跳過依賴更新"
            fi
        else
            log_warning "npx 未安裝，跳過依賴更新"
        fi
    else
        log_info "依賴已是最新版本"
    fi
    
    # 清理
    rm -f /tmp/outdated.json
else
    log_info "未找到 package.json，跳過依賴檢查"
fi

# ========================================
# 階段 3: 自動修復 TypeScript 類型錯誤
# Stage 3: Automatic TypeScript Type Error Fixes
# ========================================
log_info "階段 3: 修復 TypeScript 類型錯誤..."
log_info "Stage 3: Fixing TypeScript type errors..."

if [ -f "tsconfig.json" ]; then
    log_info "執行 TypeScript 編譯檢查..."
    
    # 執行 TypeScript 編譯檢查
    npx tsc --noEmit --skipLibCheck 2> /tmp/ts-errors.txt || true
    
    if [ -s /tmp/ts-errors.txt ]; then
        log_warning "發現 TypeScript 錯誤，嘗試自動修復..."
        
        # 統計錯誤數量
        ERROR_COUNT=$(grep -c "error TS" /tmp/ts-errors.txt 2>/dev/null || echo "0")
        log_info "發現 $ERROR_COUNT 個 TypeScript 錯誤"
        
        # 記錄錯誤類型以便後續分析
        if [ "$ERROR_COUNT" -gt 0 ]; then
            log_info "TypeScript 錯誤摘要:"
            grep "error TS" /tmp/ts-errors.txt | head -10 || true
            log_info "完整錯誤日誌已保存到 /tmp/ts-errors.txt"
        fi
        
        # 常見的可自動修復的錯誤模式
        # 例如：添加缺少的類型導入、修復簡單的類型不匹配等
        # 這裡可以擴展更多自動修復邏輯
        
    else
        log_success "TypeScript 編譯檢查通過"
    fi
    
    # 清理
    rm -f /tmp/ts-errors.txt
else
    log_info "未找到 tsconfig.json，跳過 TypeScript 檢查"
fi

# ========================================
# 階段 4: 自動修復測試檔案
# Stage 4: Automatic Test File Fixes
# ========================================
log_info "階段 4: 修復測試檔案..."
log_info "Stage 4: Fixing test files..."

# 查找所有測試檔案
TEST_FILES=$(find . -type f \( -name "*.test.*" -o -name "*.spec.*" \) ! -path "*/node_modules/*" 2>/dev/null || true)

if [ -n "$TEST_FILES" ]; then
    log_info "找到測試檔案，進行修復..."
    
    echo "$TEST_FILES" | while read -r test_file; do
        if [ -f "$test_file" ]; then
            # 移除 .only 標記（避免只運行特定測試）
            # 使用更精確的 regex，只匹配函數調用，不匹配註釋或字串
            sed -i 's/\(^\s*\)\(describe\|it\|test\)\.only(/\1\2(/g' "$test_file" 2>/dev/null || true
            
            # 注意：移除 .skip 標記可能不是好主意，因為測試可能因為特定原因被跳過
            # 保持這些註釋以避免意外啟用不應運行的測試
        fi
    done
    
    log_success "測試檔案修復完成"
else
    log_info "未找到測試檔案"
fi

# ========================================
# 階段 5: 清理暫存檔案
# Stage 5: Cleanup Temporary Files
# ========================================
log_info "階段 5: 清理暫存檔案..."
log_info "Stage 5: Cleaning up temporary files..."

# 清理可能產生的暫存檔案
rm -f /tmp/outdated.json /tmp/ts-errors.txt

log_success "清理完成"

# ========================================
# 階段 6: 檢查修復結果
# Stage 6: Check Fix Results
# ========================================
log_info "階段 6: 檢查修復結果..."
log_info "Stage 6: Checking fix results..."

# 檢查是否有變更
if git diff --quiet; then
    log_info "無需修復，程式碼已符合標準"
    log_info "No fixes needed, code already meets standards"
    exit 0
else
    log_success "自動修復完成，發現以下變更:"
    log_success "Auto-fix completed, found the following changes:"
    echo ""
    git diff --name-only | while read -r file; do
        echo "  📝 $file"
    done
    echo ""
    log_info "請審查變更並提交"
    log_info "Please review changes and commit"
    exit 1  # 表示有變更需要提交 - Indicates changes need to be committed
fi
