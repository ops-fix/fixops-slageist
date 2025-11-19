#!/usr/bin/env node
/**
 * Count translation corruptions in content files
 *
 * This script scans translation files and counts common Liquid template
 * syntax errors that can be automatically fixed.
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface CorruptionStats {
  totalFiles: number;
  corruptedFiles: number;
  totalCorruptions: number;
  fileDetails: Array<{
    path: string;
    count: number;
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
 * Count corruptions in a single file
 */
function countFileCorruptions(filePath: string): number {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    // Use the global reference set by main()
    const countFn = (global as any).countLiquidCorruptions;
    return countFn ? countFn(content) : 0;
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
    return 0;
  }
}

/**
 * Main function to count all corruptions
 */
function countAllCorruptions(): CorruptionStats {
  const stats: CorruptionStats = {
    totalFiles: 0,
    corruptedFiles: 0,
    totalCorruptions: 0,
    fileDetails: [],
  };

  // Look for content in common locations
  const searchDirs = [
    path.join(__dirname, '../../../12-documentation'),
    path.join(__dirname, '../../../docs'),
    path.join(__dirname, '../../../root-system-core/apps/cherry-studio-main/src/renderer/src/i18n'),
  ];

  console.log('🔍 Scanning for translation corruptions...\n');

  searchDirs.forEach(dir => {
    if (fs.existsSync(dir)) {
      console.log(`Scanning: ${dir}`);
      const files = findContentFiles(dir);

      files.forEach(file => {
        stats.totalFiles++;
        const count = countFileCorruptions(file);

        if (count > 0) {
          stats.corruptedFiles++;
          stats.totalCorruptions += count;
          stats.fileDetails.push({
            path: path.relative(process.cwd(), file),
            count,
          });
        }
      });
    }
  });

  return stats;
}

/**
 * Display results
 */
function displayResults(stats: CorruptionStats): void {
  console.log('\n📊 Translation Corruption Report\n');
  console.log('='.repeat(50));
  console.log(`Total files scanned: ${stats.totalFiles}`);
  console.log(`Files with corruptions: ${stats.corruptedFiles}`);
  console.log(`Total corruptions found: ${stats.totalCorruptions}`);
  console.log('='.repeat(50));

  if (stats.fileDetails.length > 0) {
    console.log('\n📁 Files with corruptions:\n');
    stats.fileDetails.forEach(({ path, count }) => {
      console.log(`  ${path}: ${count} corruption(s)`);
    });
  } else {
    console.log('\n✅ No corruptions found!');
  }

  console.log('\n');

  // Exit with error code if corruptions found
  if (stats.totalCorruptions > 0) {
    console.log('⚠️  Corruptions detected. Run correction script to fix them.');
    process.exit(1);
  }
}

// Run the script
async function main() {
  // Import the correction functions dynamically
  const correctModule = await import('../lib/correct-translation-content.js');
  const { countLiquidCorruptions: countFn } = correctModule;

  // Override the global reference
  (global as any).countLiquidCorruptions = countFn;

  const stats = countAllCorruptions();
  displayResults(stats);
}

main().catch(error => {
  console.error('Error:', error);
  process.exit(1);
});
