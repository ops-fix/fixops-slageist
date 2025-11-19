/**
 * Governance Module Exports
 * Centralized exports for all governance functionality
 */

// Core Governance - GovernedState + Zod
export {
  GovernedState,
  GovernedValidator,
  QualityChecker,
  GovernedSchema,
  useGovernedState,
} from './core/governance';

export type { QualityReport, GovernanceIssue } from './core/types';

// Rules Engine
export { GovernanceRulesEngine } from './rules/rules-engine';

export type {
  ModuleType,
  GovernanceRule,
  MergedRules,
  Module,
  GovernedModule,
} from './rules/rules-engine';

// Governance Metadata & Ownership
// Temporarily commented out due to JSX in .ts file and missing dependencies
// export * from './meta/governanceMeta';
// export { metadataManager, useGovernanceMetadata, useGovernancePrompts } from './meta/governanceMetadata';

// Audit System
export * from './audit/auditLog';
export * from './audit/governanceAuditConfig';
export { governanceAuditSystem } from './audit/auditLogger';
export * from './audit/auditConfig';

// Evolution & Versioning
export { governanceEvolutionEngine, GovernanceEvolutionEngine } from './evolution/evolutionEngine';
export { governanceVersionManager, GovernanceVersionManager } from './evolution/versionManager';
export * from './evolution/versionDiffConfig';

// Orchestration
export { conflictDetector } from './orchestrator/conflictDetector';
export { selectionTransformer } from './orchestrator/selectionTransformer';
export { policyOverrideTracker } from './orchestrator/policyOverrideTracker';
export { automationOrchestrator } from './orchestrator/automationOrchestrator';

// Bootstrap & State
export { governanceBootstrap, GovernanceBootstrap } from './bootstrap/governanceBootstrap';
export {
  governanceStateMachine,
  GovernanceStateMachine,
  GovernanceState,
  StateTransitionEvent,
} from './state/governanceStateMachine';

// Triggers
export { governanceTrigger, GovernanceEventType } from './triggers/governanceTrigger';

// Validators
export { identityValidator, IdentityValidator } from './validators/identityValidator';
export { ownershipTracker } from './validators/ownershipValidator';
export * from './validators/sectionValidator';
export * from './validators/selfHealingValidator';
export * from './validators/channelHealthValidator';
export * from './validators/evolutionTriggers';

// Pipelines & Events
export * from './pipelines/eventBus';
export * from './pipelines/eventAuditConfig';
export * from './pipelines/eventTrackingConfig';
export * from './pipelines/evolutionEvent';
export * from './pipelines/evolutionEventBus';
// Temporarily commented out due to placeholder content
// export * from './pipelines/evolutionEventHandlers';
export * from './pipelines/governanceEvents';

// Core Maps
export { governanceCoreMap } from './governanceCoreMap';
export { governanceLayerDefinitions, GovernanceLayers } from './governanceLayerMap';

export type { GovernanceCoreEntry } from './governanceCoreMap';
export type { GovernanceLayer } from './governanceLayerMap';
