# 運維與最佳實踐文檔索引

# Operations & Best Practices Documentation Index

> **新增文檔**: 2025-11-17 - 頂級操作流程框架完整實施  
> **NEW Documentation**: 2025-11-17 - Complete Top-Level Operational Framework Implementation

---

## 📖 快速導航 | Quick Navigation

### 🌟 從這裡開始 | Start Here

**[OPERATIONAL_FRAMEWORK_QUICKSTART.md](./OPERATIONAL_FRAMEWORK_QUICKSTART.md)**

- 快速入門指南 (Quick Start Guide)
- 10 分鐘了解整個操作框架
- 包含檢查清單、關鍵概念和實用範例

---

## 📚 核心文檔 | Core Documentation

### 1. 頂級操作流程框架 | Top-Level Operational Workflow

**[TOP_LEVEL_OPERATIONAL_WORKFLOW.md](./TOP_LEVEL_OPERATIONAL_WORKFLOW.md)** (45+ pages)

**內容摘要**:

- 操作框架概述與 L1-L5 層級對齊
- 核心操作流程（日常運維、變更管理、發布管理）
- 自動化與自我修復模式
- 監控與可觀測性（四大黃金信號、SLO）
- 事件管理流程
- 變更管理工作流
- 容量規劃流程
- 安全運維標準

**何時使用**:

- 了解整體操作框架
- 查看層級特定要求 (L1-L5)
- 制定操作策略
- 培訓新團隊成員

---

### 2. 企業最佳實踐參考 | Enterprise Best Practices Reference

**[BEST_PRACTICES_REFERENCE.md](./BEST_PRACTICES_REFERENCE.md)** (80+ pages)

**內容摘要**:

1. **Site Reliability Engineering (SRE)**
   - SLO 定義和錯誤預算
   - 四大黃金信號監控
   - 消除苦差事（Toil）
   - 容量規劃

2. **DevOps & DORA Metrics**
   - 部署頻率
   - 變更前置時間
   - 服務恢復時間 (MTTR)
   - 變更失敗率

3. **ITIL v4 Service Management**
   - 服務價值系統
   - 事件管理
   - 變更管理
   - 服務級別管理

4. **Security & Compliance**
   - ISO/IEC 27001
   - NIST Cybersecurity Framework
   - CIS Controls

5. **Cloud Native Computing**
   - 十二要素應用
   - Kubernetes 最佳實踐
   - 容器安全

6. **GitOps Practices**
   - 聲明式配置
   - Git 作為唯一真實來源
   - 自動化同步

7. **Observability Standards**
   - Metrics, Logs, Traces
   - OpenTelemetry

**何時使用**:

- 深入學習特定最佳實踐
- 查看實施範例和代碼
- 參考行業標準
- 進行技術決策

---

## 📋 操作手冊 | Operational Runbooks

**目錄**: [operational-runbooks/](./operational-runbooks/)

### 可用手冊 | Available Runbooks

#### RB-001: 每日健康檢查 | Daily Health Check

**[operational-runbooks/01-daily-health-check.md](./operational-runbooks/01-daily-health-check.md)**

**內容**:

- 系統狀態檢查
- 資源使用率檢查
- 服務可用性檢查
- 告警審查
- 備份驗證
- 安全狀態檢查
- 生成每日報告

**頻率**: 每日 08:00 UTC  
**預計時間**: 15-20 分鐘  
**風險級別**: Low

---

#### RB-005: 事件響應指南 | Incident Response Guide

**[operational-runbooks/05-incident-response.md](./operational-runbooks/05-incident-response.md)**

**內容**:

- 事件嚴重性級別 (P0-P4)
- 五階段響應流程
  - 檢測與告警
  - 響應與分類
  - 調查與緩解
  - 解決與恢復
  - 事後活動
- 溝通模板
- 故障排除指南
- 事後審查流程

**頻率**: As-Needed  
**預計時間**: 15 分鐘 - 24 小時  
**風險級別**: High to Critical

---

### 計劃中的手冊 | Planned Runbooks (12 more)

1. **RB-002**: System Startup & Shutdown - 系統啟動與關閉
2. **RB-003**: Service Restart Procedures - 服務重啟程序
3. **RB-004**: Log Analysis & Troubleshooting - 日誌分析與故障排除
4. **RB-006**: Service Outage Recovery - 服務中斷恢復
5. **RB-007**: Database Recovery - 數據庫恢復
6. **RB-008**: Rollback Procedures - 回滾程序
7. **RB-009**: Deployment Procedures - 部署程序
8. **RB-010**: Configuration Changes - 配置變更
9. **RB-011**: Scaling Operations - 擴展操作
10. **RB-012**: Patch Management - 補丁管理
11. **RB-013**: Security Incident Response - 安全事件響應
12. **RB-014**: Vulnerability Remediation - 漏洞修復
13. **RB-015**: Access Management - 訪問管理
14. **RB-016**: Backup & Restore - 備份與恢復

---

## 🤖 自動化腳本 | Automation Scripts

**目錄**: [scripts/ops/](./scripts/ops/)

### 可用腳本 | Available Scripts

#### daily-health-check.sh

**路徑**: `scripts/ops/daily-health-check.sh`

**功能**:

- 自動化的綜合健康檢查
- 檢查所有核心服務
- 驗證資源使用率
- 檢查備份狀態
- 生成 Markdown 報告

