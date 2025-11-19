// governance/core/governanceResponsibilities.ts
// 每個模組的治理責任與邊界（高階摘要，供文件與審計）

export type Responsibility = {
  module: string
  owns: string[]          // 該模組直接負責的治理能力/範圍
  boundaries: string[]    // 清楚的邊界（不負責哪些）
  escalation?: string[]   // 超出邊界時的升級路徑（參考誰/哪層處理）
}

export const governanceResponsibilities: Responsibility[] = [
  {
    module: 'governanceMeta.ts',
    owns: ['治理邏輯統一', '全域政策索引', '最低可用治理基線'],
    boundaries: ['不直接處理策略執行細節', '不持久化審計日誌（交由 auditLog.ts）'],
    escalation: ['auditLog.ts', 'evolutionEngine.ts'],
  },
  {
    module: 'evolutionEngine.ts',
    owns: ['治理工具齊備', '演化規劃', '版本升級策略'],
    boundaries: ['不負責供應鏈簽章', '不負責 Admission 時間點的阻斷'],
    escalation: ['validators/*', 'attestation.ts'],
  },
  {
    module: 'auditLog.ts',
    owns: ['審計事件收斂', '審計輸出格式化'],
    boundaries: ['不決策策略允許/拒絕', '不計算品質分數'],
    escalation: ['QualityChecker', 'policy-bundles/'],
  },
  {
    module: 'ChannelManager.ts',
    owns: ['通道整合', '事件橋接'],
    boundaries: ['不變更策略內容', '不管理 SBOM/Hash'],
    escalation: ['events.ts', 'policy-bundles/'],
  },
  {
    module: 'selectionTransformations.ts',
    owns: ['策略選擇器切換', '提示導引策略映射'],
    boundaries: ['不落地 Admission 控制'],
    escalation: ['policy-bundles/', 'validators/'],
  },
  {
    module: 'ownershipValidator.ts',
    owns: ['所有權驗證', '基礎身份檢查'],
    boundaries: ['不負責角色授權分配', '不負責 RBAC 綁定'],
    escalation: ['RBAC 模組', 'admission/validators'],
  },
]
