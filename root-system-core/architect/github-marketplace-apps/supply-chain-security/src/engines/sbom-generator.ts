/**
 * SBOM Generator Engine
 *
 * Generates Software Bill of Materials in SPDX and CycloneDX formats
 */

import { Octokit } from 'octokit'; // TODO: Check if this import is used
import { logger } from '../utils/logger';  // TODO: Check if this import is used
// TODO: Check if this import is used
export type SBOMFormat = 'spdx' | 'cyclonedx';

export interface SBOM {
  format: SBOMFormat;
  version: string;
  name: string;
  timestamp: string;
  packages: Package[];
  relationships: Relationship[];
  document: any;
}

export interface Package {
  name: string;
  version: string;
  purl: string;
  license?: string;
  checksum?: string;
  supplier?: string;
  homepage?: string;
  dependencies?: string[];
}

export interface Relationship {
  source: string;
  target: string;
  type: string;
}

export class SBOMGenerator {
  private generatedCount = 0;

  /**
   * Generate SBOM for repository
   */
  async generate(
    octokit: Octokit,
    owner: string,
    repo: string,
    format: SBOMFormat = 'spdx'
  ): Promise<SBOM> {
    logger.info(`Generating ${format.toUpperCase()} SBOM for ${owner}/${repo}`);
    this.generatedCount++;

    try {
      // Detect package managers
      const packageManagers = await this.detectPackageManagers(octokit, owner, repo);

      // Extract dependencies
      const packages: Package[] = [];
      const relationships: Relationship[] = [];

      for (const pm of packageManagers) {
        const deps = await this.extractDependencies(octokit, owner, repo, pm);
        packages.push(...deps.packages);
        relationships.push(...deps.relationships);
      }

      // Generate SBOM document
      const document =
        format === 'spdx'
          ? this.generateSPDX(owner, repo, packages, relationships)
          : this.generateCycloneDX(owner, repo, packages, relationships);

      const sbom: SBOM = {
        format,
        version: format === 'spdx' ? '2.3' : '1.5',
        name: `${owner}/${repo}`,
        timestamp: new Date().toISOString(),
        packages,
        relationships,
        document,
      };

      logger.info(`SBOM generated: ${packages.length} packages found`);
      return sbom;
    } catch (error) {
      logger.error('Error generating SBOM:', error);
      throw error;
    }
  }

  /**
   * Detect package managers in repository
   */
  private async detectPackageManagers(
    octokit: Octokit,
    owner: string,
    repo: string
  ): Promise<string[]> {
    const packageManagers: string[] = [];

    const files = [
      { file: 'package.json', pm: 'npm' },
      { file: 'requirements.txt', pm: 'pip' },
      { file: 'Pipfile', pm: 'pipenv' },
      { file: 'poetry.lock', pm: 'poetry' },
      { file: 'pom.xml', pm: 'maven' },
      { file: 'build.gradle', pm: 'gradle' },
      { file: 'go.mod', pm: 'go' },
      { file: 'Cargo.toml', pm: 'cargo' },
      { file: 'Gemfile', pm: 'bundler' },
      { file: 'composer.json', pm: 'composer' },
      { file: 'Package.swift', pm: 'swift' },
    ];

    for (const { file, pm } of files) {
      try {
        await octokit.rest.repos.getContent({ owner, repo, path: file });
        packageManagers.push(pm);
      } catch (error: any) {
        if (error.status !== 404) {
          logger.debug(`Error checking ${file}:`, error);
        }
      }
    }

    logger.debug(`Detected package managers: ${packageManagers.join(', ')}`);
    return packageManagers;
  }

  /**
   * Extract dependencies for a package manager
   */
  private async extractDependencies(
    octokit: Octokit,
    owner: string,
    repo: string,
    packageManager: string
  ): Promise<{ packages: Package[]; relationships: Relationship[] }> {
    logger.debug(`Extracting dependencies for ${packageManager}`);

    switch (packageManager) {
      case 'npm':
        return await this.extractNpmDependencies(octokit, owner, repo);
      case 'pip':
        return await this.extractPipDependencies(octokit, owner, repo);
      case 'maven':
        return await this.extractMavenDependencies(octokit, owner, repo);
      case 'go':
        return await this.extractGoDependencies(octokit, owner, repo);
      case 'cargo':
        return await this.extractCargoDependencies(octokit, owner, repo);
      default:
        logger.warn(`Unsupported package manager: ${packageManager}`);
        return { packages: [], relationships: [] };
    }
  }

