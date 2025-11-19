#!/usr/bin/env node

/**
 * CLI tool for auto-remediation
 * Usage: npm start -- [options]
 */

const { AutoFixEngine } = require('./auto-fix-engine');

const args = process.argv.slice(2);
const dryRun = process.env.DRY_RUN !== 'false';
const githubToken = process.env.GITHUB_TOKEN;

console.log('='.repeat(60));
console.log('01-core Auto-Remediation Engine');
console.log('='.repeat(60));
console.log(`Mode: ${dryRun ? 'DRY RUN' : 'LIVE'}`);
console.log(`GitHub Token: ${githubToken ? 'Provided' : 'Not provided'}`);
console.log('='.repeat(60));
console.log('');

const engine = new AutoFixEngine({
  githubToken,
  dryRun,
});

engine.run().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
