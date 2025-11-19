# SBOM Tools Module

## Overview
The SBOM Tools module provides comprehensive Software Bill of Materials generation, validation, and management capabilities for tracking dependencies and ensuring supply chain security.

## Purpose
- Generate SBOMs for all artifacts
- Track dependencies and licenses
- Detect vulnerabilities in dependencies
- Ensure compliance with SBOM standards
- Support multiple SBOM formats (SPDX, CycloneDX)
- Enable supply chain transparency

## Prerequisites
- Syft CLI for SBOM generation
- Grype CLI for vulnerability scanning
- Access to artifact registries
- Database for SBOM storage

## Development

### Local Development
```bash
# Install tools
go install github.com/anchore/syft/cmd/syft@latest
go install github.com/anchore/grype/cmd/grype@latest

# Build SBOM tools
go build -o sbom-cli ./cmd/sbom

# Run locally
./sbom-cli generate --help
```

### Testing
```bash
# Run unit tests
go test ./...

# Test SBOM generation
go test ./pkg/generator -v

# Test vulnerability scanning
go test ./pkg/scanner -v
```

## Deployment
```bash
# Build Docker image
docker build -t sbom-tools:latest .

# Deploy to Kubernetes
kubectl apply -f deploy/

# Deploy as sidecar
kubectl apply -f deploy/sidecar/
```

## CLI Usage

### Generate SBOM
```bash
# Generate SBOM for Docker image
sbom-cli generate \
  --image ghcr.io/ai-governance/platform-api:v1.0.0 \
  --format spdx-json \
  --output sbom.json

# Generate SBOM for directory
sbom-cli generate \
  --dir ./app \
  --format cyclonedx \
  --output sbom.xml

# Generate SBOM for npm project
sbom-cli generate \
  --package-manager npm \
  --dir . \
  --output sbom.json
```

### Validate SBOM
```bash
# Validate SBOM format
sbom-cli validate --sbom sbom.json

# Check completeness
sbom-cli validate --sbom sbom.json --check-completeness

# Verify signatures
sbom-cli validate --sbom sbom.json --verify-signature
```

### Compare SBOMs
```bash
# Compare two SBOMs
sbom-cli compare \
  --old sbom-v1.0.json \
  --new sbom-v1.1.json \
  --output diff.json

# Show added dependencies
sbom-cli compare --old v1.json --new v2.json --show added
```

### Scan for Vulnerabilities
```bash
# Scan SBOM for vulnerabilities
sbom-cli scan --sbom sbom.json

# Scan with severity threshold
sbom-cli scan --sbom sbom.json --severity high

# Generate vulnerability report
sbom-cli scan --sbom sbom.json --output report.html
```

## API Endpoints

### Generate SBOM
```bash
curl -X POST http://localhost:8086/api/v1/sbom/generate \
  -H "Content-Type: application/json" \
  -d '{
    "source": {
      "type": "image",
      "reference": "ghcr.io/ai-governance/platform-api:v1.0.0"
    },
    "format": "spdx-json"
  }'
```

### Retrieve SBOM
```bash
curl -X GET http://localhost:8086/api/v1/sbom/{id}
```

### Scan SBOM
```bash
curl -X POST http://localhost:8086/api/v1/sbom/{id}/scan
```

## SBOM Formats

### SPDX JSON Example
```json
{
  "spdxVersion": "SPDX-2.3",
  "dataLicense": "CC0-1.0",
  "SPDXID": "SPDXRef-DOCUMENT",
  "name": "platform-api-v1.0.0",
  "documentNamespace": "https://ai-governance.io/sbom/platform-api-v1.0.0",
  "packages": [
    {
      "SPDXID": "SPDXRef-Package-npm-express-4.18.2",
      "name": "express",
      "versionInfo": "4.18.2",
      "licenseConcluded": "MIT",
      "externalRefs": [
        {
          "referenceCategory": "PACKAGE-MANAGER",
          "referenceType": "purl",
          "referenceLocator": "pkg:npm/express@4.18.2"
        }
      ]
    }
  ]
}
```

### CycloneDX Example
```xml
<?xml version="1.0" encoding="UTF-8"?>
<bom xmlns="http://cyclonedx.org/schema/bom/1.4">
  <metadata>
    <component type="application">
      <name>platform-api</name>
      <version>1.0.0</version>
    </component>
  </metadata>
  <components>
    <component type="library">
      <name>express</name>
      <version>4.18.2</version>
      <licenses>
        <license>
          <id>MIT</id>
        </license>
      </licenses>
    </component>
  </components>
</bom>
```

## Integration Examples

### GitHub Actions
```yaml
name: Generate SBOM
on: [push]

jobs:
  sbom:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Generate SBOM
        uses: ai-governance/sbom-tools/actions/generate@v1
        with:
          format: spdx-json
          output: sbom.json
      
      - name: Upload SBOM
        uses: actions/upload-artifact@v3
        with:
          name: sbom
          path: sbom.json
```

### Kubernetes Sidecar
```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app-with-sbom
spec:
  containers:
    - name: app
      image: myapp:v1.0.0
    - name: sbom-generator
      image: sbom-tools:latest
      command: ['sbom-cli', 'generate', '--watch']
```

## Vulnerability Database
```bash
# Update vulnerability database
sbom-cli db update

# Show database info
sbom-cli db info

# Search for CVE
sbom-cli db search CVE-2023-12345
```

## Reports and Analytics
```bash
# Generate dependency report
sbom-cli report dependencies --sbom sbom.json

# Generate license report
sbom-cli report licenses --sbom sbom.json

# Generate vulnerability summary
sbom-cli report vulnerabilities --sbom sbom.json
```

## Governance Integration
This module integrates with the AI governance framework:
- Signs SBOMs via `07-security/attestation`
- Used by `06-devops/ci-templates` for builds
- Monitored via `08-observability/logging`
- Enforced by `07-security/policy-enforcement`
