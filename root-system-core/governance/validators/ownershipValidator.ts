/**
 * 所有權追蹤器 (Ownership Tracker)
 * 追蹤模組所有權、維護者、責任分配
 *
 * 核心功能：
 * - 追蹤模組所有權關係
 * - 管理維護者清單
 * - 處理所有權轉移
 * - 審計所有權變更
 */

import { governanceLogger } from '../../observability/governanceLogger'; // TODO: Check if this import is used
import { systemMetrics } from '../../observability/metricsCollector'; // TODO: Check if this import is used
import { governanceAuditSystem } from '../audit/auditLogger'; // TODO: Check if this import is used
import { ModuleOwnership } from './conflictDetector';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 所有權記錄
 */
export interface OwnershipRecord {
  moduleId: string;
  moduleName: string;
  ownership: ModuleOwnership;
  createdAt: number;
  updatedAt: number;
  history: OwnershipHistoryEntry[];
}

/**
 * 所有權歷史條目
 */
export interface OwnershipHistoryEntry {
  timestamp: number;
  action:
    | 'created'
    | 'owner_changed'
    | 'maintainer_added'
    | 'maintainer_removed'
    | 'contact_updated';
  performedBy: string;
  oldValue?: any;
  newValue?: any;
  reason?: string;
}

/**
 * 所有權轉移請求
 */
export interface OwnershipTransferRequest {
  moduleId: string;
  currentOwner: string;
  newOwner: string;
  reason: string;
  requestedBy: string;
  approvalRequired: boolean;
}

/**
 * 維護者請求
 */
export interface MaintainerRequest {
  moduleId: string;
  maintainer: string;
  action: 'add' | 'remove';
  reason: string;
  requestedBy: string;
}

/**
 * 所有權查詢選項
 */
export interface OwnershipQueryOptions {
  owner?: string;
  team?: string;
  maintainer?: string;
  includeHistory?: boolean;
}

/**
 * 所有權統計
 */
export interface OwnershipStatistics {
  totalModules: number;
  modulesByOwner: Record<string, number>;
  modulesByTeam: Record<string, number>;
  orphanedModules: number;
  averageMaintainersPerModule: number;
}

/**
 * 所有權追蹤器類
 */
export class OwnershipTracker {
  private ownershipRegistry: Map<string, OwnershipRecord> = new Map();
  private ownerIndex: Map<string, Set<string>> = new Map();
  private teamIndex: Map<string, Set<string>> = new Map();
  private maintainerIndex: Map<string, Set<string>> = new Map();

  constructor() {
    governanceLogger.info('所有權追蹤器已初始化');
  }

  /**
   * 註冊模組所有權
   */
  async registerOwnership(
    moduleId: string,
    moduleName: string,
    ownership: ModuleOwnership,
    registeredBy: string
  ): Promise<boolean> {
    governanceLogger.info('註冊模組所有權', {
      moduleId,
      moduleName,
      owner: ownership.owner,
    });

    try {
      // 檢查是否已註冊
      if (this.ownershipRegistry.has(moduleId)) {
        governanceLogger.warn('所有權已註冊', {
          moduleId,
        });
        return false;
      }

      // 驗證所有權資訊
      if (!ownership.owner || !ownership.contact) {
        governanceLogger.error('所有權資訊不完整', {
          moduleId,
          hasOwner: !!ownership.owner,
          hasContact: !!ownership.contact,
        });
        return false;
      }

      // 創建所有權記錄
      const record: OwnershipRecord = {
        moduleId,
        moduleName,
        ownership,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        history: [
          {
            timestamp: Date.now(),
            action: 'created',
            performedBy: registeredBy,
            newValue: ownership,
          },
        ],
      };

      // 註冊
      this.ownershipRegistry.set(moduleId, record);

      // 更新索引
      this.updateIndexes(moduleId, ownership);

      // 記錄指標
      systemMetrics.recordValue('ownership_registered', 1, {
        moduleId,
        owner: ownership.owner,
        team: ownership.team,
      });

      // 記錄審計事件
      governanceAuditSystem.recordEvent({
        type: governanceAuditSystem.AuditEventType.CONFIGURATION_CHANGE,
        severity: governanceAuditSystem.AuditSeverity.LOW,
        source: 'ownership-tracker',
        action: 'ownership_registered',
        resource: moduleId,
        outcome: 'success',
        details: record,
      });

      governanceLogger.info('所有權註冊成功', {
        moduleId,
        owner: ownership.owner,
      });

      return true;
    } catch (error) {
      governanceLogger.error('所有權註冊失敗', {
        moduleId,
        error: (error as Error).message,
      });
      return false;
    }
  }

