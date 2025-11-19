#!/usr/bin/env node

/**
 * Module Scanner
 *
 * Scans the repository to identify all modules and their actual functionality
 * by analyzing file contents, directory structure, and existing documentation.
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const REPO_ROOT = path.join(__dirname, '../../../../');
const OUTPUT_DIR = path.join(__dirname, '../../../metadata');

class ModuleScanner {
  constructor() {
    this.modules = new Map();
    this.sourceDirectories = [
      'ai-ml', 'argocd-hooks', 'artifacts', 'ci', 'ci-cd', 'compliance',
      'config', 'data', 'deaxiomized-workflows', 'deployment', 'docs',
      'examples', 'gatekeeper', 'gitops', 'governance', 'infra',
      'infrastructure', 'intelligent-automation', 'kyverno', 'manifests',
      'metadata', 'monitoring', 'namespaces', 'observability', 'operations',
      'platform', 'platform-governance', 'policies', 'registry', 'scripts',
      'secrets', 'security', 'skills', 'src', 'supplychain', 'templates',
      'tests', 'tools'
    ];
  }

  /**
   * Analyze a directory to determine its function
   */
  analyzeDirectory(dirPath) {
    const stats = {
      files: [],
      subdirs: [],
      hasReadme: false,
      hasConfig: false,
      hasTests: false,
      hasScripts: false,
      primaryLanguage: 'unknown',
      category: 'module'
    };

    try {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });

      for (const entry of entries) {
        if (entry.name.startsWith('.')) continue;

        if (entry.isDirectory()) {
          stats.subdirs.push(entry.name);
        } else {
          stats.files.push(entry.name);

          // Categorize files
          if (/readme\.md$/i.test(entry.name)) stats.hasReadme = true;
          if (/\.(yaml|yml|json|toml)$/i.test(entry.name)) stats.hasConfig = true;
          if (/test|spec/i.test(entry.name)) stats.hasTests = true;
          if (/\.(sh|py|js|mjs)$/i.test(entry.name)) stats.hasScripts = true;

          // Determine primary language
          const ext = path.extname(entry.name);
          if (ext === '.ts' || ext === '.tsx') stats.primaryLanguage = 'typescript';
          else if (ext === '.js' || ext === '.jsx' || ext === '.mjs') stats.primaryLanguage = 'javascript';
          else if (ext === '.py') stats.primaryLanguage = 'python';
          else if (ext === '.sh') stats.primaryLanguage = 'bash';
          else if (ext === '.yaml' || ext === '.yml') stats.primaryLanguage = 'yaml';
        }
      }

      // Infer category based on directory name and contents
      const dirName = path.basename(dirPath);
      if (dirName.includes('test')) stats.category = 'testing';
      else if (dirName.includes('config')) stats.category = 'configuration';
      else if (dirName.includes('deploy')) stats.category = 'deployment';
      else if (dirName.includes('script')) stats.category = 'scripts';
      else if (dirName.includes('security')) stats.category = 'security';
      else if (dirName.includes('governance')) stats.category = 'governance';
      else if (dirName.includes('observability') || dirName.includes('monitoring')) stats.category = 'observability';
      else if (dirName.includes('platform')) stats.category = 'platform';
      else if (dirName.includes('infra')) stats.category = 'infrastructure';
      else if (dirName.includes('ci')) stats.category = 'ci-cd';
      else if (dirName.includes('compliance')) stats.category = 'compliance';

      return stats;
    } catch (error) {
      // eslint-disable-next-line no-console$'
'      console.error(`Error analyzing ${dirPath}: ${error.message}`);
      return stats;
    }
  }

  /**
   * Infer module responsibility from directory name and contents
   */
  inferResponsibility(dirName, stats) {
    const responsibilities = {
      'scripts': {
        zh: '提供自動化腳本與工具，用於構建、驗證、漂移檢測、依賴管理等開發與運維任務',
        en: 'Provides automation scripts and tools for build, validation, drift detection, dependency management and DevOps tasks'
      },
      'governance': {
        zh: '定義企業級治理框架，包括策略管理、資源治理、合規框架與風險管理',
        en: 'Defines enterprise-level governance framework including policy management, resource governance, compliance frameworks and risk management'
      },
      'platform-governance': {
        zh: '定義 Kubernetes 平台級治理，包括多租戶管理、資源配額、網路策略與准入控制',
        en: 'Defines Kubernetes platform-level governance including multi-tenant management, resource quotas, network policies and admission control'
      },
      'observability': {
        zh: '統一的可觀測性平台，提供指標監控、日誌聚合、分散式追蹤與智能告警',
        en: 'Unified observability platform providing metrics monitoring, log aggregation, distributed tracing and intelligent alerting'
      },
      'security': {
        zh: '安全管理中心，提供威脅檢測、漏洞管理、零信任架構與安全策略配置',
        en: 'Security management center providing threat detection, vulnerability management, zero-trust architecture and security policy configuration'
      },
      'compliance': {
        zh: '合規管理框架，支持多種合規標準（CIS、NIST、ISO）的自動化檢查、證據收集與審計報告',
        en: 'Compliance management framework supporting automated checks, evidence collection and audit reporting for multiple compliance standards (CIS, NIST, ISO)'
      },
      'deployment': {
        zh: '部署管理模組，提供 Kubernetes 部署配置、基線管理與部署策略',
        en: 'Deployment management module providing Kubernetes deployment configurations, baseline management and deployment strategies'
      },
      'ci-cd': {
        zh: 'CI/CD 流水線配置與自動化，支持持續集成、持續交付與 GitOps 工作流',
        en: 'CI/CD pipeline configuration and automation supporting continuous integration, continuous delivery and GitOps workflows'
      },
      'templates': {
        zh: 'Kubernetes 資源模板庫，提供標準化的 ConfigMap、Secret、Service 等資源模板',
        en: 'Kubernetes resource template library providing standardized templates for ConfigMap, Secret, Service and other resources'
      },
      'policies': {
        zh: '策略定義與管理，包括 Gatekeeper、Kyverno 等準入控制策略',
        en: 'Policy definition and management including admission control policies for Gatekeeper, Kyverno and others'
      },
      'monitoring': {
        zh: '監控配置與告警規則，支持 Prometheus、Grafana 等監控工具',
        en: 'Monitoring configuration and alerting rules supporting Prometheus, Grafana and other monitoring tools'
      }
    };

    return responsibilities[dirName] || {
      zh: `${dirName} 模組的功能邏輯與治理邊界`,
      en: `Functional logic and governance boundaries for ${dirName} module`
    };
  }

  /**
   * Scan root-level directories
   */
  scanRootModules() {
    // eslint-disable-next-line no-console$'
'    console.log('📁 Scanning root-level modules...\n');

    for (const dirName of this.sourceDirectories) {
      const dirPath = path.join(REPO_ROOT, dirName);

      if (!fs.existsSync(dirPath)) {
        // eslint-disable-next-line no-console$'
'        console.log(`  ⚠️  Skipping ${dirName} (not found)`);
        continue;
      }

      const stats = this.analyzeDirectory(dirPath);
      const responsibility = this.inferResponsibility(dirName, stats);

      this.modules.set(dirName, {
        path: dirName,
        type: 'root-module',
        stats,
        responsibility,
        needsReadme: !stats.hasReadme
      });

      // eslint-disable-next-line no-console$'
'      console.log(`  ✓ ${dirName} (${stats.files.length} files, ${stats.subdirs.length} subdirs) ${stats.hasReadme ? '✓ README' : '✗ NO README'}`);
    }
  }

  /**
   * Scan src subdirectories
   */
  scanSrcModules() {
    // eslint-disable-next-line no-console$'
'    console.log('\n📁 Scanning src/ modules...\n');

    const srcPath = path.join(REPO_ROOT, 'src');
    if (!fs.existsSync(srcPath)) return;

    const traverse = (currentPath, depth = 0) => {
      if (depth > 3) return; // Limit recursion depth

      const entries = fs.readdirSync(currentPath, { withFileTypes: true });

      for (const entry of entries) {
        if (!entry.isDirectory() || entry.name.startsWith('.')) continue;

        const fullPath = path.join(currentPath, entry.name);
        const relativePath = path.relative(REPO_ROOT, fullPath);
        const stats = this.analyzeDirectory(fullPath);

        this.modules.set(relativePath, {
          path: relativePath,
          type: 'src-module',
          stats,
          responsibility: {
            zh: `${entry.name} 模組的功能邏輯`,
            en: `Functional logic for ${entry.name} module`
          },
          needsReadme: !stats.hasReadme
        });

        // eslint-disable-next-line no-console$'
'        console.log(`  ${'  '.repeat(depth)}✓ ${relativePath} (${stats.files.length} files) ${stats.hasReadme ? '✓' : '✗'}`);

        // Recurse into subdirectories
        if (stats.subdirs.length > 0) {
          traverse(fullPath, depth + 1);
        }
      }
    };

    traverse(srcPath);
  }

  /**
   * Generate metadata files for all modules
   */
  generateMetadataFiles() {
    // eslint-disable-next-line no-console$'
'    console.log(`\n📝 Generating metadata files for ${this.modules.size} modules...\n`);

    if (!fs.existsSync(OUTPUT_DIR)) {
      fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    let generated = 0;

    for (const [modulePath, module] of this.modules) {
      if (!module.needsReadme) {
        // eslint-disable-next-line no-console$'
'        console.log(`  ⊘ Skipping ${modulePath} (already has README)`);
        continue;
      }

      const docId = modulePath.replace(/\//g, '-').replace(/^src-/, '');
      const title = modulePath.split('/').pop()
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

      const metadata = {
        type: 'bilingual-doc-governance',
        doc_id: docId,
        title_zh: `${title} 模組`,
        title_en: `${title} Module`,
        responsibility_zh: module.responsibility.zh,
        responsibility_en: module.responsibility.en,
        category: module.stats.category,
        version: '1.0.0',
        content: {
          overview_zh: `${title} 模組提供的核心功能與治理邏輯。`,
          overview_en: `Core features and governance logic provided by the ${title} module.`,
          features_zh: '- 功能待補充\n- 請根據實際代碼分析補充',
          features_en: '- Features to be added\n- Please supplement based on actual code analysis'
        },
        relationships: {
          depends_on: [],
          conflicts_with: [],
          extends: [],
          supersedes: []
        },
        sbom: {
          authors: ['architecture-team'],
          last_modified: new Date().toISOString().split('T')[0],
          source_file: `${modulePath}/README.md`,
          template_source: 'governance/modules/doc-governance/templates/bilingual-module.md.template',
          generated: true
        },
        validation: {
          max_length: 10000,
          required_sections: ['概述 / Overview', '核心功能 / Core Features'],
          forbidden_patterns: ['TODO(?!:)', 'FIXME', 'XXX']
        },
        tags: [module.stats.category, module.stats.primaryLanguage],
        status: 'draft'
      };

      const metadataPath = path.join(OUTPUT_DIR, `${docId}.yaml`);
      fs.writeFileSync(metadataPath, yaml.dump(metadata), 'utf8');

      // eslint-disable-next-line no-console$'
'      console.log(`  ✓ Generated: ${metadataPath}`);
      generated++;
    }

    // eslint-disable-next-line no-console$'
'    console.log(`\n✅ Generated ${generated} metadata files`);
  }

  /**
   * Generate summary report
   */
  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      totalModules: this.modules.size,
      modulesWithReadme: Array.from(this.modules.values()).filter(m => !m.needsReadme).length,
      modulesNeedingReadme: Array.from(this.modules.values()).filter(m => m.needsReadme).length,
      categories: {},
      languages: {}
    };

    for (const module of this.modules.values()) {
      // Count categories
      report.categories[module.stats.category] = (report.categories[module.stats.category] || 0) + 1;

      // Count languages
      report.languages[module.stats.primaryLanguage] = (report.languages[module.stats.primaryLanguage] || 0) + 1;
    }

    const reportPath = path.join(OUTPUT_DIR, 'module-scan-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');

    // eslint-disable-next-line no-console$'
'    console.log('\n📊 Scan Summary:');
    // eslint-disable-next-line no-console$'
'    console.log(`  Total modules: ${report.totalModules}`);
    // eslint-disable-next-line no-console$'
'    console.log(`  With README: ${report.modulesWithReadme}`);
    // eslint-disable-next-line no-console$'
'    console.log(`  Need README: ${report.modulesNeedingReadme}`);
    // eslint-disable-next-line no-console$'
'    console.log(`\nCategories:`);
    Object.entries(report.categories).forEach(([cat, count]) => {
      // eslint-disable-next-line no-console$'
'      console.log(`  - ${cat}: ${count}`);
    });

    // eslint-disable-next-line no-console$'
'    console.log(`\n📄 Full report: ${reportPath}`);
  }

  /**
   * Run full scan
   */
  run() {
    // eslint-disable-next-line no-console$'
'    console.log('🔍 Module Scanner\n');
    // eslint-disable-next-line no-console$'
'    console.log('='.repeat(60));

    this.scanRootModules();
    this.scanSrcModules();
    this.generateMetadataFiles();
    this.generateReport();

    // eslint-disable-next-line no-console$'
'    console.log('\n' + '='.repeat(60));
    // eslint-disable-next-line no-console$'
'    console.log('✅ Scan complete!\n');
  }
}

// CLI
if (require.main === module) {
  const scanner = new ModuleScanner();
  scanner.run();
}

module.exports = ModuleScanner;
