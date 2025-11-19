/**
 * Contract Version Manager
 *
 * Handles semantic versioning and version compatibility checks.
 */

/**
 * Semantic version structure
 */
export interface SemanticVersion {
  major: number;
  minor: number;
  patch: number;
  prerelease?: string;
  build?: string;
}

/**
 * ContractVersion class
 *
 * Provides version validation and comparison utilities
 * following Semantic Versioning 2.0.0 specification.
 */
export class ContractVersion {
  private readonly VERSION_REGEX = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

  /**
   * Initialize the version manager
   */
  async initialize(): Promise<void> {
    // Nothing to initialize for version management
    // This method exists for interface compatibility
  }

  /**
   * Validate a version string
   *
   * @param version - Version string to validate
   * @returns True if valid semver format
   */
  async validateVersion(version: string): Promise<boolean> {
    return this.isValidSemver(version);
  }

  /**
   * Check if a version string is valid semver
   */
  isValidSemver(version: string): boolean {
    return this.VERSION_REGEX.test(version);
  }

  /**
   * Parse a version string into components
   *
   * @param version - Version string to parse
   * @returns Parsed semantic version object
   * @throws Error if version is invalid
   */
  parse(version: string): SemanticVersion {
    const match = version.match(this.VERSION_REGEX);

    if (!match) {
      throw new Error(`Invalid semantic version: ${version}`);
    }

    return {
      major: parseInt(match[1], 10),
      minor: parseInt(match[2], 10),
      patch: parseInt(match[3], 10),
      prerelease: match[4],
      build: match[5],
    };
  }

  /**
   * Compare two version strings
   *
   * @param v1 - First version
   * @param v2 - Second version
   * @returns -1 if v1 < v2, 0 if equal, 1 if v1 > v2
   */
  compare(v1: string, v2: string): number {
    const parsed1 = this.parse(v1);
    const parsed2 = this.parse(v2);

    // Compare major
    if (parsed1.major !== parsed2.major) {
      return parsed1.major > parsed2.major ? 1 : -1;
    }

    // Compare minor
    if (parsed1.minor !== parsed2.minor) {
      return parsed1.minor > parsed2.minor ? 1 : -1;
    }

    // Compare patch
    if (parsed1.patch !== parsed2.patch) {
      return parsed1.patch > parsed2.patch ? 1 : -1;
    }

    // If both have no prerelease, they're equal
    if (!parsed1.prerelease && !parsed2.prerelease) {
      return 0;
    }

    // Version without prerelease is greater
    if (!parsed1.prerelease) return 1;
    if (!parsed2.prerelease) return -1;

    // Compare prerelease
    return this.comparePrerelease(parsed1.prerelease, parsed2.prerelease);
  }

  /**
   * Check if version v1 is greater than v2
   */
  isGreaterThan(v1: string, v2: string): boolean {
    return this.compare(v1, v2) > 0;
  }

  /**
   * Check if version v1 is less than v2
   */
  isLessThan(v1: string, v2: string): boolean {
    return this.compare(v1, v2) < 0;
  }

  /**
   * Check if version v1 is equal to v2
   */
  isEqual(v1: string, v2: string): boolean {
    return this.compare(v1, v2) === 0;
  }

  /**
   * Check if two versions are compatible
   * (same major version for major >= 1, exact match for major = 0)
   */
  isCompatible(v1: string, v2: string): boolean {
    const parsed1 = this.parse(v1);
    const parsed2 = this.parse(v2);

    // For 0.x.x versions, minor must match
    if (parsed1.major === 0 && parsed2.major === 0) {
      return parsed1.minor === parsed2.minor;
    }

    // For 1.x.x and above, major must match
    return parsed1.major === parsed2.major;
  }

  /**
   * Increment version based on release type
   *
   * @param version - Current version
   * @param releaseType - Type of release (major, minor, patch)
   * @returns New version string
   */
  increment(version: string, releaseType: 'major' | 'minor' | 'patch'): string {
    const parsed = this.parse(version);

    switch (releaseType) {
      case 'major':
        return `${parsed.major + 1}.0.0`;
      case 'minor':
        return `${parsed.major}.${parsed.minor + 1}.0`;
      case 'patch':
        return `${parsed.major}.${parsed.minor}.${parsed.patch + 1}`;
      default:
        throw new Error(`Invalid release type: ${releaseType}`);
    }
  }

  /**
   * Get the latest version from an array of versions
   */
  getLatest(versions: string[]): string | null {
    if (versions.length === 0) {
      return null;
    }

    return versions.reduce((latest, current) => {
      return this.isGreaterThan(current, latest) ? current : latest;
    });
  }

  /**
   * Sort versions in ascending order
   */
  sort(versions: string[]): string[] {
    return [...versions].sort((a, b) => this.compare(a, b));
  }

  /**
   * Check if a version satisfies a version range
   * Simple implementation supporting: ^, ~, >, <, >=, <=, =
   */
  satisfies(version: string, range: string): boolean {
    // Exact match
    if (range === version || range === `=${version}`) {
      return true;
    }

    // Greater than
    if (range.startsWith('>')) {
      const targetVersion = range.substring(1).trim();
      const operator = range.startsWith('>=') ? '>=' : '>';
      return operator === '>='
        ? this.compare(version, targetVersion) >= 0
        : this.compare(version, targetVersion) > 0;
    }

    // Less than
    if (range.startsWith('<')) {
      const targetVersion = range.substring(1).trim();
      const operator = range.startsWith('<=') ? '<=' : '<';
      return operator === '<='
        ? this.compare(version, targetVersion) <= 0
        : this.compare(version, targetVersion) < 0;
    }

    // Caret range (^) - compatible with same major version
    if (range.startsWith('^')) {
      const targetVersion = range.substring(1);
      return this.isCompatible(version, targetVersion) &&
             this.compare(version, targetVersion) >= 0;
    }

    // Tilde range (~) - compatible with same minor version
    if (range.startsWith('~')) {
      const targetVersion = range.substring(1);
      const targetParsed = this.parse(targetVersion);
      const versionParsed = this.parse(version);

      return versionParsed.major === targetParsed.major &&
             versionParsed.minor === targetParsed.minor &&
             versionParsed.patch >= targetParsed.patch;
    }

    return false;
  }

  /**
   * Compare prerelease versions
   */
  private comparePrerelease(pre1: string, pre2: string): number {
    const parts1 = pre1.split('.');
    const parts2 = pre2.split('.');

    const maxLength = Math.max(parts1.length, parts2.length);

    for (let i = 0; i < maxLength; i++) {
      const part1 = parts1[i];
      const part2 = parts2[i];

      // Missing part is less than existing part
      if (part1 === undefined) return -1;
      if (part2 === undefined) return 1;

      // Numeric comparison if both are numbers
      const num1 = parseInt(part1, 10);
      const num2 = parseInt(part2, 10);

      if (!isNaN(num1) && !isNaN(num2)) {
        if (num1 !== num2) {
          return num1 > num2 ? 1 : -1;
        }
      } else {
        // Lexical comparison
        if (part1 !== part2) {
          return part1 > part2 ? 1 : -1;
        }
      }
    }

    return 0;
  }
}
