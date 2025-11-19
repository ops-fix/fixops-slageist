/**
 * Governance Core Map
 * Main governance capability registry mapping abilities, modules, layers, injection, validation, portability, and audit
 */

import { GovernanceLayers, GovernanceLayer } from './governanceLayerMap';  // TODO: Check if this import is used
// TODO: Check if this import is used
export type Severity = 'low' | 'medium' | 'high';
export type ValidatorType = 'conftest' | 'opa' | 'gatekeeper' | 'schema' | 'custom';

export type GovernanceCoreEntry = {
  id: string;
  ability: string;
  modules: string | string[];
  layer: GovernanceLayer;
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
  closure: boolean;
  replenishCore: boolean;

  version: string;
  mode: 'minimal' | 'strict';
  portability: Array<'kubernetes' | 'gitops' | 'standalone'>;

  triggers?: Array<{
    on: 'commit' | 'merge' | 'runtime-event' | 'admission' | 'manual';
    selector?: string;
    when?: string;
  }>;
  validators?: Array<{
    type: ValidatorType;
    ref: string;
    required?: boolean;
    params?: Record<string, unknown>;
  }>;

  evidence?: Array<'sbom' | 'hash' | 'attestation'>;
  audit?: { eventCode: string; labels?: Record<string, string> };
};

