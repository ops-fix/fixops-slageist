/**
 * SBOM Core Utilities
 * Purpose: Provide minimal SBOM model and a base validator for dependency scanning and license checks.
 */

export interface SBOMComponent {
  /** Package name, e.g. "react" */
  name: string;
  /** Version string, e.g. "18.3.1" */
  version: string;
  /** SPDX license id if known */
  license?: string;
  /** Extra metadata (optional) */
  meta?: Record<string, any>;
}

export interface SBOM {
  /** Logical SBOM components list */
  components: SBOMComponent[];
  /** Optional top-level SBOM metadata */
  metadata?: Record<string, any>;
}

export interface ValidationResult {
  /** Whether the validation passed */
  valid: boolean;
  /** Plain description of issues */
  issues: string[];
  /** Additional info for auditing or governance */
  metadata?: Record<string, any>;
}

/**
 * Base SBOM Validator.
 * Extend this class to implement specific scanning logic (vulnerability DB, license rules, etc.).
 */
export class SBOMValidator {
  /** Governance policy payload, e.g. { compliance: ["GDPR"], audit: true } */
  protected governance: Record<string, any>;

  constructor(governance: Record<string, any> = {}) {
    this.governance = governance;
  }

  /**
   * Extract dependency tuples from SBOM.
   * In a real system, this can normalize mixed SBOM formats (CycloneDX, SPDX).
   */
  async extractDependencies(sbom: SBOM): Promise<SBOMComponent[]> {
    return sbom?.components ?? [];
  }

  /**
   * Scan dependency vulnerabilities.
   * Placeholder logic: returns empty; integrate with real scanners (OSV, Snyk, Trivy) as needed.
   */
  async scanVulnerabilities(_deps: SBOMComponent[]): Promise<string[]> {
    return [];
  }

  /**
   * License compliance check.
   * Placeholder logic: only flags unknown/empty license.
   */
  async checkLicenseCompliance(
    deps: SBOMComponent[]
  ): Promise<{ valid: boolean; issues: string[] }> {
    const issues = deps
      .filter(d => !d.license)
      .map(d => `Missing license for ${d.name}@${d.version}`);
    return { valid: issues.length === 0, issues };
  }

  /** Generate a minimal audit trail entry list (placeholder). */
  async generateAuditTrail(): Promise<string[]> {
    return [new Date().toISOString()];
  }
}
