#!/usr/bin/env node

import { Command } from 'commander';
import { cloneRepository } from './clone.js';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read package.json
const packageJson = JSON.parse(readFileSync(resolve(__dirname, '../package.json'), 'utf-8'));
const { version, description } = packageJson;

const program = new Command();

program.name('gh-clone').description(description).version(version);

program
  .command('clone')
  .argument('<repository>', 'Repository in format owner/repo or full GitHub URL')
  .option('-d, --dir <directory>', 'Target directory for cloning')
  .option('-b, --branch <branch>', 'Branch to clone')
  .option('--token <token>', 'GitHub token for authentication')
  .description('Clone a GitHub repository')
  .action(async (repository: string, options) => {
    try {
      await cloneRepository(repository, options);
    } catch (error) {
      console.error('Error:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

// Default action - if just "gh-clone owner/repo" is provided
program
  .argument('[repository]', 'Repository in format owner/repo (shorthand for clone command)')
  .option('-d, --dir <directory>', 'Target directory for cloning')
  .option('-b, --branch <branch>', 'Branch to clone')
  .option('--token <token>', 'GitHub token for authentication')
  .action(async (repository?: string, options?: any) => {
    if (repository) {
      try {
        await cloneRepository(repository, options || {});
      } catch (error) {
        console.error('Error:', error instanceof Error ? error.message : error);
        process.exit(1);
      }
    }
  });

program.parse(process.argv);

// Show help if no arguments provided
if (process.argv.length === 2) {
  program.help();
}
