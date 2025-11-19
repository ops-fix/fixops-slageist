# L4-Operations (運維層)

## 概述

監控、告警和運維自動化，確保系統穩定性和可靠性。

## 職責

- 系統監控
- 告警管理
- 事件響應
- 災難恢復
- 容量規劃
- 運維自動化

## 子目錄

### monitoring/

監控配置

- Prometheus 規則
- Grafana 儀表板
- 指標定義
- SLO/SLI 配置

### alerting/

告警系統

- AlertManager 配置
- 告警路由
- 升級策略
- 靜默規則

### incident-response/

事件響應

- 事件響應流程
- Runbook
- 緊急聯繫人
- 事後分析模板

### disaster-recovery/

災難恢復

- 備份策略
- 恢復流程
- RTO/RPO 定義
- 災難演練計劃

### capacity-planning/

容量規劃

- 資源使用分析
- 增長預測
- 擴容計劃

### automation-scripts/

自動化腳本

- 日常運維腳本
- 故障自愈腳本
- 批處理任務

### sre-runbooks/

SRE 運維手冊

- 故障排查指南
- 常見問題處理
- 操作標準流程

## 監控指標

### 黃金信號

1. **延遲 (Latency)**: 請求響應時間
2. **流量 (Traffic)**: 每秒請求數
3. **錯誤 (Errors)**: 錯誤率
4. **飽和度 (Saturation)**: 資源使用率

### SLO 示例

```yaml
service: auth-service
slo:
  availability: 99.9%
  latency_p99: 200ms
  error_rate: < 0.1%
```

## 告警級別

- **P0 - Critical**: 立即響應 (5分鐘)
- **P1 - High**: 緊急處理 (30分鐘)
- **P2 - Medium**: 工作時間內處理
- **P3 - Low**: 計劃處理

## 依賴關係

- **依賴**: 所有層級 (橫向支持)
- **被依賴**: 保障系統穩定性

## 運維流程

```bash
# 查看系統狀態
./scripts/check-health.sh

# 查看告警
./scripts/list-alerts.sh

# 執行運維腳本
cd automation-scripts/
./daily-maintenance.sh
```

---

**層級**: L4 | **狀態**: Active | **維護者**: SRE Team
