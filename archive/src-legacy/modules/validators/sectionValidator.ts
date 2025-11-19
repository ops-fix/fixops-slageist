/**
 * 治理模块配置验证器
 * 验证section配置的完整性和有效性
 */

import { GovernanceSection } from '../types';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 验证治理section配置的完整性
 */
export function validateSectionConfig(section: GovernanceSection): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 必需字段验证
  if (!section.id) {
    errors.push('Section ID is required');
  }

  if (!section.label) {
    errors.push('Section label is required');
  }

  if (!section.icon) {
    warnings.push('Section icon is recommended for better UX');
  }

  // ID格式验证
  if (section.id && !/^[a-z0-9-]+$/.test(section.id)) {
    errors.push('Section ID must contain only lowercase letters, numbers, and hyphens');
  }

  // 通道配置验证
  if (section.channels && Array.isArray(section.channels)) {
    section.channels.forEach((channel, index) => {
      if (!channel.type) {
        errors.push(`Channel at index ${index} must have a type`);
      }
      if (!channel.endpoint && channel.type !== 'mock') {
        errors.push(`Channel at index ${index} must have an endpoint`);
      }
    });
  }

  // 权限验证
  if (section.requiredPermissions && Array.isArray(section.requiredPermissions)) {
    section.requiredPermissions.forEach((permission, index) => {
      if (typeof permission !== 'string') {
        errors.push(`Permission at index ${index} must be a string`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * 验证section配置数组的完整性
 */
export function validateSectionsConfig(sections: GovernanceSection[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const seenIds = new Set<string>();

  sections.forEach((section, index) => {
    const result = validateSectionConfig(section);

    // 检查ID唯一性
    if (section.id) {
      if (seenIds.has(section.id)) {
        errors.push(`Duplicate section ID: ${section.id} at index ${index}`);
      }
      seenIds.add(section.id);
    }

    errors.push(...result.errors);
    warnings.push(...result.warnings);
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * 验证环境特定的配置
 */
export function validateEnvironmentConfig(
  sections: GovernanceSection[],
  environment: string
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  sections.forEach((section, index) => {
    // 检查环境特定的配置
    if (section.environmentOverrides && section.environmentOverrides[environment]) {
      const override = section.environmentOverrides[environment];

      if (override.channels) {
        override.channels.forEach((channel, channelIndex) => {
          if (channel.endpoint && !isValidEndpoint(channel.endpoint, environment)) {
            warnings.push(
              `Endpoint for channel ${channelIndex} in section ${section.id} may not be valid for environment ${environment}`
            );
          }
        });
      }
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * 验证端点URL的有效性
 */
function isValidEndpoint(endpoint: string, environment: string): boolean {
  try {
    const url = new URL(endpoint);

    // 生产环境检查HTTPS
    if (environment === 'production' && url.protocol !== 'https:') {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}
