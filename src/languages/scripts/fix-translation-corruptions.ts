#!/usr/bin/env node
/**
 * Fix translation corruptions in content files
 *
 * This script scans translation files and automatically fixes common Liquid template
 * syntax errors using the correction functions.
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface FixStats {
  totalFiles: number;
  fixedFiles: number;
  totalCorruptions: number;
  fileDetails: Array<{
    path: string;
    before: number;
    after: number;
  }>;
}

/**
 * Recursively find all markdown and content files
 */
function findContentFiles(dir: string, fileList: string[] = []): string[] {
  if (!fs.existsSync(dir)) {
    return fileList;
  }

  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      // Skip node_modules and hidden directories
      if (!file.startsWith('.') && file !== 'node_modules') {
        findContentFiles(filePath, fileList);
      }
    } else if (file.endsWith('.md') || file.endsWith('.html') || file.endsWith('.json')) {
      fileList.push(filePath);
    }
  });

  return fileList;
}

/**
 * Fix corruptions in a single file
 */
async function fixFileCorruptions(
  filePath: string,
  correctFn: (content: string, eng: string, ctx: any) => string,
  countFn: (content: string) => number
): Promise<{ before: number; after: number }> {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const before = countFn(content);

    if (before > 0) {
      const fixed = correctFn(content, '', {});
      const after = countFn(fixed);

      if (after < before) {
        fs.writeFileSync(filePath, fixed, 'utf-8');
        return { before, after };
      }
    }

    return { before: 0, after: 0 };
  } catch (error) {
    console.error(`Error processing ${filePath}:`, error);
    return { before: 0, after: 0 };
  }
}

/**
 * Main function to fix all corruptions
 */
async function fixAllCorruptions(): Promise<FixStats> {
  // Import the correction functions dynamically
  const correctModule = await import('../lib/correct-translation-content.js');
  const { correctTranslatedContentStrings, countLiquidCorruptions } = correctModule;

  const stats: FixStats = {
    totalFiles: 0,
    fixedFiles: 0,
    totalCorruptions: 0,
    fileDetails: [],
  };

  // Look for content in common locations
  const searchDirs = [
    path.join(__dirname, '../../../12-documentation'),
    path.join(__dirname, '../../../docs'),
    path.join(__dirname, '../../../root-system-core/apps/cherry-studio-main/src/renderer/src/i18n'),
  ];

  console.log('🔧 Fixing translation corruptions...\n');

  for (const dir of searchDirs) {
    if (fs.existsSync(dir)) {
      console.log(`Scanning: ${dir}`);
      const files = findContentFiles(dir);

      for (const file of files) {
        stats.totalFiles++;
        const result = await fixFileCorruptions(
          file,
          correctTranslatedContentStrings,
          countLiquidCorruptions
        );

        if (result.before > 0) {
          stats.fixedFiles++;
          stats.totalCorruptions += result.before - result.after;
          stats.fileDetails.push({
            path: path.relative(process.cwd(), file),
            before: result.before,
            after: result.after,
          });
        }
      }
    }
  }

  return stats;
}

/**
 * Display results
 */
function displayResults(stats: FixStats): void {
  console.log('\n🔧 Translation Corruption Fix Report\n');
  console.log('='.repeat(50));
  console.log(`Total files scanned: ${stats.totalFiles}`);
  console.log(`Files fixed: ${stats.fixedFiles}`);
  console.log(`Total corruptions fixed: ${stats.totalCorruptions}`);
  console.log('='.repeat(50));

  if (stats.fileDetails.length > 0) {
    console.log('\n📁 Fixed files:\n');
    stats.fileDetails.forEach(({ path, before, after }) => {
      console.log(`  ${path}: ${before} → ${after} corruption(s)`);
    });
  } else {
    console.log('\n✅ No corruptions found to fix!');
  }

  console.log('\n');
}

// Run the script
fixAllCorruptions()
  .then(displayResults)
  .catch(error => {
    console.error('Error:', error);
    process.exit(1);
  });