  /**
   * Extract npm dependencies
   */
  private async extractNpmDependencies(
    octokit: Octokit,
    owner: string,
    repo: string
  ): Promise<{ packages: Package[]; relationships: Relationship[] }> {
    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: 'package.json',
      });

      if (Array.isArray(data) || data.type !== 'file') {
        return { packages: [], relationships: [] };
      }

      const content = Buffer.from(data.content, 'base64').toString('utf-8');
      const packageJson = JSON.parse(content);

      const packages: Package[] = [];
      const relationships: Relationship[] = [];

      const deps = {
        ...packageJson.dependencies,
        ...packageJson.devDependencies,
      };

      for (const [name, version] of Object.entries(deps)) {
        const pkg: Package = {
          name,
          version: String(version).replace('^', '').replace('~', ''),
          purl: `pkg:npm/${name}@${String(version).replace('^', '').replace('~', '')}`,
          license: 'Unknown', // Would need to fetch from registry
        };

        packages.push(pkg);

        relationships.push({
          source: `${owner}/${repo}`,
          target: name,
          type: 'DEPENDS_ON',
        });
      }

      return { packages, relationships };
    } catch (error) {
      logger.error('Error extracting npm dependencies:', error);
      return { packages: [], relationships: [] };
    }
  }

  /**
   * Extract pip dependencies
   */
  private async extractPipDependencies(
    octokit: Octokit,
    owner: string,
    repo: string
  ): Promise<{ packages: Package[]; relationships: Relationship[] }> {
    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: 'requirements.txt',
      });

      if (Array.isArray(data) || data.type !== 'file') {
        return { packages: [], relationships: [] };
      }

      const content = Buffer.from(data.content, 'base64').toString('utf-8');
      const lines = content.split('\n').filter(l => l.trim() && !l.startsWith('#'));

      const packages: Package[] = [];
      const relationships: Relationship[] = [];

      for (const line of lines) {
        const match = line.match(/^([a-zA-Z0-9-_]+)(?:==|>=|<=|>|<)?([\d.]+)?/);
        if (match) {
          const [, name, version = 'latest'] = match;
          const pkg: Package = {
            name,
            version,
            purl: `pkg:pypi/${name}@${version}`,
          };

          packages.push(pkg);
          relationships.push({
            source: `${owner}/${repo}`,
            target: name,
            type: 'DEPENDS_ON',
          });
        }
      }

      return { packages, relationships };
    } catch (error) {
      logger.error('Error extracting pip dependencies:', error);
      return { packages: [], relationships: [] };
    }
  }

  /**
   * Extract Maven dependencies from pom.xml
   */
  private async extractMavenDependencies(
    octokit: Octokit,
    owner: string,
    repo: string
  ): Promise<{ packages: Package[]; relationships: Relationship[] }> {
    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: 'pom.xml',
      });

      if (Array.isArray(data) || data.type !== 'file') {
        return { packages: [], relationships: [] };
      }

      const content = Buffer.from(data.content, 'base64').toString('utf-8');
      const packages: Package[] = [];
      const relationships: Relationship[] = [];

      // Parse dependencies from pom.xml using regex
      const dependencyPattern =
        /<dependency>\s*<groupId>(.*?)<\/groupId>\s*<artifactId>(.*?)<\/artifactId>\s*<version>(.*?)<\/version>/gs;
      let match;

      while ((match = dependencyPattern.exec(content)) !== null) {
        const [, groupId, artifactId, version] = match;
        const name = `${groupId.trim()}:${artifactId.trim()}`;
        const versionClean = version.trim();

        const pkg: Package = {
          name,
          version: versionClean,
          purl: `pkg:maven/${groupId.trim()}/${artifactId.trim()}@${versionClean}`,
        };

        packages.push(pkg);
        relationships.push({
          source: `${owner}/${repo}`,
          target: name,
          type: 'DEPENDS_ON',
        });
      }

      return { packages, relationships };
    } catch (error) {
      logger.error('Error extracting Maven dependencies:', error);
      return { packages: [], relationships: [] };
    }
  }

  /**
   * Extract Go dependencies from go.mod
   */
  private async extractGoDependencies(
    octokit: Octokit,
    owner: string,
    repo: string
  ): Promise<{ packages: Package[]; relationships: Relationship[] }> {
    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: 'go.mod',
      });

      if (Array.isArray(data) || data.type !== 'file') {
        return { packages: [], relationships: [] };
      }

      const content = Buffer.from(data.content, 'base64').toString('utf-8');
      const packages: Package[] = [];
      const relationships: Relationship[] = [];

      // Parse require statements from go.mod
      const lines = content.split('\n');
      let inRequireBlock = false;

      for (const line of lines) {
        const trimmed = line.trim();

        // Start of require block
        if (trimmed.startsWith('require (')) {
          inRequireBlock = true;
          continue;
        }

        // End of require block
        if (inRequireBlock && trimmed === ')') {
          inRequireBlock = false;
          continue;
        }

        // Parse dependency lines
        let match;
        if (inRequireBlock) {
          // Inside require block: "module version"
          match = trimmed.match(/^([^\s]+)\s+v?([\d.]+(?:-[\w.]+)?)/);
        } else {
          // Single line require: "require module version"
          match = trimmed.match(/^require\s+([^\s]+)\s+v?([\d.]+(?:-[\w.]+)?)/);
        }

        if (match) {
          const [, module, version] = match;

          const pkg: Package = {
            name: module,
            version: version,
            purl: `pkg:golang/${module}@${version}`,
          };

          packages.push(pkg);
          relationships.push({
            source: `${owner}/${repo}`,
            target: module,
            type: 'DEPENDS_ON',
          });
        }
      }

      return { packages, relationships };
    } catch (error) {
      logger.error('Error extracting Go dependencies:', error);
      return { packages: [], relationships: [] };
    }
  }

  /**
   * Extract Cargo (Rust) dependencies from Cargo.toml
   */
  private async extractCargoDependencies(
    octokit: Octokit,
    owner: string,
    repo: string
  ): Promise<{ packages: Package[]; relationships: Relationship[] }> {
    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: 'Cargo.toml',
      });

      if (Array.isArray(data) || data.type !== 'file') {
        return { packages: [], relationships: [] };
      }

      const content = Buffer.from(data.content, 'base64').toString('utf-8');
      const packages: Package[] = [];
      const relationships: Relationship[] = [];

      // Parse [dependencies] and [dev-dependencies] sections
      const lines = content.split('\n');
      let inDependencies = false;
      let inDevDependencies = false;

      for (const line of lines) {
        const trimmed = line.trim();

        // Check for section headers
        if (trimmed === '[dependencies]') {
          inDependencies = true;
          inDevDependencies = false;
          continue;
        } else if (trimmed === '[dev-dependencies]') {
          inDependencies = false;
          inDevDependencies = true;
          continue;
        } else if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
          inDependencies = false;
          inDevDependencies = false;
          continue;
        }

        // Parse dependency lines
        if ((inDependencies || inDevDependencies) && trimmed && !trimmed.startsWith('#')) {
          // Format: crate = "version" or crate = { version = "x.y.z" }
          let match = trimmed.match(/^([\w-]+)\s*=\s*"([\d.]+)"/);
          if (!match) {
            // Try complex format with version key
            match = trimmed.match(/^([\w-]+)\s*=\s*\{[^}]*version\s*=\s*"([\d.]+)"/);
          }

          if (match) {
            const [, crate, version] = match;

            const pkg: Package = {
              name: crate,
              version: version,
              purl: `pkg:cargo/${crate}@${version}`,
            };

            packages.push(pkg);
            relationships.push({
              source: `${owner}/${repo}`,
              target: crate,
              type: 'DEPENDS_ON',
            });
          }
        }
      }

      return { packages, relationships };
    } catch (error) {
      logger.error('Error extracting Cargo dependencies:', error);
      return { packages: [], relationships: [] };
    }
  }

  /**
   * Generate SPDX 2.3 document
   */
  private generateSPDX(
    owner: string,
    repo: string,
    packages: Package[],
    relationships: Relationship[]
  ): any {
    return {
      spdxVersion: 'SPDX-2.3',
      dataLicense: 'CC0-1.0',
      SPDXID: 'SPDXRef-DOCUMENT',
      name: `${owner}/${repo}`,
      documentNamespace: `https://github.com/${owner}/${repo}/sbom/${Date.now()}`,
      creationInfo: {
        created: new Date().toISOString(),
        creators: ['Tool: Supply Chain Security Automator'],
      },
      packages: packages.map((pkg, idx) => ({
        SPDXID: `SPDXRef-Package-${idx}`,
        name: pkg.name,
        versionInfo: pkg.version,
        downloadLocation: 'NOASSERTION',
        filesAnalyzed: false,
        licenseConcluded: pkg.license || 'NOASSERTION',
        externalRefs: [
          {
            referenceCategory: 'PACKAGE-MANAGER',
            referenceType: 'purl',
            referenceLocator: pkg.purl,
          },
        ],
      })),
      relationships: relationships.map(rel => ({
        spdxElementId: `SPDXRef-${rel.source}`,
        relationshipType: rel.type,
        relatedSpdxElement: `SPDXRef-${rel.target}`,
      })),
    };
  }

  /**
   * Generate CycloneDX 1.5 document
   */
  private generateCycloneDX(
    owner: string,
    repo: string,
    packages: Package[],
    relationships: Relationship[]
  ): any {
    return {
      bomFormat: 'CycloneDX',
      specVersion: '1.5',
      version: 1,
      metadata: {
        timestamp: new Date().toISOString(),
        tools: [
          {
            name: 'Supply Chain Security Automator',
            version: '1.0.0',
          },
        ],
        component: {
          type: 'application',
          name: `${owner}/${repo}`,
          version: '1.0.0',
        },
      },
      components: packages.map(pkg => ({
        type: 'library',
        name: pkg.name,
        version: pkg.version,
        purl: pkg.purl,
        licenses: pkg.license ? [{ license: { id: pkg.license } }] : undefined,
      })),
      dependencies: relationships.map(rel => ({
        ref: rel.source,
        dependsOn: [rel.target],
      })),
    };
  }

  /**
   * Get total SBOMs generated
   */
  async getTotalGenerated(): Promise<number> {
    return this.generatedCount;
  }
}
