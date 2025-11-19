/**
 * Governance Layer Map
 * Defines the hierarchical layers of the governance system
 */

export const GovernanceLayers = {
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
} as const;

export type GovernanceLayer = (typeof GovernanceLayers)[keyof typeof GovernanceLayers];
export type GovernanceLayerKey = keyof typeof GovernanceLayers;

export interface LayerDefinition {
  id: GovernanceLayerKey;
  name: string;
  description: string;
  priority: number;
  dependencies: GovernanceLayerKey[];
}

export const governanceLayerDefinitions: Record<GovernanceLayerKey, LayerDefinition> = {
  global: {
    id: 'global',
    name: 'Global Governance',
    description: 'Unified governance logic and metadata',
    priority: 1,
    dependencies: [],
  },
  tooling: {
    id: 'tooling',
    name: 'Governance Tooling',
    description: 'Evolution engine, audit log, validators',
    priority: 2,
    dependencies: ['global'],
  },
  closure: {
    id: 'closure',
    name: 'Governance Closure',
    description: 'Versioning, registry, templates for closed-loop governance',
    priority: 3,
    dependencies: ['global', 'tooling'],
  },
  channel: {
    id: 'channel',
    name: 'Channel Integration',
    description: 'Channel manager and event bus integration',
    priority: 4,
    dependencies: ['global'],
  },
  policy: {
    id: 'policy',
    name: 'Policy Injection',
    description: 'Policy bundles and selection transformations',
    priority: 5,
    dependencies: ['global', 'tooling'],
  },
  security: {
    id: 'security',
    name: 'Supply Chain Security',
    description: 'SBOM, hash, attestation verification',
    priority: 6,
    dependencies: ['global'],
  },
  evolution: {
    id: 'evolution',
    name: 'Evolution Planning',
    description: 'Evolution engine and versioning strategy',
    priority: 7,
    dependencies: ['tooling', 'closure'],
  },
  ui: {
    id: 'ui',
    name: 'User Interface',
    description: 'Prompt guidance and UI components',
    priority: 8,
    dependencies: ['global', 'channel'],
  },
  docs: {
    id: 'docs',
    name: 'Documentation',
    description: 'ADR and audit log for decision traceability',
    priority: 9,
    dependencies: ['global', 'tooling'],
  },
  sensing: {
    id: 'sensing',
    name: 'Intelligence Sensing',
    description: 'AI intelligence graph and tracker',
    priority: 10,
    dependencies: ['global'],
  },
  identity: {
    id: 'identity',
    name: 'Identity Verification',
    description: 'Ownership and identity validation',
    priority: 11,
    dependencies: ['global', 'tooling'],
  },
};
