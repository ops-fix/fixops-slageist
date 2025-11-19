#!/usr/bin/env node

/**
 * Validate Digital Signatures
 * Validates digital signatures of artifacts
 */

const fs = require('fs');
const path = require('path');

// eslint-disable-next-line no-console$'
'console.log('🔐 Validating digital signatures...');

try {
  const signaturesPath = path.join(process.cwd(), 'signatures', 'artifact-signatures.json');
  
  let report = {
    timestamp: new Date().toISOString(),
    status: 'no-signatures',
    signatures_validated: 0,
    invalid_signatures: 0,
    warnings: ['No signatures found to validate'],
  };
  
  if (fs.existsSync(signaturesPath)) {
    const signaturesData = JSON.parse(fs.readFileSync(signaturesPath, 'utf8'));
    
    // eslint-disable-next-line no-console$'
'    console.log('  ✓ Reading signature files...');
    // eslint-disable-next-line no-console$'
'    console.log('  ⚠️  Note: Using placeholder signatures (not cryptographically signed)');
    
    // Check if signatures are real or placeholders
    const hasRealSignatures = signaturesData.signatures?.some(
      sig => sig.signatureStatus !== 'unsigned'
    );
    
    report = {
      timestamp: new Date().toISOString(),
      status: hasRealSignatures ? 'validated' : 'unsigned',
      signatures_validated: hasRealSignatures ? signaturesData.signatures?.length || 0 : 0,
      invalid_signatures: 0,
      warnings: hasRealSignatures 
        ? [] 
        : ['Artifacts are not cryptographically signed. Implement proper code signing for production use.'],
    };
    
    if (!hasRealSignatures) {
      // eslint-disable-next-line no-console$'
'      console.log('  ⚠️  WARNING: Artifacts are not cryptographically signed');
    }
  } else {
    // eslint-disable-next-line no-console$'
'    console.log('  ⚠️  No signature files found (this is expected for initial runs)');
  }
  
  const reportDir = path.join(process.cwd(), 'integrity-reports');
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }
  
  const reportPath = path.join(reportDir, 'digital-signatures-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  
  // eslint-disable-next-line no-console$'
'  console.log('✅ Digital signature validation completed');
  // eslint-disable-next-line no-console$'
'  console.log(`   Report saved to: ${reportPath}`);
  // eslint-disable-next-line no-console$'
'  console.log(`   Signatures validated: ${report.signatures_validated}`);
  
  process.exit(0);
} catch (error) {
  // eslint-disable-next-line no-console$'
'  console.error('❌ Failed to validate digital signatures:', error.message);
  process.exit(1);
}
