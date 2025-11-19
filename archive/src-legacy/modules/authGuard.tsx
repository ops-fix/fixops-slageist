/**
 * 认证守卫组件
 * 控制用户访问权限（RBAC/ABAC）
 */

import React from 'react'; // TODO: Check if this import is used
import { useAuth } from '../hooks/useAuth'; // TODO: Check if this import is used
import { Permission, UserRole } from './types';  // TODO: Check if this import is used
// TODO: Check if this import is used
interface AuthGuardProps {
  children: React.ReactNode;
  requiredPermissions?: Permission[];
  requiredRole?: UserRole;
  fallback?: React.ReactNode;
}

/**
 * 认证守卫组件
 * 检查用户权限并决定是否渲染子组件
 */
export const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  requiredPermissions = [],
  requiredRole,
  fallback = <DefaultFallback />,
}) => {
  const { user, hasPermission, hasRole, isLoading } = useAuth();

  // 加载状态
  if (isLoading) {
    return <div className="auth-loading">Checking permissions...</div>;
  }

  // 未认证用户
  if (!user) {
    return <>{fallback}</>;
  }

  // 检查角色权限
  if (requiredRole && !hasRole(requiredRole)) {
    return <>{fallback}</>;
  }

  // 检查具体权限
  if (requiredPermissions.length > 0) {
    const hasAllPermissions = requiredPermissions.every(permission => hasPermission(permission));

    if (!hasAllPermissions) {
      return <>{fallback}</>;
    }
  }

  // 权限检查通过，渲染子组件
  return <>{children}</>;
};

/**
 * 权限检查钩子
 */
export function usePermissionGuard() {
  const { hasPermission, hasRole } = useAuth();

  return {
    /**
     * 检查是否拥有所有指定权限
     */
    hasAllPermissions: (permissions: Permission[]): boolean => {
      return permissions.every(permission => hasPermission(permission));
    },

    /**
     * 检查是否拥有任意指定权限
     */
    hasAnyPermission: (permissions: Permission[]): boolean => {
      return permissions.some(permission => hasPermission(permission));
    },

    /**
     * 检查是否拥有指定角色
     */
    hasRole: (role: UserRole): boolean => {
      return hasRole(role);
    },

    /**
     * 检查是否拥有任意指定角色
     */
    hasAnyRole: (roles: UserRole[]): boolean => {
      return roles.some(role => hasRole(role));
    },
  };
}

/**
 * 高阶组件：权限包装器
 */
export function withAuthGuard<P extends object>(
  Component: React.ComponentType<P>,
  requiredPermissions?: Permission[],
  requiredRole?: UserRole
): React.FC<P> {
  return function WithAuthGuard(props: P) {
    return (
      <AuthGuard requiredPermissions={requiredPermissions} requiredRole={requiredRole}>
        <Component {...props} />
      </AuthGuard>
    );
  };
}

/**
 * 条件渲染包装器
 */
export function ConditionalRender({
  children,
  condition,
  fallback,
}: {
  children: React.ReactNode;
  condition: boolean;
  fallback?: React.ReactNode;
}) {
  return condition ? <>{children}</> : <>{fallback}</>;
}

/**
 * 默认权限拒绝界面
 */
const DefaultFallback: React.FC = () => {
  return (
    <div className="auth-fallback">
      <div className="auth-fallback-content">
        <h3>Access Denied</h3>
        <p>You don't have permission to access this resource.</p>
        <div className="auth-fallback-actions">
          <button onClick={() => (window.location.href = '/')} className="auth-fallback-button">
            Go Home
          </button>
          <button onClick={() => window.history.back()} className="auth-fallback-button secondary">
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * 权限工具函数
 */
export class PermissionUtils {
  /**
   * 解析权限字符串
   */
  static parsePermission(permission: string): ParsedPermission {
    const parts = permission.split(':');

    if (parts.length !== 3) {
      throw new Error(`Invalid permission format: ${permission}`);
    }

    return {
      resource: parts[0],
      action: parts[1] as PermissionAction,
      scope: parts[2] as PermissionScope,
    };
  }

  /**
   * 构建权限字符串
   */
  static buildPermission(
    resource: string,
    action: PermissionAction,
    scope: PermissionScope
  ): string {
    return `${resource}:${action}:${scope}`;
  }

  /**
   * 检查权限是否匹配模式
   */
  static matchesPermission(pattern: string, permission: string): boolean {
    const patternParts = pattern.split(':');
    const permissionParts = permission.split(':');

    if (patternParts.length !== 3 || permissionParts.length !== 3) {
      return false;
    }

    // 检查每个部分是否匹配（支持通配符）
    for (let i = 0; i < 3; i++) {
      if (patternParts[i] !== '*' && patternParts[i] !== permissionParts[i]) {
        return false;
      }
    }

    return true;
  }

  /**
   * 获取用户可访问的资源列表
   */
  static getAccessibleResources(permissions: string[]): string[] {
    const resources = new Set<string>();

    permissions.forEach(permission => {
      const parsed = this.parsePermission(permission);
      resources.add(parsed.resource);
    });

    return Array.from(resources);
  }
}

export type PermissionAction = 'read' | 'write' | 'delete' | 'admin';
export type PermissionScope = 'own' | 'team' | 'all';

export interface ParsedPermission {
  resource: string;
  action: PermissionAction;
  scope: PermissionScope;
}
