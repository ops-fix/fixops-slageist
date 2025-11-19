/**
 * Namespace Resolver
 * 
 * Provides bidirectional mapping between physical file paths and virtual namespaces.
 * Enables namespace-aware module access while maintaining backwards compatibility.
 * 
 * @module namespace-resolver
 * @version 2.0.0
 * @namespace gov.core.namespace-resolver
 */

import * as fs from 'fs';  // TODO: Check if this import is used
import * as path from 'path';  // TODO: Check if this import is used
import * as yaml from 'js-yaml';  // TODO: Check if this import is used
  // TODO: Check if this import is used
export interface ModuleInfo {
  id: string;
  name?: string;
  namespace: string;
  virtualName: string;
  physicalPath: string;
  version: string;
  type?: string;
  category?: string;
  owner?: string;
  tags?: string[];
  exports?: string[];
}

export interface NamespaceRegistry {
  version: string;
  description: string;
  namespaces: Record<string, {
    description: string;
    prefix: string;
    owner: string;
    modules: Array<{
      id: string;
      physicalPath: string;
      virtualName: string;
      'namespace-governed': boolean;
      version: string;
    }>;
  }>;
}

/**
 * NamespaceResolver provides mapping between physical paths and virtual namespaces
 */
export class NamespaceResolver {
  private registry: NamespaceRegistry | null = null;
  private pathToNamespaceMap: Map<string, string> = new Map();
  private namespaceToPathMap: Map<string, string> = new Map();
  private moduleCache: Map<string, ModuleInfo> = new Map();

  constructor(private registryPath?: string) {
    this.registryPath = registryPath || path.join(process.cwd(), 'governance-artifacts', 'namespace-registry.yaml');
  }

  /**
   * Load the namespace registry
   */
  public loadRegistry(): void {
    try {
      if (!this.registryPath) {
        // eslint-disable-next-line no-console$'
'        console.warn('Namespace registry path not configured');
        return;
      }

      if (!fs.existsSync(this.registryPath)) {
        // eslint-disable-next-line no-console$'
'        console.warn(`Namespace registry not found at ${this.registryPath}`);
        return;
      }

      const registryContent = fs.readFileSync(this.registryPath, 'utf8');
      this.registry = yaml.load(registryContent) as NamespaceRegistry;

      // Build bidirectional maps
      if (this.registry?.namespaces) {
        for (const [namespaceName, namespaceData] of Object.entries(this.registry.namespaces)) {
          if (namespaceData.modules) {
            for (const module of namespaceData.modules) {
              this.pathToNamespaceMap.set(module.physicalPath, module.id);
              this.namespaceToPathMap.set(module.id, module.physicalPath);
              
              // Cache module info
              this.moduleCache.set(module.id, {
                id: module.id,
                namespace: module.id,
                virtualName: module.virtualName,
                physicalPath: module.physicalPath,
                version: module.version,
                owner: namespaceData.owner,
              });
            }
          }
        }
      }
    } catch (error) {
      // eslint-disable-next-line no-console$'
'      console.error('Error loading namespace registry:', error);
    }
  }

  /**
   * Get namespace for a physical path
   */
  public getNamespaceForPath(physicalPath: string): string | null {
    if (this.pathToNamespaceMap.size === 0) {
      this.loadRegistry();
    }
    return this.pathToNamespaceMap.get(physicalPath) || null;
  }

  /**
   * Get physical path for a namespace
   */
  public getPathForNamespace(namespace: string): string | null {
    if (this.namespaceToPathMap.size === 0) {
      this.loadRegistry();
    }
    return this.namespaceToPathMap.get(namespace) || null;
  }

  /**
   * Get module by namespace
   */
  public getModuleByNamespace(namespace: string): any {
    const physicalPath = this.getPathForNamespace(namespace);
    if (!physicalPath) {
      return null;
    }

    // Validate path to prevent directory traversal
    const normalizedPath = path.normalize(physicalPath);
    if (normalizedPath.includes('..') || path.isAbsolute(physicalPath)) {
      // eslint-disable-next-line no-console$'
'      console.error(`Invalid module path: ${physicalPath}`);
      return null;
    }

    // Dynamically require the module
    try {
      const modulePath = path.join(process.cwd(), normalizedPath);
      // Ensure the module path is within the project directory
      const projectRoot = process.cwd();
      const resolvedPath = path.resolve(modulePath);
      if (!resolvedPath.startsWith(projectRoot)) {
        // eslint-disable-next-line no-console$'
'        console.error(`Module path outside project root: ${physicalPath}`);
        return null;
      }
      return require(resolvedPath);
    } catch (error) {
      // eslint-disable-next-line no-console$'
'      console.error(`Error loading module ${namespace}:`, error);
      return null;
    }
  }

  /**
   * Query modules by namespace pattern
   * Supports wildcards: gov.orchestrator.*
   */
  public queryModules(pattern: string): ModuleInfo[] {
    if (this.moduleCache.size === 0) {
      this.loadRegistry();
    }

    // Escape special regex characters except * which we want to use as wildcard
    const escapedPattern = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    const regex = new RegExp('^' + escapedPattern + '$');
    const results: ModuleInfo[] = [];

    this.moduleCache.forEach((moduleInfo, namespace) => {
      if (regex.test(namespace)) {
        results.push(moduleInfo);
      }
    });

    return results;
  }

  /**
   * Get module metadata
   */
  public getModuleMetadata(namespace: string): ModuleInfo | null {
    if (this.moduleCache.size === 0) {
      this.loadRegistry();
    }
    return this.moduleCache.get(namespace) || null;
  }

  /**
   * Check if a namespace is registered
   */
  public hasNamespace(namespace: string): boolean {
    if (this.namespaceToPathMap.size === 0) {
      this.loadRegistry();
    }
    return this.namespaceToPathMap.has(namespace);
  }

  /**
   * Get all registered namespaces
   */
  public getAllNamespaces(): string[] {
    if (this.namespaceToPathMap.size === 0) {
      this.loadRegistry();
    }
    return Array.from(this.namespaceToPathMap.keys());
  }

  /**
   * Get registry statistics
   */
  public getStatistics() {
    if (this.moduleCache.size === 0) {
      this.loadRegistry();
    }

    const namespaces = new Set<string>();
    this.moduleCache.forEach((moduleInfo) => {
      namespaces.add(moduleInfo.namespace.split('.')[0]);
    });

    return {
      totalModules: this.moduleCache.size,
      totalNamespaces: namespaces.size,
      registryLoaded: this.registry !== null,
    };
  }
}

// Export singleton instance
export const namespaceResolver = new NamespaceResolver();

// Auto-load registry on import
namespaceResolver.loadRegistry();
