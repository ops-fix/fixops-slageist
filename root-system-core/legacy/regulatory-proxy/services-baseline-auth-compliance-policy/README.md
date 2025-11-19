# L2-Services (服務層)

## 概述

提供業務微服務，實現核心業務邏輯。

## 職責

- 業務邏輯實現
- 數據處理
- API 提供
- 服務間通信
- 事件驅動架構

## 子目錄

### auth-service/

- 用戶認證
- Token 管理
- SSO 集成
- MFA 支持

### compliance-service/

- 合規檢查
- 政策評估
- 違規檢測

### policy-service/

- OPA 政策引擎
- 動態政策加載
- 政策版本管理

### audit-service/

- 審計日誌記錄
- 事件追蹤
- 審計報告生成

### notification-service/

- 郵件通知
- Slack/Teams 集成
- Webhook 觸發

### reporting-service/

- 報表生成
- 數據分析
- 可視化

### integration-service/

- 第三方集成
- API 適配器
- 數據同步

## 服務通信

```
auth-service ←→ policy-service
     ↓
audit-service ←→ reporting-service
     ↓
notification-service
```

## 依賴關係

- **依賴**: L1-Platform (K8s, Service Mesh)
- **被依賴**: L3-Applications

## 開發指南

```bash
# 服務開發模板
cd auth-service/
make init      # 初始化項目
make build     # 構建
make test      # 測試
make deploy    # 部署
```

## API 規範

所有服務遵循 OpenAPI 3.0 規範

---

**層級**: L2 | **狀態**: Active | **維護者**: Backend Team
