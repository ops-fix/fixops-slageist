/**
 * Namespace Resolver Tests
 *
 * Basic tests to verify namespace resolution functionality
 */

import { NamespaceResolver } from '../root-system-core/governance/namespace-resolver';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('NamespaceResolver', () => {
  let resolver: NamespaceResolver;

  beforeEach(() => {
    resolver = new NamespaceResolver();
    resolver.loadRegistry();
  });

  test('should load registry successfully', () => {
    const stats = resolver.getStatistics();
    expect(stats.registryLoaded).toBe(true);
  });

  test('should get namespace for physical path', () => {
    const namespace = resolver.getNamespaceForPath('root-system-core/index.ts');
    expect(namespace).toBe('gov.core.index');
  });

  test('should get physical path for namespace', () => {
    const path = resolver.getPathForNamespace('gov.core.index');
    expect(path).toBe('root-system-core/index.ts');
  });

  test('should check if namespace exists', () => {
    const exists = resolver.hasNamespace('gov.core.index');
    expect(exists).toBe(true);

    const notExists = resolver.hasNamespace('non.existent.namespace');
    expect(notExists).toBe(false);
  });

  test('should get all registered namespaces', () => {
    const namespaces = resolver.getAllNamespaces();
    expect(namespaces).toContain('gov.core.index');
    expect(namespaces).toContain('gov.core.map');
  });

  test('should get module metadata', () => {
    const metadata = resolver.getModuleMetadata('gov.core.index');
    expect(metadata).not.toBeNull();
    expect(metadata?.namespace).toBe('gov.core.index');
    expect(metadata?.version).toBe('2.0.0');
  });

  test('should query modules by pattern', () => {
    const modules = resolver.queryModules('gov.core.*');
    expect(modules.length).toBeGreaterThan(0);
    modules.forEach(module => {
      expect(module.namespace).toMatch(/^gov\.core\./);
    });
  });

  test('should return statistics', () => {
    const stats = resolver.getStatistics();
    expect(stats.totalModules).toBeGreaterThan(0);
    expect(stats.totalNamespaces).toBeGreaterThan(0);
    expect(stats.registryLoaded).toBe(true);
  });
});
