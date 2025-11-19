// governance/core/governanceInjectionMap.ts
// 模組注入策略與觸發條件（平台中立，供 CI/CD 與 Admission 對接）

export type InjectionTriggerOn = 'commit' | 'merge' | 'runtime-event' | 'admission' | 'manual';

export type InjectionEntry = {
  module: string | string[];
  layer: string;
  inject:
    | '自動注入'
    | '提示導引'
    | '策略選擇'
    | '事件觸發'
    | '使用者互動'
    | '所有模組通用'
    | '修復完成後注入'
    | 'CLI 驅動'
    | '驗證器觸發'
    | '自動修復後觸發';
  triggers: Array<{ on: InjectionTriggerOn; selector?: string; when?: string }>;
  mode?: 'minimal' | 'strict';
};

export const governanceInjectionMap: InjectionEntry[] = [
  {
    module: 'governanceMeta.ts',
    layer: '全域',
    inject: '自動注入',
    triggers: [{ on: 'admission', selector: 'namespace:*' }],
    mode: 'strict',
  },
  {
    module: ['evolutionEngine.ts', 'auditLog.ts', 'validators/'],
    layer: '工具層',
    inject: '事件觸發',
    triggers: [{ on: 'commit', selector: 'governance/**' }],
    mode: 'minimal',
  },
  {
    module: ['versioning.ts', 'registry/', 'templates/'],
    layer: '回補層',
    inject: '修復完成後注入',
    triggers: [{ on: 'runtime-event', selector: 'self-heal.completed' }],
    mode: 'strict',
  },
  {
    module: ['ChannelManager.ts', 'events.ts'],
    layer: '通道層',
    inject: '所有模組通用',
    triggers: [{ on: 'runtime-event', selector: 'event-bus.*' }],
    mode: 'minimal',
  },
  {
    module: ['policy-bundles/', 'selectionTransformations.ts'],
    layer: '策略層',
    inject: '提示導引',
    triggers: [
      { on: 'admission', selector: 'k8s:Namespace' },
      { on: 'merge', selector: 'policy/**' },
    ],
    mode: 'strict',
  },
  {
    module: ['sbom/', 'hash/', 'attestation.ts'],
    layer: '安全層',
    inject: 'CLI 驅動',
    triggers: [{ on: 'commit', selector: 'release/**' }],
    mode: 'strict',
  },
  {
    module: ['evolutionEngine.ts', 'versioning.ts'],
    layer: '演化層',
    inject: '自動修復後觸發',
    triggers: [{ on: 'runtime-event', selector: 'self-heal.completed' }],
    mode: 'minimal',
  },
  {
    module: ['GovernancePromptComponent.tsx', 'promptTracker.ts'],
    layer: 'UI 層',
    inject: '使用者互動',
    triggers: [{ on: 'manual' }],
    mode: 'minimal',
  },
  {
    module: ['ADR/', 'auditLog.ts'],
    layer: '文件層',
    inject: '事件觸發',
    triggers: [{ on: 'runtime-event', selector: 'governance.change-merged' }],
    mode: 'strict',
  },
  {
    module: ['AiIntelligenceGraph', 'Tracker'],
    layer: '感知層',
    inject: '事件觸發',
    triggers: [{ on: 'runtime-event', selector: 'modules.evolved' }],
    mode: 'minimal',
  },
  {
    module: ['ownershipValidator.ts'],
    layer: '身份層',
    inject: '驗證器觸發',
    triggers: [{ on: 'admission', selector: 'k8s:*' }],
    mode: 'strict',
  },
];
