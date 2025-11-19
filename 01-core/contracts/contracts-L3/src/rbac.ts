/**
 * RBAC Service - Role-Based Access Control
 *
 * Provides role and permission management with wildcard support
 * and hierarchical permissions.
 */

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  tenantId: string;
  createdAt: Date;
}

export interface Permission {
  id: string;
  resource: string;
  action: string;
  description: string;
}

/**
 * RBACService class
 *
 * Manages roles, permissions, and access control checks.
 */
export class RBACService {
  private roles: Map<string, Role>;
  private permissions: Map<string, Permission>;
  private userRoles: Map<string, Set<string>>; // userId -> roleIds

  constructor() {
    this.roles = new Map();
    this.permissions = new Map();
    this.userRoles = new Map();
  }

  async initialize(): Promise<void> {
    // Define default permissions
    this.defineDefaultPermissions();
    // Define default roles
    this.defineDefaultRoles();
    console.log('[RBAC] Initialized');
  }

  /**
   * Create a new role
   */
  createRole(name: string, permissions: string[], tenantId: string, description?: string): Role {
    const role: Role = {
      id: this.generateId('role'),
      name,
      description: description || '',
      permissions,
      tenantId,
      createdAt: new Date(),
    };

    this.roles.set(role.id, role);
    return role;
  }

  /**
   * Assign role to user
   */
  assignRole(userId: string, roleId: string, tenantId: string): void {
    const role = this.roles.get(roleId);
    if (!role) {
      throw new Error(`Role not found: ${roleId}`);
    }

    if (role.tenantId !== tenantId) {
      throw new Error('Role does not belong to user tenant');
    }

    if (!this.userRoles.has(userId)) {
      this.userRoles.set(userId, new Set());
    }

    this.userRoles.get(userId)!.add(roleId);
  }

  /**
   * Remove role from user
   */
  removeRole(userId: string, roleId: string): void {
    const userRolesSet = this.userRoles.get(userId);
    if (userRolesSet) {
      userRolesSet.delete(roleId);
    }
  }

  /**
   * Check if user has permission
   */
  hasPermission(userId: string, permission: string): boolean {
    const userRolesSet = this.userRoles.get(userId);
    if (!userRolesSet) {
      return false;
    }

    // Get all user roles
    for (const roleId of userRolesSet) {
      const role = this.roles.get(roleId);
      if (!role) continue;

      // Check each permission in the role
      for (const rolePermission of role.permissions) {
        if (this.matchPermission(rolePermission, permission)) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Get user permissions
   */
  getUserPermissions(userId: string): string[] {
    const userRolesSet = this.userRoles.get(userId);
    if (!userRolesSet) {
      return [];
    }

    const permissions = new Set<string>();

    for (const roleId of userRolesSet) {
      const role = this.roles.get(roleId);
      if (role) {
        role.permissions.forEach(p => permissions.add(p));
      }
    }

    return Array.from(permissions);
  }

  /**
   * Get user roles
   */
  getUserRoles(userId: string): Role[] {
    const userRolesSet = this.userRoles.get(userId);
    if (!userRolesSet) {
      return [];
    }

    const roles: Role[] = [];
    for (const roleId of userRolesSet) {
      const role = this.roles.get(roleId);
      if (role) {
        roles.push(role);
      }
    }

    return roles;
  }

  /**
   * Match permission with wildcard support
   *
   * Supports:
   * - Exact match: "contracts:read" matches "contracts:read"
   * - Wildcard action: "contracts:*" matches "contracts:read", "contracts:write"
   * - Wildcard resource: "*:read" matches "contracts:read", "users:read"
   * - Full wildcard: "*:*" matches everything
   */
  private matchPermission(rolePermission: string, requestedPermission: string): boolean {
    const [roleResource, roleAction] = rolePermission.split(':');
    const [reqResource, reqAction] = requestedPermission.split(':');

    const resourceMatch = roleResource === '*' || roleResource === reqResource;
    const actionMatch = roleAction === '*' || roleAction === reqAction;

    return resourceMatch && actionMatch;
  }

  /**
   * Define default permissions
   */
  private defineDefaultPermissions(): void {
    const defaultPermissions = [
      { resource: 'contracts', action: 'read', description: 'Read contracts' },
      { resource: 'contracts', action: 'write', description: 'Create/update contracts' },
      { resource: 'contracts', action: 'delete', description: 'Delete contracts' },
      { resource: 'users', action: 'read', description: 'Read users' },
      { resource: 'users', action: 'write', description: 'Create/update users' },
      { resource: 'users', action: 'delete', description: 'Delete users' },
      { resource: 'roles', action: 'read', description: 'Read roles' },
      { resource: 'roles', action: 'write', description: 'Create/update roles' },
      { resource: 'audit', action: 'read', description: 'Read audit logs' },
    ];

    defaultPermissions.forEach(p => {
      const permission: Permission = {
        id: this.generateId('perm'),
        ...p,
      };
      this.permissions.set(permission.id, permission);
    });
  }

  /**
   * Define default roles
   */
  private defineDefaultRoles(): void {
    // Admin role - full access
    this.createRole('admin', ['*:*'], 'default', 'Administrator with full access');

    // User role - read-only contracts
    this.createRole('user', ['contracts:read'], 'default', 'Standard user with read access');

    // Editor role - read and write contracts
    this.createRole(
      'editor',
      ['contracts:read', 'contracts:write'],
      'default',
      'Editor with read/write access'
    );

    // Viewer role - read-only everything
    this.createRole('viewer', ['*:read'], 'default', 'Viewer with read-only access');
  }

  /**
   * Generate unique ID
   */
  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
