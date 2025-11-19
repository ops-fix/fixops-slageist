/**
 * Supply Chain Module Exports
 * Supply chain security, SBOM generation, and attestation
 */

// SBOM Generation - export everything
export * from './sbomGenerator';

// Attestation & Signing - export everything except duplicates
export type {
  AttestationType,
  AttestationStatus,
  AttestationDocument,
  AttestationPredicate,
  AttestationCondition,
  AttestationEvidence,
} from './attestationEngine';

// Artifact Verification - export everything except duplicates
export type {
  ArtifactVerificationStatus,
  VerificationResult,
  RiskAssessment,
  VerificationEvidence,
} from './artifactVerifier';

// Supply Chain Configuration
export * from './supplyChainConfig';

// Core Supply Chain
export type {
  Vulnerability,
  SBOMDocument,
  ComponentRelationship,
  DependencyGraph,
  SBOMGenerationConfig,
  HashCalculator,
} from './core';
export { GovernanceSBOMSystem, governanceSBOMSystem } from './core';

// Events
export * from './events';