export const governanceCoreMap: GovernanceCoreEntry[] = [
  {
    id: 'unified-governance-logic',
    ability: '治理邏輯統一',
    modules: 'governanceMeta.ts',
    layer: GovernanceLayers.global,
    inject: '自動注入',
    closure: true,
    replenishCore: true,

    version: 'v1',
    mode: 'strict',
    portability: ['kubernetes', 'gitops', 'standalone'],
    triggers: [{ on: 'admission', selector: 'namespace:*' }],
    validators: [{ type: 'schema', ref: 'schemas/governance.meta.schema.json', required: true }],
    evidence: ['hash'],
    audit: { eventCode: 'GOV_META_APPLIED', labels: { layer: 'global', ability: 'unified-logic' } },
  },
  {
    id: 'tooling-completeness',
    ability: '治理工具齊備',
    modules: ['evolutionEngine.ts', 'auditLog.ts', 'validators/'],
    layer: GovernanceLayers.tooling,
    inject: '事件觸發',
    closure: true,
    replenishCore: true,

    version: 'v1',
    mode: 'minimal',
    portability: ['kubernetes', 'gitops'],
    triggers: [{ on: 'commit', selector: 'governance/**' }],
    validators: [{ type: 'conftest', ref: 'conftest/policies/namespace.rego', required: true }],
    evidence: ['hash'],
    audit: { eventCode: 'GOV_TOOLING_EVENT', labels: { layer: 'tooling' } },
  },
  {
    id: 'closure-formation',
    ability: '治理閉環形成',
    modules: ['versioning.ts', 'registry/', 'templates/'],
    layer: GovernanceLayers.closure,
    inject: '修復完成後注入',
    closure: true,
    replenishCore: true,

    version: 'v1',
    mode: 'strict',
    portability: ['gitops', 'kubernetes'],
    triggers: [{ on: 'runtime-event', selector: 'self-heal.completed' }],
    validators: [{ type: 'schema', ref: 'schemas/registry.index.schema.json', required: true }],
    evidence: ['hash', 'attestation'],
    audit: { eventCode: 'GOV_CLOSURE_BUILT', labels: { layer: 'closure' } },
  },
  {
    id: 'channel-integration',
    ability: '通道整合',
    modules: ['ChannelManager.ts', 'events.ts'],
    layer: GovernanceLayers.channel,
    inject: '所有模組通用',
    closure: true,
    replenishCore: true,

    version: 'v1',
    mode: 'minimal',
    portability: ['standalone', 'kubernetes'],
    triggers: [{ on: 'runtime-event', selector: 'event-bus.*' }],
    validators: [{ type: 'custom', ref: 'validators/channelHealth.ts', required: true }],
    evidence: ['hash'],
    audit: { eventCode: 'GOV_CHANNEL_READY', labels: { layer: 'channel' } },
  },
  {
    id: 'policy-injection',
    ability: '策略注入',
    modules: ['policy-bundles/', 'selectionTransformations.ts'],
    layer: GovernanceLayers.policy,
    inject: '提示導引',
    closure: true,
    replenishCore: true,

    version: 'v1',
    mode: 'strict',
    portability: ['kubernetes', 'gitops'],
    triggers: [
      { on: 'admission', selector: 'k8s:Namespace' },
      { on: 'merge', selector: 'policy/**' },
    ],
    validators: [
      { type: 'opa', ref: 'policies/opa/policy.guardrail.rego', required: true },
      { type: 'schema', ref: 'schemas/policy.bundle.schema.json', required: true },
    ],
    evidence: ['hash', 'attestation'],
    audit: { eventCode: 'GOV_POLICY_APPLIED', labels: { layer: 'policy' } },
  },
  {
    id: 'supply-chain-verification',
    ability: '供應鏈驗證',
    modules: ['sbom/', 'hash/', 'attestation.ts'],
    layer: GovernanceLayers.security,
    inject: 'CLI 驅動',
    closure: true,
    replenishCore: true,

    version: 'v1',
    mode: 'strict',
    portability: ['gitops', 'standalone'],
    triggers: [{ on: 'commit', selector: 'release/**' }],
    validators: [
      { type: 'schema', ref: 'schemas/sbom.cyclonedx.schema.json', required: true },
      { type: 'custom', ref: 'validators/hashBlake3Sha3.ts', required: true },
    ],
    evidence: ['sbom', 'hash', 'attestation'],
    audit: { eventCode: 'GOV_SUPPLYCHAIN_VERIFIED', labels: { layer: 'security' } },
  },
  {
    id: 'evolution-planning',
    ability: '演化規劃',
    modules: ['evolutionEngine.ts', 'versioning.ts'],
    layer: GovernanceLayers.evolution,
    inject: '自動修復後觸發',
    closure: true,
    replenishCore: true,

    version: 'v1',
    mode: 'minimal',
    portability: ['gitops'],
    triggers: [{ on: 'runtime-event', selector: 'self-heal.completed' }],
    validators: [{ type: 'custom', ref: 'validators/backtestPlan.ts' }],
    evidence: ['hash'],
    audit: { eventCode: 'GOV_EVOLUTION_PLAN', labels: { layer: 'evolution' } },
  },
  {
    id: 'prompt-guidance',
    ability: '提示導引',
    modules: ['GovernancePromptComponent.tsx', 'promptTracker.ts'],
    layer: GovernanceLayers.ui,
    inject: '使用者互動',
    closure: true,
    replenishCore: true,

    version: 'v1',
    mode: 'minimal',
    portability: ['standalone'],
    triggers: [{ on: 'manual' }],
    validators: [{ type: 'schema', ref: 'schemas/prompt.schema.json' }],
    evidence: ['hash'],
    audit: { eventCode: 'GOV_PROMPT_USED', labels: { layer: 'ui' } },
  },
  {
    id: 'decision-traceability',
    ability: '決策追溯',
    modules: ['ADR/', 'auditLog.ts'],
    layer: GovernanceLayers.docs,
    inject: '事件觸發',
    closure: true,
    replenishCore: true,

    version: 'v1',
    mode: 'strict',
    portability: ['gitops', 'standalone'],
    triggers: [{ on: 'runtime-event', selector: 'governance.change-merged' }],
    validators: [{ type: 'schema', ref: 'schemas/adr.schema.json', required: true }],
    evidence: ['hash', 'attestation'],
    audit: { eventCode: 'GOV_DECISION_RECORDED', labels: { layer: 'docs' } },
  },
  {
    id: 'sensing-intelligence',
    ability: '智能感知',
    modules: ['AiIntelligenceGraph', 'Tracker'],
    layer: GovernanceLayers.sensing,
    inject: '事件觸發',
    closure: true,
    replenishCore: true,

    version: 'v1',
    mode: 'minimal',
    portability: ['standalone'],
    triggers: [{ on: 'runtime-event', selector: 'modules.evolved' }],
    validators: [{ type: 'custom', ref: 'validators/signalQuality.ts' }],
    evidence: ['hash'],
    audit: { eventCode: 'GOV_SENSING_UPDATE', labels: { layer: 'sensing' } },
  },
  {
    id: 'ownership-verification',
    ability: '所有權驗證',
    modules: ['ownershipValidator.ts'],
    layer: GovernanceLayers.identity,
    inject: '驗證器觸發',
    closure: true,
    replenishCore: true,

    version: 'v1',
    mode: 'strict',
    portability: ['gitops', 'kubernetes'],
    triggers: [{ on: 'admission', selector: 'k8s:*' }],
    validators: [{ type: 'custom', ref: 'validators/ownerRef.ts', required: true }],
    evidence: ['hash', 'attestation'],
    audit: { eventCode: 'GOV_OWNERSHIP_VERIFIED', labels: { layer: 'identity' } },
  },
];
