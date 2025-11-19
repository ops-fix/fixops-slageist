#!/bin/bash
# 檢查 01-core 所有模組的 policies 配置

echo "🔍 檢查 01-core 模組 Policies 配置..."
echo "======================================="

CORE_MODULES=("identity" "eventing" "lifecycle" "contracts" "metadata-schemas")
TIERS=("L1" "L2" "L3" "L4" "L5")

total_policies=0
total_missing=0

for module in "${CORE_MODULES[@]}"; do
    echo ""
    echo "📁 01-core/$module/"
    
    module_policies=0
    module_missing=0
    
    for tier in "${TIERS[@]}"; do
        policy_dir="01-core/$module/$module-$tier/manifests/policies"
        
        if [ -d "$policy_dir" ]; then
            policy_count=$(find "$policy_dir" -name "*.yaml" -o -name "*.yml" | wc -l)
            
            if [ "$policy_count" -gt 0 ]; then
                echo "  ✅ $tier: $policy_count 個 policy 檔案"
                module_policies=$((module_policies + policy_count))
                total_policies=$((total_policies + policy_count))
                
                # 列出具體檔案
                find "$policy_dir" -name "*.yaml" -o -name "*.yml" | while read file; do
                    filename=$(basename "$file")
                    filesize=$(wc -l < "$file")
                    echo "     📄 $filename ($filesize 行)"
                done
            else
                echo "  ❌ $tier: 目錄存在但無 policy 檔案"
                module_missing=$((module_missing + 1))
                total_missing=$((total_missing + 1))
            fi
        else
            if [ -d "01-core/$module/$module-$tier" ]; then
                echo "  ❌ $tier: 缺少 policies 目錄"
                module_missing=$((module_missing + 1))
                total_missing=$((total_missing + 1))
            else
                echo "  ⚪ $tier: tier 目錄不存在"
            fi
        fi
    done
    
    echo "  📊 模組總計: $module_policies 個 policies, $module_missing 個缺失"
done

echo ""
echo "🎯 總結："
echo "========"
echo "  - 總 policy 檔案數: $total_policies"
echo "  - 缺失的 policy 配置: $total_missing"
echo ""

if [ "$total_missing" -eq 0 ]; then
    echo "🎉 所有 01-core 模組都已配置 policies！"
else
    echo "⚠️  還有 $total_missing 個配置需要補充"
fi

echo ""
echo "🔧 Policy 類型分析："
echo "==================="

echo "L1 policies (基礎驗證):"
find 01-core/*/manifests/policies -name "*L1*" -o -path "*/L1/manifests/policies/*" 2>/dev/null | wc -l | xargs -I {} echo "  - {} 個檔案"

echo "L2 policies (Kubernetes 集成):"
find 01-core/*/manifests/policies -name "*L2*" -o -path "*/L2/manifests/policies/*" 2>/dev/null | wc -l | xargs -I {} echo "  - {} 個檔案"

echo "L3+ policies (企業級治理):"
find 01-core/*/manifests/policies -name "*L[3-5]*" -o -path "*/L[3-5]/manifests/policies/*" 2>/dev/null | wc -l | xargs -I {} echo "  - {} 個檔案"

echo ""
echo "📝 Policy 內容驗證："
echo "=================="

policy_files=$(find 01-core/*/manifests/policies -name "*.yaml" -o -name "*.yml" 2>/dev/null)
if [ -n "$policy_files" ]; then
    echo "$policy_files" | while read file; do
        echo "檢查: $file"
        
        # 檢查是否包含 Gatekeeper ConstraintTemplate
        if grep -q "kind: ConstraintTemplate" "$file" 2>/dev/null; then
            echo "  ✅ 包含 Gatekeeper ConstraintTemplate"
        fi
        
        # 檢查是否包含 Kyverno policies
        if grep -q "apiVersion: kyverno.io" "$file" 2>/dev/null; then
            echo "  ✅ 包含 Kyverno policies"
        fi
        
        # 檢查是否包含 OPA Rego 代碼
        if grep -q "rego:" "$file" 2>/dev/null; then
            echo "  ✅ 包含 OPA Rego 規則"
        fi
        
        # 檢查檔案行數
        lines=$(wc -l < "$file")
        if [ "$lines" -lt 10 ]; then
            echo "  ⚠️  檔案較小 ($lines 行) - 可能需要更多內容"
        else
            echo "  ✅ 檔案大小適中 ($lines 行)"
        fi
    done
else
    echo "⚠️  未找到任何 policy 檔案"
fi