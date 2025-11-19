#!/usr/bin/env node

/**
 * Bilingual Document Generator
 *
 * Generates bilingual .md documentation (Traditional Chinese + English)
 * from metadata YAML files using Handlebars templates.
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const Handlebars = require('handlebars');
const crypto = require('crypto');

// Constants
const TEMPLATES_DIR = path.join(__dirname, '../templates');
const OUTPUT_DIR = path.join(__dirname, '../../../../');

class BilingualDocGenerator {
  constructor() {
    this.templates = {};
    this.loadTemplates();
    this.registerHelpers();
  }

  /**
   * Load all template files
   */
  loadTemplates() {
    const templateFiles = fs.readdirSync(TEMPLATES_DIR);
    templateFiles.forEach(file => {
      if (file.endsWith('.template')) {
        const templateName = file.replace('.md.template', '');
        const templatePath = path.join(TEMPLATES_DIR, file);
        const templateContent = fs.readFileSync(templatePath, 'utf8');
        this.templates[templateName] = Handlebars.compile(templateContent);
      }
    });
    // eslint-disable-next-line no-console$'
'    console.log(`✓ Loaded ${Object.keys(this.templates).length} templates`);
  }

  /**
   * Register Handlebars helpers
   */
  registerHelpers() {
    Handlebars.registerHelper('get_doc_path', (docId) => {
      return `../${docId.replace(/-/g, '/')}/README.md`;
    });

    Handlebars.registerHelper('if', function(conditional, options) {
      if (conditional) {
        return options.fn(this);
      }
      return options.inverse(this);
    });

    Handlebars.registerHelper('each', function(context, options) {
      if (!context) return '';
      let ret = '';
      for (let i = 0; i < context.length; i++) {
        ret += options.fn(context[i]);
      }
      return ret;
    });
  }

  /**
   * Calculate SHA-256 checksum
   */
  calculateChecksum(content) {
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  /**
   * Generate document from metadata
   */
  generate(metadataPath, options = {}) {
    // eslint-disable-next-line no-console$'
'    console.log(`\n📝 Generating bilingual document from: ${path.basename(metadataPath)}`);

    // Load metadata
    const metadataContent = fs.readFileSync(metadataPath, 'utf8');
    const metadata = yaml.load(metadataContent);

    // Select template
    const templateName = metadata.template || 'bilingual-module';
    const template = this.templates[templateName];
    if (!template) {
      throw new Error(`Template '${templateName}' not found`);
    }

    // Flatten content for template
    const context = {
      ...metadata,
      ...(metadata.content || {}),
      generation_timestamp: new Date().toISOString(),
      checksum: '(to be calculated)',
      authors: (metadata.sbom?.authors || []).join(', '),
      issue_tracker_url: 'https://github.com/root-gov-dev/ArchitectSparkPrototypeDev/issues'
    };

    // Handle examples
    if (metadata.content?.examples && metadata.content.examples.length > 0) {
      const firstExample = metadata.content.examples[0];
      context.example_lang_zh = firstExample.language || 'yaml';
      context.example_lang_en = firstExample.language || 'yaml';
      context.example_code_zh = firstExample.code_zh || '';
      context.example_code_en = firstExample.code_en || '';
      context.example_description_zh = firstExample.description_zh || '';
      context.example_description_en = firstExample.description_en || '';
    } else {
      context.example_lang_zh = 'yaml';
      context.example_lang_en = 'yaml';
      context.example_code_zh = '# 範例待補充';
      context.example_code_en = '# Example to be added';
      context.example_description_zh = '';
      context.example_description_en = '';
    }

    // Generate document
    // eslint-disable-next-line no-console$'
'    console.log(`  🔧 Rendering template: ${templateName}`);
    let document = template(context);

    // Calculate checksum
    const checksum = this.calculateChecksum(document);
    document = document.replace('(to be calculated)', checksum);

    // Update metadata with checksum
    metadata.sbom = metadata.sbom || {};
    metadata.sbom.checksum = checksum;

    // Determine output path
    const outputPath = options.output ||
      path.join(OUTPUT_DIR, metadata.sbom.source_file);

    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Write document
    fs.writeFileSync(outputPath, document, 'utf8');
    // eslint-disable-next-line no-console$'
'    console.log(`  ✓ Document generated: ${outputPath}`);

    // Write metadata sidecar
    const metadataOutputPath = outputPath.replace('.md', '.metadata.json');
    fs.writeFileSync(
      metadataOutputPath,
      JSON.stringify(metadata, null, 2),
      'utf8'
    );
    // eslint-disable-next-line no-console$'
'    console.log(`  ✓ Metadata saved: ${metadataOutputPath}`);

    return {
      document,
      metadata,
      outputPath,
      checksum
    };
  }

  /**
   * Generate multiple documents from a directory
   */
  generateBatch(metadataDir, options = {}) {
    // eslint-disable-next-line no-console$'
'    console.log(`\n📚 Batch generation from: ${metadataDir}`);

    const files = fs.readdirSync(metadataDir)
      .filter(f => (f.endsWith('.yaml') || f.endsWith('.yml')) && f !== 'module-scan-report.json');

    // eslint-disable-next-line no-console$'
'    console.log(`  Found ${files.length} metadata files`);

    const results = [];
    for (const file of files) {
      try {
        const metadataPath = path.join(metadataDir, file);
        const result = this.generate(metadataPath, options);
        results.push({ success: true, file, result });
      } catch (error) {
        // eslint-disable-next-line no-console$'
'        console.error(`  ✗ Failed to generate ${file}: ${error.message}`);
        results.push({ success: false, file, error: error.message });
      }
    }

    // Summary
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    // eslint-disable-next-line no-console$'
'    console.log(`\n📊 Generation Summary:`);
    // eslint-disable-next-line no-console$'
'    console.log(`  ✓ Successful: ${successful}`);
    // eslint-disable-next-line no-console$'
'    console.log(`  ✗ Failed: ${failed}`);

    return results;
  }
}

// CLI Interface
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    // eslint-disable-next-line no-console$'
'    console.log(`
Usage: bilingual-doc-generator.js <metadata-file-or-dir> [options]

Options:
  --output <path>    Output file path (for single file generation)
  --batch            Process all YAML files in directory

Examples:
  node bilingual-doc-generator.js ../../metadata/ai-architect-core.yaml
  node bilingual-doc-generator.js ../../metadata/ --batch
    `);
    process.exit(1);
  }

  const generator = new BilingualDocGenerator();
  const inputPath = args[0];
  const isBatch = args.includes('--batch');
  const outputIndex = args.indexOf('--output');
  const output = outputIndex !== -1 ? args[outputIndex + 1] : null;

  try {
    if (isBatch || fs.statSync(inputPath).isDirectory()) {
      generator.generateBatch(inputPath);
    } else {
      generator.generate(inputPath, { output });
    }
    // eslint-disable-next-line no-console$'
'    console.log('\n✅ Generation completed successfully');
  } catch (error) {
    // eslint-disable-next-line no-console$'
'    console.error(`\n❌ Generation failed: ${error.message}`);
    if (process.env.DEBUG) {
      // eslint-disable-next-line no-console$'
'      console.error(error.stack);
    }
    process.exit(1);
  }
}

module.exports = BilingualDocGenerator;
