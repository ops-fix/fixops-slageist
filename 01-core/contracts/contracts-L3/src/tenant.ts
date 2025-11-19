/**
 * Multi-Tenancy Service
 *
 * Provides tenant isolation, resource quotas, and tenant management.
 */

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  active: boolean;
  quotas: TenantQuotas;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface TenantQuotas {
  maxContracts: number;
  maxUsers: number;
  maxStorage: number; // in bytes
  maxApiCalls: number; // per hour
}

export interface TenantUsage {
  contractCount: number;
  userCount: number;
  storageUsed: number;
  apiCallsThisHour: number;
}

/**
 * TenantService class
 *
 * Manages multi-tenant isolation, quotas, and resource limits.
 */
export class TenantService {
  private tenants: Map<string, Tenant>;
  private usage: Map<string, TenantUsage>;

  constructor() {
    this.tenants = new Map();
    this.usage = new Map();
  }

  async initialize(): Promise<void> {
    // Create default tenant
    this.createTenant('Default', 'default', {
      maxContracts: 1000,
      maxUsers: 100,
      maxStorage: 10 * 1024 * 1024 * 1024, // 10GB
      maxApiCalls: 10000,
    });

    console.log('[TENANT] Initialized');
  }

  /**
   * Create a new tenant
   */
  createTenant(
    name: string,
    slug: string,
    quotas: TenantQuotas,
    metadata?: Record<string, any>
  ): Tenant {
    // Check if slug already exists
    const existing = Array.from(this.tenants.values()).find(t => t.slug === slug);
    if (existing) {
      throw new Error(`Tenant with slug '${slug}' already exists`);
    }

    const tenant: Tenant = {
      id: this.generateId(),
      name,
      slug,
      active: true,
      quotas,
      metadata: metadata || {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tenants.set(tenant.id, tenant);

    // Initialize usage tracking
    this.usage.set(tenant.id, {
      contractCount: 0,
      userCount: 0,
      storageUsed: 0,
      apiCallsThisHour: 0,
    });

    return tenant;
  }

  /**
   * Get tenant by ID
   */
  getTenant(tenantId: string): Tenant | null {
    return this.tenants.get(tenantId) || null;
  }

  /**
   * Get tenant by slug
   */
  getTenantBySlug(slug: string): Tenant | null {
    return Array.from(this.tenants.values()).find(t => t.slug === slug) || null;
  }

  /**
   * Update tenant
   */
  updateTenant(tenantId: string, updates: Partial<Tenant>): void {
    const tenant = this.tenants.get(tenantId);
    if (!tenant) {
      throw new Error(`Tenant not found: ${tenantId}`);
    }

    Object.assign(tenant, updates, { updatedAt: new Date() });
    this.tenants.set(tenantId, tenant);
  }

  /**
   * Deactivate tenant
   */
  deactivateTenant(tenantId: string): void {
    const tenant = this.tenants.get(tenantId);
    if (tenant) {
      tenant.active = false;
      tenant.updatedAt = new Date();
      this.tenants.set(tenantId, tenant);
    }
  }

  /**
   * Check if tenant can create contract
   */
  canCreateContract(tenantId: string): boolean {
    const tenant = this.tenants.get(tenantId);
    const usage = this.usage.get(tenantId);

    if (!tenant || !usage) {
      return false;
    }

    if (!tenant.active) {
      return false;
    }

    return usage.contractCount < tenant.quotas.maxContracts;
  }

  /**
   * Increment contract count
   */
  incrementContractCount(tenantId: string): void {
    const usage = this.usage.get(tenantId);
    if (usage) {
      usage.contractCount++;
    }
  }

  /**
   * Decrement contract count
   */
  decrementContractCount(tenantId: string): void {
    const usage = this.usage.get(tenantId);
    if (usage && usage.contractCount > 0) {
      usage.contractCount--;
    }
  }

  /**
   * Check if tenant can create user
   */
  canCreateUser(tenantId: string): boolean {
    const tenant = this.tenants.get(tenantId);
    const usage = this.usage.get(tenantId);

    if (!tenant || !usage) {
      return false;
    }

    return usage.userCount < tenant.quotas.maxUsers;
  }

  /**
   * Increment user count
   */
  incrementUserCount(tenantId: string): void {
    const usage = this.usage.get(tenantId);
    if (usage) {
      usage.userCount++;
    }
  }

  /**
   * Check API rate limit
   */
  checkRateLimit(tenantId: string): boolean {
    const tenant = this.tenants.get(tenantId);
    const usage = this.usage.get(tenantId);

    if (!tenant || !usage) {
      return false;
    }

    return usage.apiCallsThisHour < tenant.quotas.maxApiCalls;
  }

  /**
   * Increment API call count
   */
  incrementApiCalls(tenantId: string): void {
    const usage = this.usage.get(tenantId);
    if (usage) {
      usage.apiCallsThisHour++;
    }
  }

  /**
   * Reset API call counter (should be called every hour)
   */
  resetApiCalls(): void {
    for (const usage of this.usage.values()) {
      usage.apiCallsThisHour = 0;
    }
  }

  /**
   * Get tenant usage
   */
  getTenantUsage(tenantId: string): TenantUsage | null {
    return this.usage.get(tenantId) || null;
  }

  /**
   * Get all tenants
   */
  getAllTenants(): Tenant[] {
    return Array.from(this.tenants.values());
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `tenant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
