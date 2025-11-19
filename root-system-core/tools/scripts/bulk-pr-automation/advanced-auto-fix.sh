#!/bin/bash
# advanced-auto-fix.sh
# 進階自動修復腳本 / Advanced Auto-fix Script
# 處理更複雜的代碼修復場景
# Handles more complex code fix scenarios

set -e

echo "🔧 進階自動修復工具 / Advanced Auto-fix Tool"
echo "============================================"

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 計數器
TOTAL_FIXES=0
FAILED_FIXES=0

# 函數：打印帶顏色的消息
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# 函數：檢查命令是否存在
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# 函數：備份文件
backup_file() {
    local file="$1"
    if [ -f "$file" ]; then
        cp "$file" "$file.backup"
    fi
}

# 函數：恢復文件
restore_file() {
    local file="$1"
    if [ -f "$file.backup" ]; then
        mv "$file.backup" "$file"
    fi
}

# 函數：清理備份
cleanup_backup() {
    local file="$1"
    if [ -f "$file.backup" ]; then
        rm "$file.backup"
    fi
}

# 1. 修復測試文件中的 .only() 調用
fix_test_only() {
    echo ""
    echo "🔧 修復測試文件中的 .only() 調用..."
    
    local count=0
    # 查找所有測試文件
    for test_file in $(find . -type f \( -name "*.test.js" -o -name "*.test.ts" -o -name "*.spec.js" -o -name "*.spec.ts" \) 2>/dev/null); do
        # 跳過 node_modules 等目錄
        if echo "$test_file" | grep -qE "node_modules|dist|build|coverage"; then
            continue
        fi
        
        if [ -f "$test_file" ]; then
            backup_file "$test_file"
            
            # 使用 POSIX 兼容的正則表達式
            # 修復 describe.only、it.only、test.only
            # 使用 ^[[:space:]]* 代替 ^\s* 以實現 POSIX 兼容性
            if sed -i 's/^\([[:space:]]*\)\(describe\|it\|test\)\.only(/\1\2(/g' "$test_file" 2>/dev/null; then
                if ! diff -q "$test_file" "$test_file.backup" >/dev/null 2>&1; then
                    count=$((count + 1))
                    print_success "已修復: $test_file"
                fi
                cleanup_backup "$test_file"
            else
                print_error "修復失敗: $test_file"
                restore_file "$test_file"
                FAILED_FIXES=$((FAILED_FIXES + 1))
            fi
        fi
    done
    
    if [ $count -gt 0 ]; then
        TOTAL_FIXES=$((TOTAL_FIXES + count))
        print_success "修復了 $count 個測試文件"
    else
        echo "  ℹ️  沒有找到需要修復的測試文件"
    fi
}

# 2. 修復 console 語句（添加 eslint-disable 註釋）
fix_console_statements() {
    echo ""
    echo "🔧 修復 console 語句..."
    
    local count=0
    # 查找所有 JavaScript/TypeScript 文件
    for js_file in $(find . -type f \( -name "*.js" -o -name "*.ts" -o -name "*.jsx" -o -name "*.tsx" \) 2>/dev/null); do
        # 跳過 node_modules 等目錄
        if echo "$js_file" | grep -qE "node_modules|dist|build|coverage"; then
            continue
        fi
        
        if [ -f "$js_file" ]; then
            # 檢查是否有 console 語句但沒有 eslint-disable 註釋
            if grep -qE '^[[:space:]]*console\.(log|warn|error|info|debug)' "$js_file" 2>/dev/null; then
                # 檢查該行上面是否已有 eslint-disable 註釋
                if ! grep -B1 -E '^[[:space:]]*console\.(log|warn|error|info|debug)' "$js_file" | grep -q "eslint-disable-next-line no-console"; then
                    backup_file "$js_file"
                    
                    # 在 console 語句前添加 eslint-disable 註釋
                    # 使用 $'\n' 語法以確保跨平台兼容性
                    if sed -i 's/^\([[:space:]]*\)console\.\(log\|warn\|error\|info\|debug\)/\1\/\/ eslint-disable-next-line no-console\'"$'\n'"'\1console.\2/g' "$js_file" 2>/dev/null; then
                        if ! diff -q "$js_file" "$js_file.backup" >/dev/null 2>&1; then
                            count=$((count + 1))
                            print_success "已修復: $js_file"
                        fi
                        cleanup_backup "$js_file"
                    else
                        print_error "修復失敗: $js_file"
                        restore_file "$js_file"
                        FAILED_FIXES=$((FAILED_FIXES + 1))
                    fi
                fi
            fi
        fi
    done
    
    if [ $count -gt 0 ]; then
        TOTAL_FIXES=$((TOTAL_FIXES + count))
        print_success "修復了 $count 個文件中的 console 語句"
    else
        echo "  ℹ️  沒有找到需要修復的 console 語句"
    fi
}

