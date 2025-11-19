#!/usr/bin/env node
/**
 * Purpose: Minimal dependency bump utility for Node/Go modules with conservative rules.
 * Behavior:
 *  - For package.json, bump patch versions (x.y.z -> x.y.(z+1)) unless locked by exact version or range contains tags.
 *  - For go.mod, run `go get -u=patch` if available.
 *  - Emits a JSON report to stdout and writes updated files in place (no commit).
 */
const fs = require('fs');
const cp = require('child_process');
const path = require('path');

function bumpPatch(v) {
  const m = v.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return v;
  return `${m[1]}.${m[2]}.${parseInt(m[3],10)+1}`;
}

function logError(message) {
  // eslint-disable-next-line no-console$'
'  console.error(`ERROR: ${message}`);
}

function logWarning(message) {
  // eslint-disable-next-line no-console$'
'  console.error(`WARNING: ${message}`);
}

const report = { updated: [], skipped: [], errors: [] };

try {
  if (fs.existsSync('package.json')) {
    try {
      const pkgPath = path.resolve('package.json');
      
      // Check read permission
      try {
        fs.accessSync(pkgPath, fs.constants.R_OK);
      } catch (e) {
        const errMsg = `Permission denied reading package.json`;
        logError(errMsg);
        report.errors.push(errMsg);
        process.exit(1);
      }
      
      // Read and parse package.json
      let pkg;
      try {
        const content = fs.readFileSync(pkgPath, 'utf8');
        pkg = JSON.parse(content);
      } catch (e) {
        const errMsg = `Failed to parse package.json: ${e.message}`;
        logError(errMsg);
        report.errors.push(errMsg);
        process.exit(1);
      }
      
      // Process dependencies
      const deps = ['dependencies','devDependencies','peerDependencies'];
      for (const section of deps) {
        if (!pkg[section]) continue;
        for (const [name, ver] of Object.entries(pkg[section])) {
          if (/^[0-9]+\.[0-9]+\.[0-9]+$/.test(ver)) {
            const newVer = bumpPatch(ver);
            if (newVer !== ver) {
              pkg[section][name] = newVer;
              report.updated.push({type:'npm', name, from: ver, to: newVer});
            }
          } else {
            report.skipped.push({type:'npm', name, reason:'non-exact or tag/range', ver});
          }
        }
      }
      
      // Write updated package.json
      try {
        fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
      } catch (e) {
        const errMsg = `Failed to write package.json: ${e.message}`;
        logError(errMsg);
        report.errors.push(errMsg);
        process.exit(1);
      }
    } catch (e) {
      const errMsg = `Error processing package.json: ${e.message}`;
      logError(errMsg);
      report.errors.push(errMsg);
    }
  } else {
    logWarning('package.json not found, skipping npm dependencies');
  }

  if (fs.existsSync('go.mod')) {
    try {
      cp.execSync('go version', {stdio:'ignore'});
      try {
        cp.execSync('go get -u=patch ./...', {stdio:'inherit'});
        report.updated.push({type:'go', cmd:'go get -u=patch ./...'});
      } catch (e) {
        const msg = 'go get -u=patch failed';
        logWarning(msg);
        report.skipped.push({type:'go', reason:msg});
      }
    } catch (e) {
      logWarning('go not installed, skipping Go modules');
      report.skipped.push({type:'go', reason:'go not installed'});
    }
  } else {
    logWarning('go.mod not found, skipping Go modules');
  }

  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  
  // Exit with error if there were any errors
  if (report.errors.length > 0) {
    process.exit(1);
  }
} catch (e) {
  logError(`Unexpected error: ${e.message}`);
  // eslint-disable-next-line no-console$'
'  console.error(e.stack);
  process.exit(1);
}
