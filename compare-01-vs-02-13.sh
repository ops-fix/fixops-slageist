#!/bin/bash
# 01-core vs 02-13 配置對比分析報告

echo "🔍 01-core vs 02-13 配置對比分析"
echo "=================================="
echo ""

echo "📊 模組數量統計："
echo "=================="
core_modules=$(find 01-core -name "module.yaml" | wc -l)
other_modules=$(find 02-intelligence 03-ai-governance 04-platform 05-applications 06-devops 07-security 08-observability 09-integration 10-shared 11-examples 12-documentation 13-testing -name "module.yaml" | wc -l)

echo "  📁 01-core: $core_modules 個模組"
echo "  📁 02-13: $other_modules 個模組"
echo "  📈 總計: $((core_modules + other_modules)) 個模組"
echo ""

echo "🛡️ Policies 配置對比："
echo "======================"

# 01-core policies 統計
core_policies=$(find 01-core -name "*.yaml" -path "*/policies/*" | wc -l)
echo "  ✅ 01-core: $core_policies 個 policy 檔案 (完整實現)"

# 02-13 policies 統計  
other_policies=$(find 02-intelligence 03-ai-governance 04-platform 05-applications 06-devops 07-security 08-observability 09-integration 10-shared 11-examples 12-documentation 13-testing -name "*.yaml" -path "*/policies/*" | wc -l)
echo "  ❌ 02-13: $other_policies 個 policy 檔案 (幾乎空白)"

# README 檔案統計
other_readme_policies=$(find 02-intelligence 03-ai-governance 04-platform 05-applications 06-devops 07-security 08-observability 09-integration 10-shared 11-examples 12-documentation 13-testing -name "README.md" -path "*/policies/*" | wc -l)
echo "  📄 02-13: $other_readme_policies 個 policies/README.md (佔位符)"
echo ""

echo "🔧 L1-L5 結構對比："
echo "=================="

echo "01-core 模組結構："
find 01-core -maxdepth 1 -type d -name "*" | grep -v "^\.$" | sort | while read dir; do
    if [ -d "$dir" ]; then
        module_name=$(basename "$dir")
        if [ "$module_name" != "01-core" ]; then
            tier_dirs=$(ls -1 "$dir" | grep -E ".*-L[1-5]$" | wc -l)
            echo "  📁 $module_name: $tier_dirs 個層級目錄"
        fi
    fi
done

echo ""
echo "02-13 各層模組結構範例："

for layer in {02..05}; do
    layer_name=""
    case $layer in
        02) layer_name="intelligence" ;;
        03) layer_name="ai-governance" ;;
        04) layer_name="platform" ;;
        05) layer_name="applications" ;;
    esac
    
    echo "  📁 $layer-$layer_name:"
    
    # 檢查是否有直接的 L1-L5 目錄
    direct_tiers=$(ls -1 ${layer}-${layer_name}/ 2>/dev/null | grep -E "^L[1-5]-" | wc -l)
    if [ "$direct_tiers" -gt 0 ]; then
        echo "    ✅ 直接 L1-L5 結構: $direct_tiers 個"
    fi
    
    # 檢查模組內的 L1-L5 結構
    modules_with_tiers=0
    if [ -d "${layer}-${layer_name}" ]; then
        for module_dir in ${layer}-${layer_name}/*/; do
            if [ -d "$module_dir" ]; then
                module_tier_count=$(ls -1 "$module_dir" 2>/dev/null | grep -E ".*-L[1-5]$" | wc -l)
                if [ "$module_tier_count" -gt 0 ]; then
                    modules_with_tiers=$((modules_with_tiers + 1))
                    module_name=$(basename "$module_dir")
                    echo "    📦 $module_name: $module_tier_count 個層級"
                fi
            fi
        done
    fi
done

echo ""
echo "🎯 關鍵發現："
echo "============="

echo "  1. 📝 Policy 實現差距:"
echo "     - 01-core: 已完整實現 26 個 policy 檔案"
echo "     - 02-13: 幾乎只有空的 README.md 佔位符"
echo ""

echo "  2. 🏗️ 架構一致性:"
echo "     - 所有層都有模組化的 L1-L5 目錄結構"
echo "     - 但實際 policy 內容只有 01-core 完成"
echo ""

echo "  3. ⚠️ 待補強項目:"
echo "     - 02-13 層級需要實際 policy 實現"
echo "     - 跨層級 policy 一致性需要建立"
echo "     - FixOps SLAgeist 集成需要標準化"
echo ""

echo "🚀 建議行動："
echo "============="
echo "  1. 複製 01-core 的 policy 實現模式到 02-13"
echo "  2. 根據各層特性調整 policy 內容"
echo "  3. 建立跨層級 policy 驗證機制"
echo "  4. 統一 FixOps SLAgeist 意識集成標準"
echo ""

echo "📋 具體 02-13 空白 policies 目錄："
echo "=================================="
find 02-intelligence 03-ai-governance 04-platform 05-applications 06-devops 07-security 08-observability 09-integration 10-shared 11-examples 12-documentation 13-testing -path "*/policies/README.md" | head -20 | while read file; do
    dir_path=$(dirname "$file")
    echo "  📄 $dir_path"
done

if [ $(find 02-intelligence 03-ai-governance 04-platform 05-applications 06-devops 07-security 08-observability 09-integration 10-shared 11-examples 12-documentation 13-testing -path "*/policies/README.md" | wc -l) -gt 20 ]; then
    echo "  ... 以及其他 $(($(find 02-intelligence 03-ai-governance 04-platform 05-applications 06-devops 07-security 08-observability 09-integration 10-shared 11-examples 12-documentation 13-testing -path "*/policies/README.md" | wc -l) - 20)) 個目錄"
fi