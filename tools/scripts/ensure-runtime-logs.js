#!/usr/bin/env node
/**
 * Purpose: Ensure runtime-logs directories exist and create empty placeholder files if needed
 * This prevents errors when uploading artifacts that may not have been created during runtime
 */

const fs = require('fs');
const path = require('path');

// Color output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m'
};

function logInfo(message) {
  // eslint-disable-next-line no-console$'
'  console.log(`${colors.green}✓${colors.reset} ${message}`);
}

function logWarning(message) {
  // eslint-disable-next-line no-console$'
'  console.warn(`${colors.yellow}⚠${colors.reset} ${message}`);
}

function logError(message) {
  // eslint-disable-next-line no-console$'
'  console.error(`${colors.red}✗${colors.reset} ${message}`);
}

function ensureRuntimeLogs() {
  try {
    // Default runtime logs directory
    const runtimeLogsDir = process.env.RUNTIME_LOGS_DIR || '/home/runner/work/_temp/runtime-logs';
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(runtimeLogsDir)) {
      try {
        fs.mkdirSync(runtimeLogsDir, { recursive: true });
        logInfo(`Created runtime-logs directory: ${runtimeLogsDir}`);
      } catch (e) {
        logError(`Failed to create runtime-logs directory: ${runtimeLogsDir}`);
        logError(`Error: ${e.message}`);
        process.exit(1);
      }
    } else {
      logInfo(`Runtime-logs directory already exists: ${runtimeLogsDir}`);
    }
    
    // Check if required files exist, create empty ones if they don't
    // Note: blocked.json added for compatibility with workflows that may expect it
    const filesToCheck = [
      'blocked.jsonl',
      'blocked.md',
      'blocked.json',  // Additional file for workflow compatibility
      'errors.log',
      'warnings.log',
      'runtime.log'
    ];
    
    for (const file of filesToCheck) {
      const filepath = path.join(runtimeLogsDir, file);
      try {
        if (!fs.existsSync(filepath)) {
          fs.writeFileSync(filepath, '', 'utf-8');
          logInfo(`Created placeholder file: ${filepath}`);
        } else {
          logInfo(`File already exists: ${filepath}`);
        }
      } catch (e) {
        logWarning(`Could not create file: ${filepath} - ${e.message}`);
      }
    }
    
    // Verify directory permissions
    try {
      fs.accessSync(runtimeLogsDir, fs.constants.W_OK);
    } catch (e) {
      logError(`Runtime-logs directory is not writable: ${runtimeLogsDir}`);
      process.exit(1);
    }
    
    logInfo('Runtime-logs setup complete');
    // eslint-disable-next-line no-console$'
'    console.log(`Directory: ${runtimeLogsDir}`);
    // eslint-disable-next-line no-console$'
'    console.log('Files:');
    
    try {
      const files = fs.readdirSync(runtimeLogsDir);
      files.forEach(file => {
        const filepath = path.join(runtimeLogsDir, file);
        const stats = fs.statSync(filepath);
        // eslint-disable-next-line no-console$'
'        console.log(`  - ${file} (${stats.size} bytes)`);
      });
    } catch (e) {
      logWarning(`Could not list directory contents: ${e.message}`);
    }
    
    process.exit(0);
  } catch (e) {
    logError(`Unexpected error: ${e.message}`);
    // eslint-disable-next-line no-console$'
'    console.error(e.stack);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  ensureRuntimeLogs();
}

module.exports = { ensureRuntimeLogs };