  /**
   * 轉移所有權
   */
  async transferOwnership(request: OwnershipTransferRequest): Promise<boolean> {
    governanceLogger.info('轉移模組所有權', {
      moduleId: request.moduleId,
      from: request.currentOwner,
      to: request.newOwner,
    });

    try {
      const record = this.ownershipRegistry.get(request.moduleId);
      if (!record) {
        governanceLogger.warn('所有權記錄不存在', {
          moduleId: request.moduleId,
        });
        return false;
      }

      // 驗證當前所有者
      if (record.ownership.owner !== request.currentOwner) {
        governanceLogger.error('當前所有者不匹配', {
          moduleId: request.moduleId,
          expected: request.currentOwner,
          actual: record.ownership.owner,
        });
        return false;
      }

      // 移除舊索引
      this.removeFromIndex(this.ownerIndex, record.ownership.owner, request.moduleId);

      // 更新所有者
      const oldOwner = record.ownership.owner;
      record.ownership.owner = request.newOwner;
      record.updatedAt = Date.now();

      // 添加歷史記錄
      record.history.push({
        timestamp: Date.now(),
        action: 'owner_changed',
        performedBy: request.requestedBy,
        oldValue: oldOwner,
        newValue: request.newOwner,
        reason: request.reason,
      });

      // 更新索引
      this.addToIndex(this.ownerIndex, request.newOwner, request.moduleId);

      // 記錄指標
      systemMetrics.recordValue('ownership_transferred', 1, {
        moduleId: request.moduleId,
        from: oldOwner,
        to: request.newOwner,
      });

      // 記錄審計事件
      governanceAuditSystem.recordEvent({
        type: governanceAuditSystem.AuditEventType.CONFIGURATION_CHANGE,
        severity: governanceAuditSystem.AuditSeverity.MEDIUM,
        source: 'ownership-tracker',
        action: 'ownership_transferred',
        resource: request.moduleId,
        outcome: 'success',
        details: request,
      });

      governanceLogger.info('所有權轉移成功', {
        moduleId: request.moduleId,
        newOwner: request.newOwner,
      });

      return true;
    } catch (error) {
      governanceLogger.error('所有權轉移失敗', {
        moduleId: request.moduleId,
        error: (error as Error).message,
      });
      return false;
    }
  }

  /**
   * 添加維護者
   */
  async addMaintainer(request: MaintainerRequest): Promise<boolean> {
    if (request.action !== 'add') {
      return false;
    }

    governanceLogger.info('添加模組維護者', {
      moduleId: request.moduleId,
      maintainer: request.maintainer,
    });

    try {
      const record = this.ownershipRegistry.get(request.moduleId);
      if (!record) {
        governanceLogger.warn('所有權記錄不存在', {
          moduleId: request.moduleId,
        });
        return false;
      }

      // 檢查是否已存在
      if (record.ownership.maintainers.includes(request.maintainer)) {
        governanceLogger.warn('維護者已存在', {
          moduleId: request.moduleId,
          maintainer: request.maintainer,
        });
        return false;
      }

      // 添加維護者
      record.ownership.maintainers.push(request.maintainer);
      record.updatedAt = Date.now();

      // 添加歷史記錄
      record.history.push({
        timestamp: Date.now(),
        action: 'maintainer_added',
        performedBy: request.requestedBy,
        newValue: request.maintainer,
        reason: request.reason,
      });

      // 更新索引
      this.addToIndex(this.maintainerIndex, request.maintainer, request.moduleId);

      // 記錄指標
      systemMetrics.recordValue('maintainer_added', 1, {
        moduleId: request.moduleId,
        maintainer: request.maintainer,
      });

      // 記錄審計事件
      governanceAuditSystem.recordEvent({
        type: governanceAuditSystem.AuditEventType.CONFIGURATION_CHANGE,
        severity: governanceAuditSystem.AuditSeverity.LOW,
        source: 'ownership-tracker',
        action: 'maintainer_added',
        resource: request.moduleId,
        outcome: 'success',
        details: request,
      });

      governanceLogger.info('維護者添加成功', {
        moduleId: request.moduleId,
        maintainer: request.maintainer,
      });

      return true;
    } catch (error) {
      governanceLogger.error('添加維護者失敗', {
        moduleId: request.moduleId,
        error: (error as Error).message,
      });
      return false;
    }
  }

