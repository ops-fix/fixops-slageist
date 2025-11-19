#!/usr/bin/env bash
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "1) kustomize build --load-restrictor=LoadRestrictionsNone ."
if ! command -v kustomize >/dev/null 2>&1; then
  echo "kustomize 未安裝，請先安裝 kustomize"
  exit 1
fi
kustomize build "${HERE}" > "${HERE}/.kustomize-output.yaml"

echo "2) yamllint 檢查"
if command -v yamllint >/dev/null 2>&1; then
  yamllint -c "${HERE}/.yamllint.yaml" "${HERE}/.kustomize-output.yaml"
else
  echo "yamllint 並未安裝，跳過 yamllint（建議在 CI 中安裝）"
fi

echo "3) kubeval 檢查（可選）"
if command -v kubeval >/dev/null 2>&1; then
  kubeval --ignore-missing-schemas --kubernetes-version=\"1.24.0\" "${HERE}/.kustomize-output.yaml"
else
  echo "kubeval 並未安裝，跳過 kubeval（建議在 CI 中安裝）"
fi

echo "驗證完成，輸出檔案： ${HERE}/.kustomize-output.yaml"
