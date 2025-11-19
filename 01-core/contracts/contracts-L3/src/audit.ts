/**
 * Audit Logging Service
 *
 * Provides comprehensive audit logging for compliance and security.
 */

export interface AuditLog {
  id: string;
  timestamp: Date;
  tenantId: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  changes?: any;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  success: boolean;
  errorMessage?: string;
}

export interface AuditQuery {
  tenantId?: string;
  userId?: string;
  action?: string;
  resource?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
}

/**
 * AuditService class
 *
 * Records and retrieves audit logs for compliance and security monitoring.
 */
export class AuditService {
  private logs: AuditLog[];
  private retentionDays: number;

  constructor(retentionDays: number = 365) {
    this.logs = [];
    this.retentionDays = retentionDays;
  }

  async initialize(): Promise<void> {
    // Schedule cleanup
    setInterval(() => this.cleanup(), 24 * 60 * 60 * 1000); // Daily
    console.log('[AUDIT] Initialized');
  }

  /**
   * Log an audit event
   */
  log(event: Omit<AuditLog, 'id' | 'timestamp'>): void {
    const auditLog: AuditLog = {
      id: this.generateId(),
      timestamp: new Date(),
      ...event,
    };

    this.logs.push(auditLog);
  }

  /**
   * Query audit logs
   */
  query(query: AuditQuery): AuditLog[] {
    let results = [...this.logs];

    // Filter by tenant
    if (query.tenantId) {
      results = results.filter(log => log.tenantId === query.tenantId);
    }

    // Filter by user
    if (query.userId) {
      results = results.filter(log => log.userId === query.userId);
    }

    // Filter by action
    if (query.action) {
      results = results.filter(log => log.action === query.action);
    }

    // Filter by resource
    if (query.resource) {
      results = results.filter(log => log.resource === query.resource);
    }

    // Filter by date range
    if (query.startDate) {
      results = results.filter(log => log.timestamp >= query.startDate!);
    }

    if (query.endDate) {
      results = results.filter(log => log.timestamp <= query.endDate!);
    }

    // Sort by timestamp descending
    results.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Apply limit
    if (query.limit) {
      results = results.slice(0, query.limit);
    }

    return results;
  }

  /**
   * Get audit logs for a specific resource
   */
  getResourceHistory(resource: string, resourceId: string, limit: number = 50): AuditLog[] {
    return this.logs
      .filter(log => log.resource === resource && log.resourceId === resourceId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get recent activity
   */
  getRecentActivity(tenantId: string, limit: number = 100): AuditLog[] {
    return this.logs
      .filter(log => log.tenantId === tenantId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get statistics
   */
  getStats(tenantId?: string): {
    totalLogs: number;
    successfulActions: number;
    failedActions: number;
    uniqueUsers: number;
    actionBreakdown: Record<string, number>;
  } {
    let logs = this.logs;

    if (tenantId) {
      logs = logs.filter(log => log.tenantId === tenantId);
    }

    const uniqueUsers = new Set(logs.map(log => log.userId));
    const actionBreakdown: Record<string, number> = {};

    for (const log of logs) {
      actionBreakdown[log.action] = (actionBreakdown[log.action] || 0) + 1;
    }

    return {
      totalLogs: logs.length,
      successfulActions: logs.filter(log => log.success).length,
      failedActions: logs.filter(log => !log.success).length,
      uniqueUsers: uniqueUsers.size,
      actionBreakdown,
    };
  }

  /**
   * Cleanup old logs
   */
  private cleanup(): void {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.retentionDays);

    this.logs = this.logs.filter(log => log.timestamp >= cutoffDate);

    console.log(`[AUDIT] Cleaned up logs older than ${this.retentionDays} days`);
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
