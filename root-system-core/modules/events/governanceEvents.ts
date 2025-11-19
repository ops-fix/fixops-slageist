/**
 * 治理事件类型定义
 * 定义治理事件类型（SectionAdded、SectionUpdated、ChannelSwitched）
 */

import { GovernanceSection, GovernanceChannel } from '../types';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 治理事件基类接口
 */
export interface GovernanceEvent {
  id: string;
  type: GovernanceEventType;
  timestamp: string;
  source: string;
  metadata: EventMetadata;
}

/**
 * 治理事件类型
 */
export type GovernanceEventType =
  | 'SectionAdded'
  | 'SectionUpdated'
  | 'SectionRemoved'
  | 'ChannelSwitched'
  | 'ChannelFailed'
  | 'ConfigurationUpdated'
  | 'SecurityViolation'
  | 'HealthCheckFailed'
  | 'SelfHealingTriggered'
  | 'EvolutionStarted';

/**
 * Section添加事件
 */
export interface SectionAddedEvent extends GovernanceEvent {
  type: 'SectionAdded';
  section: GovernanceSection;
  context: {
    environment: string;
    userId?: string;
    reason: string;
  };
}

/**
 * Section更新事件
 */
export interface SectionUpdatedEvent extends GovernanceEvent {
  type: 'SectionUpdated';
  sectionId: string;
  previousVersion: string;
  newVersion: string;
  changes: SectionChange[];
  context: {
    environment: string;
    userId?: string;
    reason: string;
  };
}

/**
 * Section移除事件
 */
export interface SectionRemovedEvent extends GovernanceEvent {
  type: 'SectionRemoved';
  sectionId: string;
  section: GovernanceSection;
  context: {
    environment: string;
    userId?: string;
    reason: string;
  };
}

/**
 * 通道切换事件
 */
export interface ChannelSwitchedEvent extends GovernanceEvent {
  type: 'ChannelSwitched';
  sectionId: string;
  previousChannel: GovernanceChannel;
  newChannel: GovernanceChannel;
  reason: ChannelSwitchReason;
  context: {
    environment: string;
    automatic: boolean;
  };
}

/**
 * 通道失败事件
 */
export interface ChannelFailedEvent extends GovernanceEvent {
  type: 'ChannelFailed';
  sectionId: string;
  channel: GovernanceChannel;
  error: ChannelError;
  context: {
    environment: string;
    retryCount: number;
  };
}

/**
 * 配置更新事件
 */
export interface ConfigurationUpdatedEvent extends GovernanceEvent {
  type: 'ConfigurationUpdated';
  configId: string;
  previousVersion: string;
  newVersion: string;
  changes: ConfigChange[];
  context: {
    environment: string;
    userId?: string;
    deploymentStrategy: string;
  };
}

/**
 * 安全违规事件
 */
export interface SecurityViolationEvent extends GovernanceEvent {
  type: 'SecurityViolation';
  violationType: SecurityViolationType;
  sectionId?: string;
  channelId?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  details: SecurityViolationDetails;
  context: {
    environment: string;
    sourceIp?: string;
    userId?: string;
  };
}

/**
 * 健康检查失败事件
 */
export interface HealthCheckFailedEvent extends GovernanceEvent {
  type: 'HealthCheckFailed';
  checkType: HealthCheckType;
  component: string;
  error: string;
  context: {
    environment: string;
    consecutiveFailures: number;
  };
}

/**
 * 自我修复触发事件
 */
export interface SelfHealingTriggeredEvent extends GovernanceEvent {
  type: 'SelfHealingTriggered';
  component: string;
  issue: string;
  action: SelfHealingAction;
  context: {
    environment: string;
    automatic: boolean;
  };
}

/**
 * 演化开始事件
 */
export interface EvolutionStartedEvent extends GovernanceEvent {
  type: 'EvolutionStarted';
  evolutionType: EvolutionType;
  targetVersion: string;
  strategy: EvolutionStrategy;
  context: {
    environment: string;
    estimatedDuration: string;
    riskLevel: 'low' | 'medium' | 'high';
  };
}

/**
 * 事件元数据
 */
export interface EventMetadata {
  correlationId?: string;
  sequenceNumber?: number;
  priority: 'low' | 'normal' | 'high' | 'critical';
  ttl?: number; // 生存时间（秒）
  tags?: Record<string, string>;
}

/**
 * Section变更详情
 */
export interface SectionChange {
  field: string;
  oldValue: any;
  newValue: any;
  changeType: 'added' | 'modified' | 'removed';
}

/**
 * 配置变更详情
 */
export interface ConfigChange {
  path: string;
  oldValue: any;
  newValue: any;
  changeType: 'added' | 'modified' | 'removed';
}

/**
 * 通道错误信息
 */
export interface ChannelError {
  code: string;
  message: string;
  details?: any;
  stackTrace?: string;
}

/**
 * 安全违规详情
 */
export interface SecurityViolationDetails {
  description: string;
  impactedResources: string[];
  potentialImpact: string;
  recommendedAction: string;
}

/**
 * 自我修复动作
 */
export interface SelfHealingAction {
  type: 'restart' | 'rollback' | 'switch' | 'reconfigure';
  target: string;
  parameters: Record<string, any>;
}

