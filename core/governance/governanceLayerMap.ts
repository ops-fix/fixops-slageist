// governance/core/governanceLayerMap.ts
// 層級分類（工具層、策略層、感知層…）與型別定義

export type GovernanceLayer =
  | '全域'
  | '工具層'
  | '回補層'
  | '通道層'
  | '策略層'
  | '安全層'
  | '演化層'
  | 'UI 層'
  | '文件層'
  | '感知層'
  | '身份層'

export const GovernanceLayers: Record<string, GovernanceLayer> = {
  global: '全域',
  tooling: '工具層',
  closure: '回補層',
  channel: '通道層',
  policy: '策略層',
  security: '安全層',
  evolution: '演化層',
  ui: 'UI 層',
  docs: '文件層',
  sensing: '感知層',
  identity: '身份層',
}
