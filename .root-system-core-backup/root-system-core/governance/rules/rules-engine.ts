/**
 * Governance Rules Engine
 * Purpose: Load, merge and apply governance rules to generated modules.
 * This is a minimal, extensible placeholder to centralize governance application.
 */

export type ModuleType =
  | 'validator'
  | 'writer'
  | 'visual'
  | 'ci'
  | 'test'
  | 'docs'
  | 'api'
  | 'state'
  | 'generic';

/** A single governance rule unit */
export interface GovernanceRule {
  /** Rule identifier */
  id: string;
  /** Brief description */
  description: string;
  /** Severity or priority */
  severity?: 'low' | 'medium' | 'high';
  /** Arbitrary rule payload */
  spec?: Record<string, any>;
}

/** Merged rules payload applied to a module */
export interface MergedRules {
  rules: GovernanceRule[];
}

/** Minimal module signature for engine input/output */
export interface Module {
  name: string;
  type: ModuleType;
  files?: Array<{ path: string; content: string; metadata?: Record<string, any> }>;
  dependencies?: string[];
  governance?: Record<string, any>;
}

/** Result after governance application */
export interface GovernedModule extends Module {
  governance: {
    version?: string;
    rules: MergedRules;
    compliance?: { compliant: boolean; results: any[]; recommendations: string[] };
    audit?: Record<string, any>;
    performance?: Record<string, any>;
  };
}

/**
 * GovernanceRulesEngine - load/merge/apply governance rules.
 * In a real system: load from YAML or external policy registry, validate against schemas, etc.
 */
export class GovernanceRulesEngine {
  private registry = new Map<ModuleType, MergedRules>();

  /**
   * Load rules for a module type.
   * Here we synthesize simple defaults; in production, load from config/module-semantics.yaml + governance-rules.yaml.
   */
  async loadRules(moduleType: ModuleType): Promise<void> {
    const base: GovernanceRule[] = [
      {
        id: 'security.no-hardcoded-secrets',
        description: 'Disallow hardcoded secrets',
        severity: 'high',
      },
      { id: 'docs.jsdoc-required', description: 'Require JSDoc headers', severity: 'medium' },
      { id: 'quality.type-safety', description: 'Prefer strict type usage', severity: 'medium' },
    ];

    const moduleSpecific: GovernanceRule[] =
      moduleType === 'validator'
        ? [
            {
              id: 'validator.use-zod',
              description: 'Use zod for schema validation',
              severity: 'high',
            },
            {
              id: 'validator.report-errors',
              description: 'Return structured errors',
              severity: 'medium',
            },
          ]
        : [];

    this.registry.set(moduleType, { rules: [...base, ...moduleSpecific] });
  }

  /** Merge two rulesets; here we do a simple concat + unique by id. */
  mergeAndValidateRules(a: MergedRules, b: MergedRules): MergedRules {
    const byId = new Map<string, GovernanceRule>();
    [...(a?.rules ?? []), ...(b?.rules ?? [])].forEach(r => byId.set(r.id, r));
    return { rules: Array.from(byId.values()) };
  }

  /**
   * Apply governance rules to a module.
   * - Attach merged rules
   * - Run basic compliance checks (placeholder)
   * - Inject perf/audit metadata (placeholder)
   */
  async applyGovernance(
    module: Module,
    payload: { version?: string; compliance?: string[]; constraints?: Record<string, any> }
  ): Promise<GovernedModule> {
    if (!this.registry.has(module.type)) {
      await this.loadRules(module.type);
    }
    const rules = this.registry.get(module.type)!;
    const complianceResult = await this.checkCompliance(module, payload.compliance ?? []);

    return {
      ...module,
      governance: {
        version: payload.version,
        rules,
        compliance: complianceResult,
        audit: { generatedAt: new Date().toISOString() },
        performance: payload.constraints ?? {},
      },
    };
  }

  /** Run placeholder compliance checks based on requested standards. */
  private async checkCompliance(
    _module: Module,
    requirements: string[]
  ): Promise<{ compliant: boolean; results: any[]; recommendations: string[] }> {
    const results = requirements.map(req => ({
      target: req,
      passed: true,
      recommendation: `Keep ${req} controls enforced.`,
    }));
    return {
      compliant: results.every(r => r.passed),
      results,
      recommendations: results.filter(r => !r.passed).map(r => r.recommendation),
    };
  }
}