/**
 * 演化策略
 */
export interface EvolutionStrategy {
  type: 'gradual' | 'immediate' | 'canary' | 'blue-green';
  parameters: Record<string, any>;
}

/**
 * 通道切换原因
 */
export type ChannelSwitchReason =
  | 'performance'
  | 'reliability'
  | 'security'
  | 'maintenance'
  | 'manual'
  | 'fallback';

/**
 * 安全违规类型
 */
export type SecurityViolationType =
  | 'unauthorized_access'
  | 'data_tampering'
  | 'signature_verification_failed'
  | 'encryption_breach'
  | 'policy_violation';

/**
 * 健康检查类型
 */
export type HealthCheckType =
  | 'channel_connectivity'
  | 'configuration_integrity'
  | 'security_policy'
  | 'performance'
  | 'dependency';

/**
 * 演化类型
 */
export type EvolutionType = 'configuration' | 'channel' | 'security' | 'performance' | 'feature';

/**
 * 事件工厂类
 */
export class GovernanceEventFactory {
  /**
   * 创建Section添加事件
   */
  static createSectionAdded(
    section: GovernanceSection,
    context: { environment: string; userId?: string; reason: string }
  ): SectionAddedEvent {
    return {
      id: this.generateEventId(),
      type: 'SectionAdded',
      timestamp: new Date().toISOString(),
      source: 'governance-system',
      metadata: {
        priority: 'normal',
        tags: {
          sectionId: section.id,
          environment: context.environment,
        },
      },
      section,
      context,
    };
  }

  /**
   * 创建Section更新事件
   */
  static createSectionUpdated(
    sectionId: string,
    previousVersion: string,
    newVersion: string,
    changes: SectionChange[],
    context: { environment: string; userId?: string; reason: string }
  ): SectionUpdatedEvent {
    return {
      id: this.generateEventId(),
      type: 'SectionUpdated',
      timestamp: new Date().toISOString(),
      source: 'governance-system',
      metadata: {
        priority: 'normal',
        tags: {
          sectionId,
          environment: context.environment,
        },
      },
      sectionId,
      previousVersion,
      newVersion,
      changes,
      context,
    };
  }

  /**
   * 创建通道切换事件
   */
  static createChannelSwitched(
    sectionId: string,
    previousChannel: GovernanceChannel,
    newChannel: GovernanceChannel,
    reason: ChannelSwitchReason,
    context: { environment: string; automatic: boolean }
  ): ChannelSwitchedEvent {
    return {
      id: this.generateEventId(),
      type: 'ChannelSwitched',
      timestamp: new Date().toISOString(),
      source: 'governance-system',
      metadata: {
        priority: 'normal',
        tags: {
          sectionId,
          environment: context.environment,
        },
      },
      sectionId,
      previousChannel,
      newChannel,
      reason,
      context,
    };
  }

  /**
   * 创建安全违规事件
   */
  static createSecurityViolation(
    violationType: SecurityViolationType,
    severity: 'low' | 'medium' | 'high' | 'critical',
    details: SecurityViolationDetails,
    context: { environment: string; sourceIp?: string; userId?: string },
    sectionId?: string,
    channelId?: string
  ): SecurityViolationEvent {
    return {
      id: this.generateEventId(),
      type: 'SecurityViolation',
      timestamp: new Date().toISOString(),
      source: 'security-system',
      metadata: {
        priority: severity === 'critical' ? 'critical' : 'high',
        tags: {
          sectionId,
          channelId,
          environment: context.environment,
          violationType,
        },
      },
      violationType,
      sectionId,
      channelId,
      severity,
      details,
      context,
    };
  }

  /**
   * 生成唯一事件ID
   */
  private static generateEventId(): string {
    return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * 事件工具函数
 */
export class EventUtils {
  /**
   * 检查事件是否属于特定类型
   */
  static isEventType<T extends GovernanceEvent>(
    event: GovernanceEvent,
    type: GovernanceEventType
  ): event is T {
    return event.type === type;
  }

  /**
   * 获取事件的严重性级别
   */
  static getEventSeverity(event: GovernanceEvent): 'low' | 'medium' | 'high' | 'critical' {
    switch (event.type) {
      case 'SecurityViolation':
        return event.severity;

      case 'HealthCheckFailed':
        return event.context.consecutiveFailures > 3 ? 'high' : 'medium';

      case 'ChannelFailed':
        return event.context.retryCount > 5 ? 'high' : 'medium';

      default:
        return event.metadata.priority === 'critical'
          ? 'high'
          : event.metadata.priority === 'high'
            ? 'medium'
            : 'low';
    }
  }

  /**
   * 检查事件是否需要立即处理
   */
  static requiresImmediateAction(event: GovernanceEvent): boolean {
    const severity = this.getEventSeverity(event);
    return severity === 'high' || severity === 'critical';
  }

  /**
   * 序列化事件用于存储或传输
   */
  static serializeEvent(event: GovernanceEvent): string {
    return JSON.stringify(event, null, 2);
  }

  /**
   * 反序列化事件
   */
  static deserializeEvent(eventString: string): GovernanceEvent {
    return JSON.parse(eventString);
  }
}
