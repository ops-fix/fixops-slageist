# PCI-DSS Compliance Pack

這個合規套件包含了 PCI-DSS（Payment Card Industry Data Security Standard）所需的所有策略規則。

## 概述

PCI-DSS 是一個信息安全標準，適用於所有接受、處理、存儲或傳輸信用卡信息的組織。

## 包含的策略

### 1. 網絡安全 (Requirement 1)

- **文件**: `network-security.rego`
- **要求**: 安裝和維護防火牆配置以保護持卡人數據
- **檢查項**:
  - 網絡分段已啟用
  - DMZ 正確配置
  - 入站和出站流量受限
  - 網絡策略已定義

### 2. 密碼管理 (Requirement 2)

- **文件**: `password-management.rego`
- **要求**: 不使用供應商提供的默認密碼和其他安全參數
- **檢查項**:
  - 默認密碼已更改
  - 強密碼策略（最小長度 12 字符）
  - 密碼複雜度要求
  - 定期密碼輪換

### 3. 數據保護 (Requirement 3)

- **文件**: `data-protection.rego`
- **要求**: 保護存儲的持卡人數據
- **檢查項**:
  - 靜態加密已啟用（AES-256）
  - 數據最小化
  - 數據保留策略
  - 安全刪除機制

### 4. 傳輸加密 (Requirement 4)

- **文件**: `encryption-in-transit.rego`
- **要求**: 在公共網絡上傳輸持卡人數據時進行加密
- **檢查項**:
  - mTLS 已啟用
  - TLS 1.3 或更高版本
  - 強加密算法
  - 證書有效性

### 5. 反惡意軟件 (Requirement 5)

- **文件**: `antimalware.rego`
- **要求**: 保護所有系統免受惡意軟件侵害
- **檢查項**:
  - 鏡像掃描已啟用
  - 無已知漏洞
  - 定期安全更新
  - 運行時保護

### 6. 安全系統與應用 (Requirement 6)

- **文件**: `secure-systems.rego`
- **要求**: 開發和維護安全系統和應用程序
- **檢查項**:
  - SAST/DAST 已啟用
  - 代碼審查要求
  - 依賴掃描
  - 安全開發生命週期

### 7. 訪問控制 (Requirement 7 & 8)

- **文件**: `access-control.rego`
- **要求**: 限制對持卡人數據的訪問
- **檢查項**:
  - RBAC 已啟用
  - 最小權限原則
  - MFA 對管理員強制
  - 用戶活動審計

### 9. 物理訪問 (Requirement 9)

- **文件**: `physical-access.rego`
- **要求**: 限制對持卡人數據的物理訪問
- **檢查項**:
  - 數據中心安全
  - 訪問日誌
  - 設備清單
  - 介質處置程序

### 10. 監控與測試 (Requirement 10 & 11)

- **文件**: `monitoring-testing.rego`
- **要求**: 跟踪和監控所有對網絡資源和持卡人數據的訪問
- **檢查項**:
  - 審計日誌已啟用（保留至少 90 天）
  - 日誌完整性保護
  - 定期漏洞掃描
  - 滲透測試

### 12. 信息安全政策 (Requirement 12)

- **文件**: `information-security-policy.rego`
- **要求**: 維護解決所有人員信息安全的政策
- **檢查項**:
  - 安全政策已定義
  - 員工安全意識培訓
  - 事件響應計劃
  - 定期風險評估

## 使用方法

1. **部署策略包**:

   ```bash
   kubectl apply -f pci-dss-pack.yaml
   ```

2. **驗證合規性**:

   ```bash
   architect policy eval --pack pci-dss
   ```

3. **生成合規報告**:
   ```bash
   architect compliance report --framework pci-dss
   ```

## 合規等級

- ✅ **Level 1**: 完全符合（所有檢查通過）
- ⚠️ **Level 2**: 部分符合（有警告但無違規）
- ❌ **Level 3**: 不符合（存在違規）

## 更新頻率

此合規包每季度更新一次，以反映 PCI-DSS 標準的最新變化。

## 參考資料

- [PCI-DSS v4.0 官方文檔](https://www.pcisecuritystandards.org/)
- [PCI-DSS 快速參考指南](https://www.pcisecuritystandards.org/documents/PCI-DSS-QRG-v4_0.pdf)

## 支持

如有問題或需要支持，請聯繫：

- 安全團隊: security@enterprise.com
- 合規團隊: compliance@enterprise.com