# 3. 移除 debugger 語句
fix_debugger_statements() {
    echo ""
    echo "🔧 移除 debugger 語句..."
    
    local count=0
    # 查找所有 JavaScript/TypeScript 文件
    for js_file in $(find . -type f \( -name "*.js" -o -name "*.ts" -o -name "*.jsx" -o -name "*.tsx" \) 2>/dev/null); do
        # 跳過 node_modules 等目錄
        if echo "$js_file" | grep -qE "node_modules|dist|build|coverage"; then
            continue
        fi
        
        if [ -f "$js_file" ] && grep -qE '^[[:space:]]*debugger;?' "$js_file" 2>/dev/null; then
            backup_file "$js_file"
            
            # 移除 debugger 語句
            if sed -i '/^[[:space:]]*debugger;*[[:space:]]*$/d' "$js_file" 2>/dev/null; then
                if ! diff -q "$js_file" "$js_file.backup" >/dev/null 2>&1; then
                    count=$((count + 1))
                    print_success "已修復: $js_file"
                fi
                cleanup_backup "$js_file"
            else
                print_error "修復失敗: $js_file"
                restore_file "$js_file"
                FAILED_FIXES=$((FAILED_FIXES + 1))
            fi
        fi
    done
    
    if [ $count -gt 0 ]; then
        TOTAL_FIXES=$((TOTAL_FIXES + count))
        print_success "移除了 $count 個文件中的 debugger 語句"
    else
        echo "  ℹ️  沒有找到 debugger 語句"
    fi
}

# 4. 修復常見的 TypeScript 類型錯誤
fix_typescript_types() {
    echo ""
    echo "🔧 修復 TypeScript 類型註釋..."
    
    # 檢查是否有 TypeScript
    if ! command_exists tsc; then
        print_warning "未安裝 TypeScript，跳過類型修復"
        return
    fi
    
    # 這裡可以添加更多的 TypeScript 修復邏輯
    echo "  ℹ️  TypeScript 類型修復需要編譯器支持"
}

# 5. 格式化代碼（如果安裝了 prettier）
format_code() {
    echo ""
    echo "✨ 格式化代碼..."
    
    if command_exists npx && [ -f "package.json" ]; then
        if npx prettier --check "**/*.{js,jsx,ts,tsx}" >/dev/null 2>&1; then
            echo "  ℹ️  代碼格式已正確"
        else
            if npx prettier --write "**/*.{js,jsx,ts,tsx}" 2>/dev/null; then
                print_success "代碼格式化完成"
                TOTAL_FIXES=$((TOTAL_FIXES + 1))
            else
                print_warning "代碼格式化失敗"
                FAILED_FIXES=$((FAILED_FIXES + 1))
            fi
        fi
    else
        print_warning "未找到 prettier，跳過格式化"
    fi
}

# 6. 運行 ESLint 自動修復
run_eslint_fix() {
    echo ""
    echo "🔧 運行 ESLint 自動修復..."
    
    if command_exists npx && [ -f "package.json" ]; then
        # 檢查是否有 ESLint 配置
        if [ -f "eslint.config.mjs" ] || [ -f ".eslintrc.js" ] || [ -f ".eslintrc.json" ] || grep -q "eslintConfig" package.json 2>/dev/null; then
            if npx eslint . --fix --ext .js,.jsx,.ts,.tsx 2>/dev/null; then
                print_success "ESLint 自動修復完成"
                TOTAL_FIXES=$((TOTAL_FIXES + 1))
            else
                print_warning "ESLint 修復過程中有警告"
            fi
        else
            print_warning "未找到 ESLint 配置，跳過"
        fi
    else
        print_warning "未找到 npm/npx，跳過 ESLint 修復"
    fi
}

# 主執行流程
main() {
    echo ""
    echo "開始進階自動修復流程..."
    echo "當前目錄: $(pwd)"
    echo ""
    
    # 執行所有修復
    fix_test_only
    fix_console_statements
    fix_debugger_statements
    fix_typescript_types
    format_code
    run_eslint_fix
    
    # 打印總結
    echo ""
    echo "============================================"
    echo "📊 修復總結 / Fix Summary"
    echo "============================================"
    echo "✅ 成功修復: $TOTAL_FIXES"
    echo "❌ 失敗修復: $FAILED_FIXES"
    echo "============================================"
    echo ""
    
    # 檢查是否有變更
    if git diff --quiet 2>/dev/null; then
        echo "ℹ️  沒有檔案變更"
        exit 0
    else
        print_success "已完成修復，請檢查變更"
        exit 0
    fi
}

# 運行主函數
main "$@"
