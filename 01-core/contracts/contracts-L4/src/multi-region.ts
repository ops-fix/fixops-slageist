/**
 * Multi-Region Manager
 *
 * Manages deployment across multiple cloud regions
 * with health monitoring and traffic routing
 */

export interface Region {
  id: string;
  name: string;
  provider: 'aws' | 'gcp' | 'azure';
  location: string;
  isPrimary: boolean;
  endpoints: {
    api: string;
    database: string;
    cache: string;
  };
  healthStatus: 'healthy' | 'degraded' | 'down';
  latency: number; // ms
  lastHealthCheck: Date;
}

export interface RegionConfig {
  regions: Array<{
    id: string;
    name: string;
    provider: 'aws' | 'gcp' | 'azure';
    location: string;
    isPrimary: boolean;
    endpoints: {
      api: string;
      database: string;
      cache: string;
    };
  }>;
  healthCheckInterval: number; // ms
  failoverThreshold: number; // consecutive failures
}

export interface TrafficDistribution {
  regionId: string;
  weight: number; // 0-100
}

/**
 * MultiRegionManager - Manages multi-region deployments
 */
export class MultiRegionManager {
  private regions: Map<string, Region>;
  private config: RegionConfig;
  private healthCheckInterval?: NodeJS.Timeout;
  private failureCount: Map<string, number>;

  constructor(config: RegionConfig) {
    this.config = config;
    this.regions = new Map();
    this.failureCount = new Map();

    // Initialize regions
    config.regions.forEach(r => {
      const region: Region = {
        ...r,
        healthStatus: 'healthy',
        latency: 0,
        lastHealthCheck: new Date(),
      };
      this.regions.set(r.id, region);
      this.failureCount.set(r.id, 0);
    });
  }

  async initialize(): Promise<void> {
    // Start health monitoring
    this.startHealthChecks();
    console.log('[MULTI-REGION] Initialized with', this.regions.size, 'regions');
  }

  async shutdown(): Promise<void> {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
  }

  /**
   * Get all regions
   */
  getRegions(): Region[] {
    return Array.from(this.regions.values());
  }

  /**
   * Get healthy regions
   */
  getHealthyRegions(): Region[] {
    return this.getRegions().filter(r => r.healthStatus === 'healthy');
  }

  /**
   * Get primary region
   */
  getPrimaryRegion(): Region | null {
    return this.getRegions().find(r => r.isPrimary) || null;
  }

  /**
   * Get region by ID
   */
  getRegion(regionId: string): Region | null {
    return this.regions.get(regionId) || null;
  }

  /**
   * Get nearest healthy region based on latency
   */
  getNearestRegion(): Region | null {
    const healthy = this.getHealthyRegions();
    if (healthy.length === 0) return null;

    return healthy.reduce((nearest, current) =>
      current.latency < nearest.latency ? current : nearest
    );
  }

  /**
   * Calculate optimal traffic distribution
   */
  getTrafficDistribution(): TrafficDistribution[] {
    const healthy = this.getHealthyRegions();
    if (healthy.length === 0) return [];

    // Weight by inverse latency
    const totalInverseLatency = healthy.reduce((sum, r) => sum + 1 / (r.latency + 1), 0);

    return healthy.map(r => ({
      regionId: r.id,
      weight: Math.round((1 / (r.latency + 1) / totalInverseLatency) * 100),
    }));
  }

  /**
   * Check health of a specific region
   */
  async checkRegionHealth(regionId: string): Promise<boolean> {
    const region = this.regions.get(regionId);
    if (!region) return false;

    try {
      const startTime = Date.now();

      // Simple HTTP health check to API endpoint
      const response = await fetch(`${region.endpoints.api}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });

      const latency = Date.now() - startTime;
      const isHealthy = response.ok;

      // Update region status
      region.latency = latency;
      region.lastHealthCheck = new Date();

      if (isHealthy) {
        region.healthStatus = latency > 1000 ? 'degraded' : 'healthy';
        this.failureCount.set(regionId, 0);
      } else {
        const failures = (this.failureCount.get(regionId) || 0) + 1;
        this.failureCount.set(regionId, failures);

        if (failures >= this.config.failoverThreshold) {
          region.healthStatus = 'down';
          console.error(`[MULTI-REGION] Region ${regionId} is DOWN after ${failures} failures`);
        } else {
          region.healthStatus = 'degraded';
        }
      }

      this.regions.set(regionId, region);
      return isHealthy;
    } catch (error) {
      console.error(`[MULTI-REGION] Health check failed for ${regionId}:`, error);

      const failures = (this.failureCount.get(regionId) || 0) + 1;
      this.failureCount.set(regionId, failures);

      if (region) {
        region.healthStatus = failures >= this.config.failoverThreshold ? 'down' : 'degraded';
        region.lastHealthCheck = new Date();
        this.regions.set(regionId, region);
      }

      return false;
    }
  }

  /**
   * Check health of all regions
   */
  async checkAllRegions(): Promise<Map<string, boolean>> {
    const results = new Map<string, boolean>();

    await Promise.all(
      Array.from(this.regions.keys()).map(async regionId => {
        const healthy = await this.checkRegionHealth(regionId);
        results.set(regionId, healthy);
      })
    );

    return results;
  }

  /**
   * Get region statistics
   */
  getRegionStats(): {
    total: number;
    healthy: number;
    degraded: number;
    down: number;
    averageLatency: number;
  } {
    const regions = this.getRegions();
    const healthy = regions.filter(r => r.healthStatus === 'healthy').length;
    const degraded = regions.filter(r => r.healthStatus === 'degraded').length;
    const down = regions.filter(r => r.healthStatus === 'down').length;
    const averageLatency = regions.reduce((sum, r) => sum + r.latency, 0) / regions.length;

    return {
      total: regions.length,
      healthy,
      degraded,
      down,
      averageLatency: Math.round(averageLatency),
    };
  }

  /**
   * Start periodic health checks
   */
  private startHealthChecks(): void {
    this.healthCheckInterval = setInterval(async () => {
      await this.checkAllRegions();

      const stats = this.getRegionStats();
      console.log(
        `[MULTI-REGION] Health: ${stats.healthy}/${stats.total} healthy, avg latency: ${stats.averageLatency}ms`
      );

      // Alert if primary is down
      const primary = this.getPrimaryRegion();
      if (primary && primary.healthStatus === 'down') {
        console.error('[MULTI-REGION] PRIMARY REGION IS DOWN!');
      }
    }, this.config.healthCheckInterval);
  }
}