  /**
   * 移除維護者
   */
  async removeMaintainer(request: MaintainerRequest): Promise<boolean> {
    if (request.action !== 'remove') {
      return false;
    }

    governanceLogger.info('移除模組維護者', {
      moduleId: request.moduleId,
      maintainer: request.maintainer,
    });

    try {
      const record = this.ownershipRegistry.get(request.moduleId);
      if (!record) {
        governanceLogger.warn('所有權記錄不存在', {
          moduleId: request.moduleId,
        });
        return false;
      }

      // 檢查維護者是否存在
      const index = record.ownership.maintainers.indexOf(request.maintainer);
      if (index === -1) {
        governanceLogger.warn('維護者不存在', {
          moduleId: request.moduleId,
          maintainer: request.maintainer,
        });
        return false;
      }

      // 移除維護者
      record.ownership.maintainers.splice(index, 1);
      record.updatedAt = Date.now();

      // 添加歷史記錄
      record.history.push({
        timestamp: Date.now(),
        action: 'maintainer_removed',
        performedBy: request.requestedBy,
        oldValue: request.maintainer,
        reason: request.reason,
      });

      // 更新索引
      this.removeFromIndex(this.maintainerIndex, request.maintainer, request.moduleId);

      // 記錄指標
      systemMetrics.recordValue('maintainer_removed', 1, {
        moduleId: request.moduleId,
        maintainer: request.maintainer,
      });

      // 記錄審計事件
      governanceAuditSystem.recordEvent({
        type: governanceAuditSystem.AuditEventType.CONFIGURATION_CHANGE,
        severity: governanceAuditSystem.AuditSeverity.LOW,
        source: 'ownership-tracker',
        action: 'maintainer_removed',
        resource: request.moduleId,
        outcome: 'success',
        details: request,
      });

      governanceLogger.info('維護者移除成功', {
        moduleId: request.moduleId,
        maintainer: request.maintainer,
      });

      return true;
    } catch (error) {
      governanceLogger.error('移除維護者失敗', {
        moduleId: request.moduleId,
        error: (error as Error).message,
      });
      return false;
    }
  }

  /**
   * 更新聯絡資訊
   */
  async updateContact(
    moduleId: string,
    newContact: string,
    updatedBy: string,
    reason?: string
  ): Promise<boolean> {
    governanceLogger.info('更新聯絡資訊', {
      moduleId,
      newContact,
    });

    try {
      const record = this.ownershipRegistry.get(moduleId);
      if (!record) {
        governanceLogger.warn('所有權記錄不存在', {
          moduleId,
        });
        return false;
      }

      const oldContact = record.ownership.contact;
      record.ownership.contact = newContact;
      record.updatedAt = Date.now();

      // 添加歷史記錄
      record.history.push({
        timestamp: Date.now(),
        action: 'contact_updated',
        performedBy: updatedBy,
        oldValue: oldContact,
        newValue: newContact,
        reason,
      });

      // 記錄審計事件
      governanceAuditSystem.recordEvent({
        type: governanceAuditSystem.AuditEventType.CONFIGURATION_CHANGE,
        severity: governanceAuditSystem.AuditSeverity.LOW,
        source: 'ownership-tracker',
        action: 'contact_updated',
        resource: moduleId,
        outcome: 'success',
        details: { oldContact, newContact, reason },
      });

      return true;
    } catch (error) {
      governanceLogger.error('更新聯絡資訊失敗', {
        moduleId,
        error: (error as Error).message,
      });
      return false;
    }
  }

