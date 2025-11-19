# Namespace foundation configs

目錄說明

- 00-\*.yaml：namespace 與最基本資源
- 10-\*.yaml：quota、限制類設定
- 20-\*.yaml：resource limits / limitrange
- 30-\*.yaml：networkpolicy 相關
- kustomization.yaml：匯總並控制資源順序
- namespace-indexer.py：檔案 indexer / 產生器（如果需要自動化更新）
- docs/, examples/, schemas/, tests/：輔助資源

快速使用

- 檢視 kustomize build 的結果：
  - kustomize build . | less
- 直接 apply（請在有權限的環境中操作）：
  - kubectl apply -k .

本地驗證（推薦）

- ./ci-validate.sh

命名與變更建議

- 請遵循 CONTRIBUTING.md 所述的檔名規則與 PR checklist
- 所有變更應包含測試或範例（若影響使用方式）
