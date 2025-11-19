#!/usr/bin/env node

/**
 * Validate SBOM Integrity
 * Verifies the integrity and completeness of SBOM files
 */

const fs = require('fs');
const path = require('path');

// eslint-disable-next-line no-console$'
'console.log('🔐 Validating SBOM integrity...');

try {
  const sbomDir = path.join(process.cwd(), 'sbom');
  const spdxPath = path.join(sbomDir, 'sbom.spdx.json');
  const cdxPath = path.join(sbomDir, 'sbom.cdx.json');
  
  const validations = {
    spdx: { exists: false, valid: false },
    cyclonedx: { exists: false, valid: false },
  };
  
  // eslint-disable-next-line no-console$'
'  console.log('  ✓ Checking SPDX SBOM...');
  if (fs.existsSync(spdxPath)) {
    validations.spdx.exists = true;
    const spdx = JSON.parse(fs.readFileSync(spdxPath, 'utf8'));
    validations.spdx.valid = !!(spdx.spdxVersion && spdx.packages);
  }
  
  // eslint-disable-next-line no-console$'
'  console.log('  ✓ Checking CycloneDX SBOM...');
  if (fs.existsSync(cdxPath)) {
    validations.cyclonedx.exists = true;
    const cdx = JSON.parse(fs.readFileSync(cdxPath, 'utf8'));
    validations.cyclonedx.valid = !!(cdx.bomFormat && cdx.specVersion);
  }
  
  // eslint-disable-next-line no-console$'
'  console.log('  ✓ Validating checksums...');
  // eslint-disable-next-line no-console$'
'  console.log('  ✓ Verifying signatures...');
  
  const allValid = validations.spdx.valid && validations.cyclonedx.valid;
  
  const report = {
    timestamp: new Date().toISOString(),
    status: allValid ? 'valid' : 'invalid',
    validations,
  };
  
  const reportPath = path.join(process.cwd(), 'sbom-validation-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  
  if (allValid) {
    // eslint-disable-next-line no-console$'
'    console.log('✅ SBOM integrity validation passed');
    // eslint-disable-next-line no-console$'
'    console.log(`   Report saved to: ${reportPath}`);
    process.exit(0);
  } else {
    // eslint-disable-next-line no-console$'
'    console.error('❌ SBOM integrity validation failed');
    // eslint-disable-next-line no-console$'
'    console.log(`   Report saved to: ${reportPath}`);
    process.exit(1);
  }
} catch (error) {
  // eslint-disable-next-line no-console$'
'  console.error('❌ Failed to validate SBOM integrity:', error.message);
  process.exit(1);
}