  /**
   * 查詢所有權
   */
  queryOwnership(options: OwnershipQueryOptions): OwnershipRecord[] {
    let results = Array.from(this.ownershipRegistry.values());

    if (options.owner) {
      const moduleIds = this.ownerIndex.get(options.owner);
      if (moduleIds) {
        results = results.filter(r => moduleIds.has(r.moduleId));
      } else {
        return [];
      }
    }

    if (options.team) {
      const moduleIds = this.teamIndex.get(options.team);
      if (moduleIds) {
        results = results.filter(r => moduleIds.has(r.moduleId));
      } else {
        return [];
      }
    }

    if (options.maintainer) {
      const moduleIds = this.maintainerIndex.get(options.maintainer);
      if (moduleIds) {
        results = results.filter(r => moduleIds.has(r.moduleId));
      } else {
        return [];
      }
    }

    if (!options.includeHistory) {
      results = results.map(r => ({
        ...r,
        history: [],
      }));
    }

    return results;
  }

  /**
   * 取得模組所有權
   */
  getOwnership(moduleId: string): OwnershipRecord | null {
    return this.ownershipRegistry.get(moduleId) || null;
  }

  /**
   * 取得統計資訊
   */
  getStatistics(): OwnershipStatistics {
    const modulesByOwner: Record<string, number> = {};
    const modulesByTeam: Record<string, number> = {};
    let orphanedModules = 0;
    let totalMaintainers = 0;

    for (const record of this.ownershipRegistry.values()) {
      // 按所有者統計
      const owner = record.ownership.owner || 'orphaned';
      modulesByOwner[owner] = (modulesByOwner[owner] || 0) + 1;

      if (!record.ownership.owner) {
        orphanedModules++;
      }

      // 按團隊統計
      if (record.ownership.team) {
        const team = record.ownership.team;
        modulesByTeam[team] = (modulesByTeam[team] || 0) + 1;
      }

      // 統計維護者
      totalMaintainers += record.ownership.maintainers.length;
    }

    return {
      totalModules: this.ownershipRegistry.size,
      modulesByOwner,
      modulesByTeam,
      orphanedModules,
      averageMaintainersPerModule:
        this.ownershipRegistry.size > 0 ? totalMaintainers / this.ownershipRegistry.size : 0,
    };
  }

  /**
   * 更新索引
   */
  private updateIndexes(moduleId: string, ownership: ModuleOwnership): void {
    // 所有者索引
    if (ownership.owner) {
      this.addToIndex(this.ownerIndex, ownership.owner, moduleId);
    }

    // 團隊索引
    if (ownership.team) {
      this.addToIndex(this.teamIndex, ownership.team, moduleId);
    }

    // 維護者索引
    for (const maintainer of ownership.maintainers) {
      this.addToIndex(this.maintainerIndex, maintainer, moduleId);
    }
  }

  /**
   * 添加到索引
   */
  private addToIndex(index: Map<string, Set<string>>, key: string, moduleId: string): void {
    if (!index.has(key)) {
      index.set(key, new Set());
    }
    index.get(key)!.add(moduleId);
  }

  /**
   * 從索引移除
   */
  private removeFromIndex(index: Map<string, Set<string>>, key: string, moduleId: string): void {
    const set = index.get(key);
    if (set) {
      set.delete(moduleId);
      if (set.size === 0) {
        index.delete(key);
      }
    }
  }

  /**
   * 匯出所有權資料
   */
  exportOwnership(): Record<string, any> {
    const data: Record<string, any> = {};

    for (const [moduleId, record] of this.ownershipRegistry.entries()) {
      data[moduleId] = {
        ...record,
        ownership: { ...record.ownership },
      };
    }

    return data;
  }

  /**
   * 匯入所有權資料
   */
  async importOwnership(data: Record<string, any>): Promise<number> {
    let imported = 0;

    for (const [moduleId, recordData] of Object.entries(data)) {
      try {
        const record = recordData as OwnershipRecord;
        this.ownershipRegistry.set(moduleId, record);
        this.updateIndexes(moduleId, record.ownership);
        imported++;
      } catch (error) {
        governanceLogger.error('匯入所有權記錄失敗', {
          moduleId,
          error: (error as Error).message,
        });
      }
    }

    governanceLogger.info('所有權資料匯入完成', {
      imported,
      total: Object.keys(data).length,
    });

    return imported;
  }
}

// 全局所有權追蹤器實例
export const ownershipTracker = new OwnershipTracker();
