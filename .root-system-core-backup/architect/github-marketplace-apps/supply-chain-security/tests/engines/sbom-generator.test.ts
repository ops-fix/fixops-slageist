/**
 * SBOM Generator Tests
 *
 * Tests SBOM generation for multiple package managers and formats
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'; // TODO: Check if this import is used
import { SBOMGenerator, SBOMFormat } from '../../src/engines/sbom-generator'; // TODO: Check if this import is used
import { Octokit } from 'octokit'; // TODO: Check if this import is used
// TODO: Check if this import is used
describe('SBOMGenerator', () => {
  let generator: SBOMGenerator;
  let mockOctokit: ReturnType<typeof vi.mocked<Octokit>>;

  beforeEach(() => {
    generator = new SBOMGenerator();
    mockOctokit = {
      rest: {
        repos: {
          getContent: vi.fn(),
        },
      },
    } as any;
  });

  describe('Package Manager Detection', () => {
    it('should detect npm package manager', async () => {
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(
              JSON.stringify({
                name: 'test-app',
                dependencies: { express: '^4.18.0' },
              })
            ).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.packages.length).toBeGreaterThan(0);
      expect(sbom.packages[0].name).toBe('express');
    });

    it('should detect pip package manager', async () => {
      mockOctokit.rest.repos.getContent
        .mockRejectedValueOnce({ status: 404 }) // No package.json
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('django==4.2.0\nrequests>=2.28.0').toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.packages.length).toBeGreaterThanOrEqual(2);
      expect(sbom.packages.some(p => p.name === 'django')).toBe(true);
    });

    it('should detect Maven package manager', async () => {
      mockOctokit.rest.repos.getContent
        .mockRejectedValueOnce({ status: 404 }) // No package.json
        .mockRejectedValueOnce({ status: 404 }) // No requirements.txt
        .mockRejectedValueOnce({ status: 404 }) // No Pipfile
        .mockRejectedValueOnce({ status: 404 }) // No poetry.lock
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(
              `
              <dependencies>
                <dependency>
                  <groupId>org.springframework</groupId>
                  <artifactId>spring-core</artifactId>
                  <version>5.3.20</version>
                </dependency>
              </dependencies>
            `
            ).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.packages.length).toBeGreaterThan(0);
      expect(sbom.packages[0].name).toContain('spring-core');
    });

    it('should detect Go package manager', async () => {
      mockOctokit.rest.repos.getContent
        .mockRejectedValueOnce({ status: 404 }) // No package.json
        .mockRejectedValueOnce({ status: 404 }) // No requirements.txt
        .mockRejectedValueOnce({ status: 404 }) // No Pipfile
        .mockRejectedValueOnce({ status: 404 }) // No poetry.lock
        .mockRejectedValueOnce({ status: 404 }) // No pom.xml
        .mockRejectedValueOnce({ status: 404 }) // No build.gradle
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(
              `
              module github.com/test/app

              go 1.20

              require (
                github.com/gin-gonic/gin v1.9.0
                golang.org/x/crypto v0.10.0
              )
            `
            ).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.packages.length).toBeGreaterThanOrEqual(2);
      expect(sbom.packages.some(p => p.name === 'github.com/gin-gonic/gin')).toBe(true);
    });

    it('should detect Cargo (Rust) package manager', async () => {
      mockOctokit.rest.repos.getContent
        .mockRejectedValueOnce({ status: 404 }) // No package.json
        .mockRejectedValueOnce({ status: 404 }) // No requirements.txt
        .mockRejectedValueOnce({ status: 404 }) // No Pipfile
        .mockRejectedValueOnce({ status: 404 }) // No poetry.lock
        .mockRejectedValueOnce({ status: 404 }) // No pom.xml
        .mockRejectedValueOnce({ status: 404 }) // No build.gradle
        .mockRejectedValueOnce({ status: 404 }) // No go.mod
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(
              `
              [package]
              name = "test-app"
              version = "0.1.0"

              [dependencies]
              serde = "1.0.160"
              tokio = { version = "1.28.0", features = ["full"] }

              [dev-dependencies]
              criterion = "0.5.0"
            `
            ).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.packages.length).toBeGreaterThanOrEqual(3);
      expect(sbom.packages.some(p => p.name === 'serde')).toBe(true);
      expect(sbom.packages.some(p => p.name === 'tokio')).toBe(true);
    });
  });

  describe('npm Dependency Extraction', () => {
    it('should extract npm dependencies', async () => {
      const packageJson = {
        name: 'test-app',
        version: '1.0.0',
        dependencies: {
          express: '^4.18.0',
          lodash: '~4.17.21',
        },
        devDependencies: {
          jest: '^29.5.0',
        },
      };

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(JSON.stringify(packageJson)).toString('base64'),
        },
      } as any);

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.packages.length).toBe(3);
      expect(sbom.packages.some(p => p.name === 'express')).toBe(true);
      expect(sbom.packages.some(p => p.name === 'lodash')).toBe(true);
      expect(sbom.packages.some(p => p.name === 'jest')).toBe(true);
    });

    it('should generate correct PURL for npm packages', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(
            JSON.stringify({
              dependencies: { express: '^4.18.0' },
            })
          ).toString('base64'),
        },
      } as any);

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      const expressPkg = sbom.packages.find(p => p.name === 'express');
      expect(expressPkg?.purl).toMatch(/^pkg:npm\/express@/);
    });
  });

  describe('pip Dependency Extraction', () => {
    it('should extract pip dependencies from requirements.txt', async () => {
      const requirementsTxt = `
# Comments should be ignored
django==4.2.0
requests>=2.28.0
flask<3.0.0
pytest
      `.trim();

      mockOctokit.rest.repos.getContent
        .mockRejectedValueOnce({ status: 404 }) // No package.json
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(requirementsTxt).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.packages.length).toBeGreaterThanOrEqual(4);
      expect(sbom.packages.some(p => p.name === 'django')).toBe(true);
      expect(sbom.packages.some(p => p.name === 'requests')).toBe(true);
      expect(sbom.packages.some(p => p.name === 'flask')).toBe(true);
    });

    it('should generate correct PURL for pip packages', async () => {
      mockOctokit.rest.repos.getContent
        .mockRejectedValueOnce({ status: 404 })
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('django==4.2.0').toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      const djangoPkg = sbom.packages.find(p => p.name === 'django');
      expect(djangoPkg?.purl).toBe('pkg:pypi/django@4.2.0');
    });
  });

  describe('Maven Dependency Extraction', () => {
    it('should extract Maven dependencies from pom.xml', async () => {
      const pomXml = `
        <project>
          <dependencies>
            <dependency>
              <groupId>org.springframework.boot</groupId>
              <artifactId>spring-boot-starter-web</artifactId>
              <version>3.0.5</version>
            </dependency>
            <dependency>
              <groupId>org.postgresql</groupId>
              <artifactId>postgresql</artifactId>
              <version>42.6.0</version>
            </dependency>
          </dependencies>
        </project>
      `;

      mockOctokit.rest.repos.getContent
        .mockRejectedValueOnce({ status: 404 }) // No package.json
        .mockRejectedValueOnce({ status: 404 }) // No requirements.txt
        .mockRejectedValueOnce({ status: 404 }) // No Pipfile
        .mockRejectedValueOnce({ status: 404 }) // No poetry.lock
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(pomXml).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.packages.length).toBe(2);
      expect(sbom.packages.some(p => p.name.includes('spring-boot-starter-web'))).toBe(true);
      expect(sbom.packages.some(p => p.name.includes('postgresql'))).toBe(true);
    });
  });

  describe('Go Dependency Extraction', () => {
    it('should extract Go dependencies from go.mod', async () => {
      const goMod = `
        module github.com/test/app

        go 1.20

        require (
          github.com/gin-gonic/gin v1.9.0
          github.com/lib/pq v1.10.9
          golang.org/x/crypto v0.10.0
        )

        require github.com/stretchr/testify v1.8.4
      `;

      mockOctokit.rest.repos.getContent
        .mockRejectedValueOnce({ status: 404 }) // No package.json
        .mockRejectedValueOnce({ status: 404 }) // No requirements.txt
        .mockRejectedValueOnce({ status: 404 }) // No Pipfile
        .mockRejectedValueOnce({ status: 404 }) // No poetry.lock
        .mockRejectedValueOnce({ status: 404 }) // No pom.xml
        .mockRejectedValueOnce({ status: 404 }) // No build.gradle
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(goMod).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.packages.length).toBe(4);
      expect(sbom.packages.some(p => p.name === 'github.com/gin-gonic/gin')).toBe(true);
      expect(sbom.packages.some(p => p.name === 'github.com/stretchr/testify')).toBe(true);
    });
  });

  describe('Cargo Dependency Extraction', () => {
    it('should extract Cargo dependencies from Cargo.toml', async () => {
      const cargoToml = `
        [package]
        name = "test-app"
        version = "0.1.0"

        [dependencies]
        serde = "1.0.160"
        tokio = { version = "1.28.0", features = ["full"] }
        reqwest = "0.11.18"

        [dev-dependencies]
        criterion = "0.5.0"
      `;

      mockOctokit.rest.repos.getContent
        .mockRejectedValueOnce({ status: 404 }) // No package.json
        .mockRejectedValueOnce({ status: 404 }) // No requirements.txt
        .mockRejectedValueOnce({ status: 404 }) // No Pipfile
        .mockRejectedValueOnce({ status: 404 }) // No poetry.lock
        .mockRejectedValueOnce({ status: 404 }) // No pom.xml
        .mockRejectedValueOnce({ status: 404 }) // No build.gradle
        .mockRejectedValueOnce({ status: 404 }) // No go.mod
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from(cargoToml).toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.packages.length).toBe(4);
      expect(sbom.packages.some(p => p.name === 'serde')).toBe(true);
      expect(sbom.packages.some(p => p.name === 'tokio')).toBe(true);
      expect(sbom.packages.some(p => p.name === 'criterion')).toBe(true);
    });
  });

  describe('SBOM Format Generation', () => {
    beforeEach(() => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(
            JSON.stringify({
              dependencies: { express: '^4.18.0' },
            })
          ).toString('base64'),
        },
      } as any);
    });

    it('should generate SPDX format', async () => {
      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.format).toBe('spdx');
      expect(sbom.version).toBe('2.3');
      expect(sbom.document.spdxVersion).toBe('SPDX-2.3');
      expect(sbom.document.dataLicense).toBe('CC0-1.0');
      expect(sbom.document.packages).toBeDefined();
      expect(sbom.document.relationships).toBeDefined();
    });

    it('should generate CycloneDX format', async () => {
      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'cyclonedx');

      expect(sbom.format).toBe('cyclonedx');
      expect(sbom.version).toBe('1.5');
      expect(sbom.document.bomFormat).toBe('CycloneDX');
      expect(sbom.document.specVersion).toBe('1.5');
      expect(sbom.document.components).toBeDefined();
      expect(sbom.document.dependencies).toBeDefined();
    });

    it('should include timestamp in SBOM', async () => {
      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.timestamp).toBeDefined();
      expect(new Date(sbom.timestamp)).toBeInstanceOf(Date);
    });

    it('should include repository name in SBOM', async () => {
      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.name).toBe('test-owner/test-repo');
    });
  });

  describe('Relationships', () => {
    it('should generate relationships between repository and packages', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(
            JSON.stringify({
              dependencies: {
                express: '^4.18.0',
                lodash: '^4.17.21',
              },
            })
          ).toString('base64'),
        },
      } as any);

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.relationships.length).toBe(2);
      expect(sbom.relationships[0].source).toBe('test-owner/test-repo');
      expect(sbom.relationships[0].type).toBe('DEPENDS_ON');
      expect(sbom.relationships[0].target).toBeDefined();
    });
  });

  describe('Error Handling', () => {
    it('should handle repository with no dependencies', async () => {
      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      expect(sbom.packages).toEqual([]);
      expect(sbom.relationships).toEqual([]);
    });

    it('should handle malformed package.json', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('{ invalid json }').toString('base64'),
        },
      } as any);

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      // Should not throw, should return empty packages
      expect(sbom.packages).toEqual([]);
    });

    it('should handle API errors gracefully', async () => {
      mockOctokit.rest.repos.getContent.mockRejectedValue(new Error('API Error'));

      await expect(
        generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx')
      ).rejects.toThrow('API Error');
    });

    it('should handle directory instead of file', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: [{ type: 'file', name: 'index.js', path: 'index.js' }],
      } as any);

      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');

      // Should handle gracefully, return empty packages
      expect(sbom.packages).toEqual([]);
    });
  });

  describe('Performance', () => {
    it('should generate SBOM in reasonable time', async () => {
      const packageJson = {
        dependencies: Object.fromEntries(
          Array.from({ length: 50 }, (_, i) => [`package-${i}`, `^1.0.0`])
        ),
      };

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(JSON.stringify(packageJson)).toString('base64'),
        },
      } as any);

      const start = Date.now();
      const sbom = await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');
      const duration = Date.now() - start;

      expect(duration).toBeLessThan(1000); // Should complete within 1 second
      expect(sbom.packages.length).toBe(50);
    });
  });

  describe('Stats Tracking', () => {
    it('should track total SBOMs generated', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(
            JSON.stringify({
              dependencies: { express: '^4.18.0' },
            })
          ).toString('base64'),
        },
      } as any);

      const before = await generator.getTotalGenerated();
      await generator.generate(mockOctokit, 'test-owner', 'test-repo', 'spdx');
      await generator.generate(mockOctokit, 'test-owner', 'test-repo-2', 'cyclonedx');
      const after = await generator.getTotalGenerated();

      expect(after).toBe(before + 2);
    });
  });
});
