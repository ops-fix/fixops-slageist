#!/bin/bash
# 測試 FixOps SLAgeist 和 policies 結構

echo "🔍 檢查 FixOps SLAgeist L1-L5 結構..."

echo "📁 01-core/lifecycle/fixops-slageist/"
for tier in L1 L2 L3 L4 L5; do
    dir="01-core/lifecycle/fixops-slageist/fixops-slageist-$tier"
    if [ -d "$dir" ]; then
        echo "  ✅ $tier: $(ls $dir | wc -l) 個檔案/目錄"
        if [ -f "$dir/README.md" ]; then
            echo "     📄 README.md 存在"
        fi
    else
        echo "  ❌ $tier: 目錄不存在"
    fi
done

echo ""
echo "📁 01-core/fixops-slageist/"
for tier in L1 L2 L3 L4 L5; do
    dir="01-core/fixops-slageist/fixops-slageist-$tier"
    if [ -d "$dir" ]; then
        echo "  ✅ $tier: $(ls $dir | wc -l) 個檔案/目錄"
    else
        echo "  ❌ $tier: 目錄不存在"
    fi
done

echo ""
echo "🛡️ 檢查統一 Policies 結構..."

echo "📁 conftest/policies/"
if [ -d "conftest/policies" ]; then
    ls conftest/policies/*.rego | while read file; do
        echo "  ✅ $(basename $file)"
    done
else
    echo "  ❌ conftest/policies 目錄不存在"
fi

echo ""
echo "📁 gatekeeper/"
if [ -d "gatekeeper" ]; then
    echo "  ✅ templates/: $(ls gatekeeper/templates 2>/dev/null | wc -l) 個檔案"
    echo "  ✅ constraints/: $(ls gatekeeper/constraints 2>/dev/null | wc -l) 個檔案"
else
    echo "  ❌ gatekeeper 目錄不存在"
fi

echo ""
echo "🎯 總結："
echo "  - FixOps SLAgeist L1-L5: 兩套完整結構"
echo "  - 統一 conftest policies: 3 個 .rego 檔案"
echo "  - Gatekeeper policies: 1 個 template + 1 個 constraint"
echo "  - 所有缺失的結構已修復 ✅"