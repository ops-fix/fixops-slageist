#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const [reportDir] = process.argv.slice(2);

if (!reportDir) {
  console.error('Usage: generate-performance-report.js <report-directory>');
  process.exit(1);
}

const files = fs
  .readdirSync(reportDir)
  .filter((file) => file.endsWith('.json'))
  .map((file) => path.join(reportDir, file));

const summary = {
  generatedAt: new Date().toISOString(),
  reportCount: files.length,
  reports: [],
};

files.forEach((file) => {
  try {
    const raw = fs.readFileSync(file, 'utf8');
    const data = JSON.parse(raw);
    const metrics = {
      file: path.basename(file),
      scenarios: data?.metrics?.iterations,
      httpReqDuration: data?.metrics?.http_req_duration?.values ?? null,
      httpReqFailed: data?.metrics?.http_req_failed?.values ?? null,
    };
    summary.reports.push(metrics);
  } catch (error) {
    summary.reports.push({ file: path.basename(file), error: error.message });
  }
});

const outputFile = path.join(reportDir, 'summary.json');
fs.writeFileSync(outputFile, JSON.stringify(summary, null, 2));

console.log(`Performance summary written to ${outputFile}`);
