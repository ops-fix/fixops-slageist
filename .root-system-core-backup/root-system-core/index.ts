/**
 * Core Governance Platform - Main Export
 *
 * Auto-evolution, configuration-driven, event-aware governance foundation
 *
 * Usage:
 *   import { governanceBootstrap, governanceStateMachine } from './core';
 *
 * The platform auto-initializes when imported in production mode.
 * No manual initialization required.
 */

// Governance Core
export { governanceCoreMap, type GovernanceCoreEntry } from './governance/governanceCoreMap';
export {
  governanceLayerDefinitions,
  GovernanceLayers,
  type GovernanceLayer,
} from './governance/governanceLayerMap';

// Bootstrap & State
export {
  governanceBootstrap,
  GovernanceBootstrap,
  type BootstrapConfig,
} from './governance/bootstrap/governanceBootstrap';
export {
  governanceStateMachine,
  GovernanceStateMachine,
  GovernanceState,
  StateTransitionEvent,
} from './governance/state/governanceStateMachine';

// Evolution & Versioning
export {
  governanceEvolutionEngine,
  GovernanceEvolutionEngine,
} from './governance/evolution/evolutionEngine';
export {
  governanceVersionManager,
  GovernanceVersionManager,
} from './governance/evolution/versionManager';

// Orchestration
export { conflictDetector } from './governance/orchestrator/conflictDetector';
export { selectionTransformer } from './governance/orchestrator/selectionTransformer';
export { policyOverrideTracker } from './governance/orchestrator/policyOverrideTracker';

// Triggers & Events
export { governanceTrigger, GovernanceEventType } from './governance/triggers/governanceTrigger';

// Validators
export { identityValidator, IdentityValidator } from './governance/validators/identityValidator';
export { ownershipTracker } from './governance/validators/ownershipValidator';

// Audit & Observability
export { governanceAuditSystem } from './governance/audit/auditLogger';
export { governanceLogger } from './observability/governanceLogger';
export { systemMetrics } from './observability/metricsCollector';

// Intelligence
export { aiIntelligenceGraph, AiIntelligenceGraph } from './intelligence/intelligenceGraph';

// Supply Chain
export { artifactVerifier } from './supplychain/artifactVerifier';
export { attestationEngine } from './supplychain/attestationEngine';

// GitHub Integration - AI Comment System
export {
  aiCommentGenerator,
  type GeneratedComment,
  CommentType,
  CommentSeverity,
} from './integrations/github/aiCommentGenerator';
export {
  aiCommentPublisher,
  PublishStatus,
  type PublishResult,
} from './integrations/github/aiCommentPublisher';
export { GitHubEventHandler } from './integrations/github/githubEventHandler';

// Metadata
export {
  metadataManager,
  useGovernanceMetadata,
  useGovernancePrompts,
} from './governance/meta/governanceMetadata';

/**
 * Platform Status
 * Get current state of all governance systems
 */
export function getPlatformStatus() {
  return {
    bootstrap: governanceBootstrap.getStatus(),
    stateMachine: governanceStateMachine.getStatus(),
    evolution: governanceEvolutionEngine.getSystemStatus(),
    versioning: governanceVersionManager.getSystemStatus(),
    intelligence: aiIntelligenceGraph.getStatistics(),
  };
}

/**
 * Platform Health Check
 * Verify all systems are operational
 */
export function checkPlatformHealth(): {
  healthy: boolean;
  systems: Record<string, boolean>;
  issues: string[];
} {
  const issues: string[] = [];
  const systems: Record<string, boolean> = {};

  // Check bootstrap
  const bootstrapStatus = governanceBootstrap.getStatus();
  systems.bootstrap = bootstrapStatus.initialized;
  if (!bootstrapStatus.initialized) {
    issues.push('Bootstrap not initialized');
  }

  // Check state machine
  const smStatus = governanceStateMachine.getStatus();
  systems.stateMachine = smStatus.currentState !== GovernanceState.ERROR;
  if (smStatus.currentState === GovernanceState.ERROR) {
    issues.push('State machine in ERROR state');
  }

  // Check evolution engine
  const evolutionStatus = governanceEvolutionEngine.getSystemStatus();
  systems.evolution = evolutionStatus.rollbackRate < 50;
  if (evolutionStatus.rollbackRate >= 50) {
    issues.push('High rollback rate detected');
  }

  // Check intelligence graph
  const intelligenceStats = aiIntelligenceGraph.getStatistics();
  systems.intelligence = intelligenceStats.criticalSignals < 5;
  if (intelligenceStats.criticalSignals >= 5) {
    issues.push('Multiple critical intelligence signals');
  }

  return {
    healthy: issues.length === 0,
    systems,
    issues,
  };
}

/**
 * Emergency Shutdown
 * Gracefully shutdown all governance systems
 * Only for maintenance or critical failures
 */
export async function emergencyShutdown(reason: string): Promise<void> {
  governanceLogger.error('Emergency shutdown initiated', { reason });

  await governanceBootstrap.shutdown();
  governanceEvolutionEngine.destroy();
  governanceStateMachine.reset();
  aiIntelligenceGraph.destroy();

  governanceLogger.info('Emergency shutdown complete');
}