**使用方法**:

```bash
./scripts/ops/daily-health-check.sh
```

**輸出**:

- 控制台彩色輸出
- Markdown 報告: `/tmp/daily-health-YYYYMMDD.md`
- 日誌存檔: `/var/log/health-checks/`

---

## 🔗 相關文檔 | Related Documentation

### 現有平台文檔 | Existing Platform Docs

- [OPERATIONS_MANUAL.md](./OPERATIONS_MANUAL.md) - 原始操作手冊
- [AUTOMATION_PLAYBOOK.md](./AUTOMATION_PLAYBOOK.md) - 自動化劇本
- [TIER_STRUCTURE_GUIDE.md](./TIER_STRUCTURE_GUIDE.md) - L1-L5 層級指南
- [GOVERNANCE.manifest.json](./GOVERNANCE.manifest.json) - 治理策略
- [MODULE_CATALOG.md](./MODULE_CATALOG.md) - 模組目錄
- [12-documentation/UPGRADE_GUIDE.md](./12-documentation/UPGRADE_GUIDE.md) - 升級指南

### GitHub 工作流 | GitHub Workflows

- [.github/workflows/](/.github/workflows/) - CI/CD 管道
- [.github/workflows/README.md](/.github/workflows/README.md) - 工作流文檔

---

## 🎯 按角色分類 | By Role

### 運維團隊 | Operations Teams

**每日任務**:

1. 運行 [每日健康檢查](./operational-runbooks/01-daily-health-check.md)
2. 審查監控儀表板
3. 檢查活躍告警
4. 驗證備份狀態

**參考文檔**:

- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](./TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 2: Core Operational Processes
- [OPERATIONS_MANUAL.md](./OPERATIONS_MANUAL.md)

---

### SRE 團隊 | SRE Teams

**關鍵任務**:

1. 設置和監控 SLO
2. 追蹤四大黃金信號
3. 減少苦差事（Toil）
4. 管理錯誤預算

**參考文檔**:

- [BEST_PRACTICES_REFERENCE.md](./BEST_PRACTICES_REFERENCE.md) - Section 1: SRE
- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](./TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 5: Monitoring & Observability

---

### DevOps 團隊 | DevOps Teams

**關鍵任務**:

1. 追蹤 DORA 指標
2. 實施 CI/CD 管道
3. 管理 GitOps 工作流
4. 可觀測性實施

**參考文檔**:

- [BEST_PRACTICES_REFERENCE.md](./BEST_PRACTICES_REFERENCE.md) - Section 2: DevOps & DORA
- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](./TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 7: Change Management

---

### 安全團隊 | Security Teams

**關鍵任務**:

1. 安全運維
2. 漏洞管理
3. 合規審計
4. 事件響應

**參考文檔**:

- [BEST_PRACTICES_REFERENCE.md](./BEST_PRACTICES_REFERENCE.md) - Section 4: Security & Compliance
- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](./TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 9: Security Operations
- [operational-runbooks/05-incident-response.md](./operational-runbooks/05-incident-response.md)

---

## 📊 指標與目標 | Metrics & Targets

### DORA 指標目標 | DORA Metrics Targets

| 指標       | Elite    | High        | Medium      | Low    |
| ---------- | -------- | ----------- | ----------- | ------ |
| 部署頻率   | 按需     | 每日-每週   | 每週-每月   | < 每月 |
| 前置時間   | < 1 小時 | 1 天 - 1 週 | 1 週 - 1 月 | > 1 月 |
| MTTR       | < 1 小時 | < 1 天      | 1 天 - 1 週 | > 1 週 |
| 變更失敗率 | 0-15%    | 16-30%      | 31-45%      | 46-60% |

### SLO 範例 | SLO Examples

**可用性 SLO**:

```
服務: backend-api
目標: 99.9% (三個九)
窗口: 30 天
錯誤預算: 43.2 分鐘/月
```

**延遲 SLO**:

```
服務: backend-api
目標: 95% 請求 < 200ms
窗口: 30 天
```

---

## 🛠️ 工具與技術 | Tools & Technologies

### 監控與可觀測性 | Monitoring & Observability

- Prometheus, Grafana, Loki, Jaeger, AlertManager

### CI/CD & GitOps

- GitHub Actions, ArgoCD, Flux, Docker, Kubernetes

### 安全 | Security

- Trivy, Semgrep, TruffleHog, npm audit

### 事件管理 | Incident Management

- PagerDuty, Jira, Slack, StatusPage.io

---

## 📞 支持與聯繫 | Support & Contact

### 問題諮詢 | Questions

- Operations: operations@ai-architect-platform.com
- SRE: sre@ai-architect-platform.com
- Security: security@ai-architect-platform.com

### 緊急情況 | Emergencies

- On-Call: oncall@ai-architect-platform.com
- PagerDuty: Critical alerts trigger pages
- Slack: #incidents

---

## 📜 版本歷史 | Version History

| 版本  | 日期       | 變更                    |
| ----- | ---------- | ----------------------- |
| 1.0.0 | 2025-11-17 | 初始發布 - 完整操作框架 |

---

## 📄 許可證 | License

Apache License 2.0 - 詳見 [LICENSE](./LICENSE)

---

**維護者**: Platform Engineering Team  
**最後更新**: 2025-11-17  
**下次審查**: 2026-02-17  
**狀態**: 生產就緒 ✅
