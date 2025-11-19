# 貢獻與命名規範 (Namespace foundation configs)

目標：維持該目錄內 K8s 資源檔案一致、可驗證、可在 CI 自動化檢查。

命名規則

- 檔名格式：NN-kind-description.yaml
  - NN：兩位數字前綴（例如 00、10、20），決定 kustomize 中資源列舉順序
  - kind：資源主要類型（namespace, resourcequota, limitrange, networkpolicy ...）
  - description：可選，補充說明
- 範例：
  - 00-namespace.yaml
  - 10-resourcequota.yaml
  - 20-limitrange.yaml
  - 30-networkpolicy-deny-all.yaml

PR 檢查清單（在提交 PR 前請確認）

- [ ] 檔名符合 NN-kind-description 規範
- [ ] 執行 ./ci-validate.sh 並確認沒有錯誤（或在 CI pipeline 中驗證）
- [ ] README.md 或 KB.md 有需要的更新（若行為/預設值改變）
- [ ] 新增的 schema 或範例放入 schemas/ 或 examples/

本地驗證

- 安裝 kustomize, yamllint, kubeval（建議）
- 執行：./ci-validate.sh
