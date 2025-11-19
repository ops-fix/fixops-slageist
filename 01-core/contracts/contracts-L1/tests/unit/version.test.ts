/**
 * ContractVersion Tests
 */

import { ContractVersion } from '../../src/version';

describe('ContractVersion', () => {
  let versionManager: ContractVersion;

  beforeEach(async () => {
    versionManager = new ContractVersion();
    await versionManager.initialize();
  });

  describe('Version Validation', () => {
    it('should validate correct semver versions', async () => {
      expect(await versionManager.validateVersion('1.0.0')).toBe(true);
      expect(await versionManager.validateVersion('0.0.1')).toBe(true);
      expect(await versionManager.validateVersion('10.20.30')).toBe(true);
    });

    it('should validate versions with prerelease', async () => {
      expect(await versionManager.validateVersion('1.0.0-alpha')).toBe(true);
      expect(await versionManager.validateVersion('1.0.0-alpha.1')).toBe(true);
      expect(await versionManager.validateVersion('1.0.0-beta.2')).toBe(true);
      expect(await versionManager.validateVersion('1.0.0-rc.1')).toBe(true);
    });

    it('should validate versions with build metadata', async () => {
      expect(await versionManager.validateVersion('1.0.0+build.123')).toBe(true);
      expect(await versionManager.validateVersion('1.0.0-alpha+build')).toBe(true);
    });

    it('should reject invalid versions', async () => {
      expect(await versionManager.validateVersion('1')).toBe(false);
      expect(await versionManager.validateVersion('1.0')).toBe(false);
      expect(await versionManager.validateVersion('v1.0.0')).toBe(false);
      expect(await versionManager.validateVersion('1.0.0.0')).toBe(false);
      expect(await versionManager.validateVersion('invalid')).toBe(false);
    });
  });

  describe('Version Parsing', () => {
    it('should parse basic version', () => {
      const parsed = versionManager.parse('1.2.3');
      expect(parsed.major).toBe(1);
      expect(parsed.minor).toBe(2);
      expect(parsed.patch).toBe(3);
      expect(parsed.prerelease).toBeUndefined();
      expect(parsed.build).toBeUndefined();
    });

    it('should parse version with prerelease', () => {
      const parsed = versionManager.parse('1.0.0-alpha.1');
      expect(parsed.major).toBe(1);
      expect(parsed.minor).toBe(0);
      expect(parsed.patch).toBe(0);
      expect(parsed.prerelease).toBe('alpha.1');
    });

    it('should parse version with build metadata', () => {
      const parsed = versionManager.parse('1.0.0+build.123');
      expect(parsed.build).toBe('build.123');
    });

    it('should throw error for invalid version', () => {
      expect(() => versionManager.parse('invalid')).toThrow('Invalid semantic version');
    });
  });

  describe('Version Comparison', () => {
    it('should compare major versions', () => {
      expect(versionManager.compare('2.0.0', '1.0.0')).toBe(1);
      expect(versionManager.compare('1.0.0', '2.0.0')).toBe(-1);
      expect(versionManager.compare('1.0.0', '1.0.0')).toBe(0);
    });

    it('should compare minor versions', () => {
      expect(versionManager.compare('1.2.0', '1.1.0')).toBe(1);
      expect(versionManager.compare('1.1.0', '1.2.0')).toBe(-1);
      expect(versionManager.compare('1.1.0', '1.1.0')).toBe(0);
    });

    it('should compare patch versions', () => {
      expect(versionManager.compare('1.0.2', '1.0.1')).toBe(1);
      expect(versionManager.compare('1.0.1', '1.0.2')).toBe(-1);
      expect(versionManager.compare('1.0.1', '1.0.1')).toBe(0);
    });

    it('should compare prerelease versions', () => {
      expect(versionManager.compare('1.0.0', '1.0.0-alpha')).toBe(1); // Release > prerelease
      expect(versionManager.compare('1.0.0-beta', '1.0.0-alpha')).toBe(1);
      expect(versionManager.compare('1.0.0-alpha.2', '1.0.0-alpha.1')).toBe(1);
    });

    it('should use isGreaterThan helper', () => {
      expect(versionManager.isGreaterThan('2.0.0', '1.0.0')).toBe(true);
      expect(versionManager.isGreaterThan('1.0.0', '2.0.0')).toBe(false);
      expect(versionManager.isGreaterThan('1.0.0', '1.0.0')).toBe(false);
    });

    it('should use isLessThan helper', () => {
      expect(versionManager.isLessThan('1.0.0', '2.0.0')).toBe(true);
      expect(versionManager.isLessThan('2.0.0', '1.0.0')).toBe(false);
      expect(versionManager.isLessThan('1.0.0', '1.0.0')).toBe(false);
    });

    it('should use isEqual helper', () => {
      expect(versionManager.isEqual('1.0.0', '1.0.0')).toBe(true);
      expect(versionManager.isEqual('1.0.0', '1.0.1')).toBe(false);
    });
  });

  describe('Version Compatibility', () => {
    it('should check compatibility for 0.x.x versions', () => {
      expect(versionManager.isCompatible('0.1.0', '0.1.1')).toBe(true);
      expect(versionManager.isCompatible('0.1.0', '0.2.0')).toBe(false);
    });

    it('should check compatibility for 1.x.x and above', () => {
      expect(versionManager.isCompatible('1.0.0', '1.5.0')).toBe(true);
      expect(versionManager.isCompatible('1.0.0', '2.0.0')).toBe(false);
      expect(versionManager.isCompatible('2.1.0', '2.9.9')).toBe(true);
    });
  });

  describe('Version Increment', () => {
    it('should increment major version', () => {
      expect(versionManager.increment('1.2.3', 'major')).toBe('2.0.0');
      expect(versionManager.increment('0.5.9', 'major')).toBe('1.0.0');
    });

    it('should increment minor version', () => {
      expect(versionManager.increment('1.2.3', 'minor')).toBe('1.3.0');
      expect(versionManager.increment('1.0.5', 'minor')).toBe('1.1.0');
    });

    it('should increment patch version', () => {
      expect(versionManager.increment('1.2.3', 'patch')).toBe('1.2.4');
      expect(versionManager.increment('1.2.0', 'patch')).toBe('1.2.1');
    });

    it('should throw error for invalid release type', () => {
      expect(() => versionManager.increment('1.0.0', 'invalid' as any)).toThrow(
        'Invalid release type'
      );
    });
  });

  describe('Latest Version', () => {
    it('should get latest version from array', () => {
      const versions = ['1.0.0', '1.1.0', '1.0.5', '2.0.0', '1.5.0'];
      expect(versionManager.getLatest(versions)).toBe('2.0.0');
    });

    it('should return null for empty array', () => {
      expect(versionManager.getLatest([])).toBeNull();
    });

    it('should handle single version', () => {
      expect(versionManager.getLatest(['1.0.0'])).toBe('1.0.0');
    });
  });

  describe('Version Sorting', () => {
    it('should sort versions in ascending order', () => {
      const versions = ['2.0.0', '1.0.0', '1.5.0', '1.0.5'];
      const sorted = versionManager.sort(versions);

      expect(sorted).toEqual(['1.0.0', '1.0.5', '1.5.0', '2.0.0']);
    });

    it('should handle prerelease versions', () => {
      const versions = ['1.0.0', '1.0.0-alpha', '1.0.0-beta'];
      const sorted = versionManager.sort(versions);

      expect(sorted[0]).toBe('1.0.0-alpha');
      expect(sorted[2]).toBe('1.0.0');
    });
  });

  describe('Version Range Satisfaction', () => {
    it('should check exact match', () => {
      expect(versionManager.satisfies('1.0.0', '1.0.0')).toBe(true);
      expect(versionManager.satisfies('1.0.0', '=1.0.0')).toBe(true);
      expect(versionManager.satisfies('1.0.1', '1.0.0')).toBe(false);
    });

    it('should check greater than', () => {
      expect(versionManager.satisfies('1.1.0', '>1.0.0')).toBe(true);
      expect(versionManager.satisfies('1.0.0', '>1.0.0')).toBe(false);
    });

    it('should check greater than or equal', () => {
      expect(versionManager.satisfies('1.0.0', '>=1.0.0')).toBe(true);
      expect(versionManager.satisfies('1.1.0', '>=1.0.0')).toBe(true);
      expect(versionManager.satisfies('0.9.0', '>=1.0.0')).toBe(false);
    });

    it('should check less than', () => {
      expect(versionManager.satisfies('0.9.0', '<1.0.0')).toBe(true);
      expect(versionManager.satisfies('1.0.0', '<1.0.0')).toBe(false);
    });

    it('should check less than or equal', () => {
      expect(versionManager.satisfies('1.0.0', '<=1.0.0')).toBe(true);
      expect(versionManager.satisfies('0.9.0', '<=1.0.0')).toBe(true);
      expect(versionManager.satisfies('1.1.0', '<=1.0.0')).toBe(false);
    });

    it('should check caret range', () => {
      expect(versionManager.satisfies('1.2.3', '^1.0.0')).toBe(true);
      expect(versionManager.satisfies('2.0.0', '^1.0.0')).toBe(false);
      expect(versionManager.satisfies('1.0.0', '^1.0.0')).toBe(true);
    });

    it('should check tilde range', () => {
      expect(versionManager.satisfies('1.2.3', '~1.2.0')).toBe(true);
      expect(versionManager.satisfies('1.3.0', '~1.2.0')).toBe(false);
      expect(versionManager.satisfies('1.2.0', '~1.2.0')).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle large version numbers', () => {
      const large = '999.999.999';
      expect(versionManager.isValidSemver(large)).toBe(true);

      const parsed = versionManager.parse(large);
      expect(parsed.major).toBe(999);
      expect(parsed.minor).toBe(999);
      expect(parsed.patch).toBe(999);
    });

    it('should handle complex prerelease', () => {
      const complex = '1.0.0-alpha.1.beta.2.rc.3';
      expect(versionManager.isValidSemver(complex)).toBe(true);
      expect(versionManager.parse(complex).prerelease).toBe('alpha.1.beta.2.rc.3');
    });

    it('should handle complex build metadata', () => {
      const complex = '1.0.0+build.1.2.3.sha.abc123';
      expect(versionManager.isValidSemver(complex)).toBe(true);
      expect(versionManager.parse(complex).build).toBe('build.1.2.3.sha.abc123');
    });
  });
});
