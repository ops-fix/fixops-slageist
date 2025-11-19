// governance/core/governanceClosureMap.ts
// 模組是否形成閉環與回補母體的對照

export type ClosureEntry = {
  ability: string;
  modules: string | string[];
  closure: boolean;
  replenishCore: boolean;
  notes?: string;
};

export const governanceClosureMap: ClosureEntry[] = [
  { ability: '治理邏輯統一', modules: 'governanceMeta.ts', closure: true, replenishCore: true },
  {
    ability: '治理工具齊備',
    modules: ['evolutionEngine.ts', 'auditLog.ts', 'validators/'],
    closure: true,
    replenishCore: true,
  },
  {
    ability: '治理閉環形成',
    modules: ['versioning.ts', 'registry/', 'templates/'],
    closure: true,
    replenishCore: true,
    notes: '修復完成後注入形成閉環',
  },
  {
    ability: '通道整合',
    modules: ['ChannelManager.ts', 'events.ts'],
    closure: true,
    replenishCore: true,
  },
  {
    ability: '策略注入',
    modules: ['policy-bundles/', 'selectionTransformations.ts'],
    closure: true,
    replenishCore: true,
  },
  {
    ability: '供應鏈驗證',
    modules: ['sbom/', 'hash/', 'attestation.ts'],
    closure: true,
    replenishCore: true,
  },
  {
    ability: '演化規劃',
    modules: ['evolutionEngine.ts', 'versioning.ts'],
    closure: true,
    replenishCore: true,
  },
  {
    ability: '提示導引',
    modules: ['GovernancePromptComponent.tsx', 'promptTracker.ts'],
    closure: true,
    replenishCore: true,
  },
  { ability: '決策追溯', modules: ['ADR/', 'auditLog.ts'], closure: true, replenishCore: true },
  {
    ability: '智能感知',
    modules: ['AiIntelligenceGraph', 'Tracker'],
    closure: true,
    replenishCore: true,
  },
  { ability: '所有權驗證', modules: ['ownershipValidator.ts'], closure: true, replenishCore: true },
];
