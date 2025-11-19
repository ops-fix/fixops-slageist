# Attestation Module

## Overview
The Attestation module provides cryptographic signing and verification capabilities for artifacts, ensuring supply chain integrity and provenance tracking.

## Purpose
- Sign container images and artifacts
- Generate provenance attestations
- Verify signatures and attestations
- Track artifact lineage
- Implement SLSA compliance
- Enable trust in the software supply chain

## Prerequisites
- Cosign CLI installed
- Signing keys (KMS or local)
- Container registry with OCI support
- Rekor transparency log (optional)

## Development

### Local Development
```bash
# Install Cosign
go install github.com/sigstore/cosign/v2/cmd/cosign@latest

# Generate key pair
cosign generate-key-pair

# Build attestation service
go build -o attestation-service ./cmd/service
```

### Testing
```bash
# Run unit tests
go test ./...

# Test signing
go test ./pkg/signer -v

# Test verification
go test ./pkg/verifier -v
```

## Deployment
```bash
# Deploy to Kubernetes
kubectl apply -f deploy/

# Configure with KMS
kubectl create secret generic cosign-keys \
  --from-literal=kms-key=gcpkms://projects/PROJECT/locations/LOCATION/keyRings/RING/cryptoKeys/KEY
```

## Signing Operations

### Sign Container Image
```bash
# Sign with local keys
cosign sign --key cosign.key \
  ghcr.io/ai-governance/platform-api:v1.0.0

# Sign with KMS
cosign sign --key gcpkms://projects/.../cryptoKeys/key \
  ghcr.io/ai-governance/platform-api:v1.0.0

# Sign with keyless (OIDC)
cosign sign \
  ghcr.io/ai-governance/platform-api:v1.0.0
```

### Sign Blob (Arbitrary File)
```bash
# Sign a file
cosign sign-blob --key cosign.key \
  --output-signature file.sig \
  file.txt

# Sign SBOM
cosign sign-blob --key cosign.key \
  --output-signature sbom.sig \
  sbom.json
```

### Attach SBOM
```bash
# Attach SBOM to image
cosign attach sbom \
  --sbom sbom.json \
  ghcr.io/ai-governance/platform-api:v1.0.0
```

## Attestation Generation

### SLSA Provenance
```bash
# Generate SLSA provenance
cosign attest --key cosign.key \
  --predicate provenance.json \
  --type slsaprovenance \
  ghcr.io/ai-governance/platform-api:v1.0.0
```

### Vulnerability Scan Attestation
```bash
# Generate scan attestation
cosign attest --key cosign.key \
  --predicate scan-results.json \
  --type vuln \
  ghcr.io/ai-governance/platform-api:v1.0.0
```

### Custom Attestation
```bash
# Generate custom attestation
cosign attest --key cosign.key \
  --predicate custom-data.json \
  --type https://ai-governance.io/attestation/v1 \
  ghcr.io/ai-governance/platform-api:v1.0.0
```

## Verification

### Verify Signature
```bash
# Verify with public key
cosign verify --key cosign.pub \
  ghcr.io/ai-governance/platform-api:v1.0.0

# Verify keyless signature
cosign verify \
  --certificate-identity user@example.com \
  --certificate-oidc-issuer https://accounts.google.com \
  ghcr.io/ai-governance/platform-api:v1.0.0
```

### Verify Attestation
```bash
# Verify SLSA provenance
cosign verify-attestation --key cosign.pub \
  --type slsaprovenance \
  ghcr.io/ai-governance/platform-api:v1.0.0

# Verify and extract attestation
cosign verify-attestation --key cosign.pub \
  --type vuln \
  ghcr.io/ai-governance/platform-api:v1.0.0 | jq .
```

## SLSA Provenance Example

```json
{
  "_type": "https://in-toto.io/Statement/v0.1",
  "predicateType": "https://slsa.dev/provenance/v0.2",
  "subject": [
    {
      "name": "ghcr.io/ai-governance/platform-api",
      "digest": {
        "sha256": "abc123..."
      }
    }
  ],
  "predicate": {
    "builder": {
      "id": "https://github.com/ai-governance/workflows/build.yml"
    },
    "buildType": "https://github.com/Attestations/GitHubActionsWorkflow@v1",
    "invocation": {
      "configSource": {
        "uri": "git+https://github.com/ai-governance/platform@refs/heads/main",
        "digest": {
          "sha1": "def456..."
        }
      }
    },
    "metadata": {
      "buildStartedOn": "2023-01-15T10:00:00Z",
      "buildFinishedOn": "2023-01-15T10:15:00Z"
    },
    "materials": [
      {
        "uri": "git+https://github.com/ai-governance/platform",
        "digest": {
          "sha1": "def456..."
        }
      }
    ]
  }
}
```

## Policy Enforcement

### Admission Controller
```yaml
apiVersion: policy.sigstore.dev/v1beta1
kind: ClusterImagePolicy
metadata:
  name: require-signed-images
spec:
  images:
    - glob: "ghcr.io/ai-governance/*"
  authorities:
    - key:
        data: |
          -----BEGIN PUBLIC KEY-----
          ...
          -----END PUBLIC KEY-----
    - keyless:
        url: https://fulcio.sigstore.dev
        identities:
          - issuer: https://accounts.google.com
            subject: ".*@ai-governance.io"
```

## GitHub Actions Integration

```yaml
name: Sign and Attest

on:
  push:
    tags:
      - 'v*'

jobs:
  sign:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      id-token: write
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Install Cosign
        uses: sigstore/cosign-installer@v3
      
      - name: Build image
        run: docker build -t ghcr.io/${{ github.repository }}:${{ github.ref_name }} .
      
      - name: Sign image
        run: |
          cosign sign --yes \
            ghcr.io/${{ github.repository }}:${{ github.ref_name }}
      
      - name: Generate SBOM
        uses: anchore/sbom-action@v0
        with:
          image: ghcr.io/${{ github.repository }}:${{ github.ref_name }}
      
      - name: Attest SBOM
        run: |
          cosign attest --yes \
            --predicate sbom.spdx.json \
            --type spdx \
            ghcr.io/${{ github.repository }}:${{ github.ref_name }}
      
      - name: Generate provenance
        uses: slsa-framework/slsa-github-generator/.github/workflows/generator_container_slsa3.yml@v1.4.0
```

## Key Management

### KMS Integration
```bash
# AWS KMS
export COSIGN_KMS_KEY=awskms:///arn:aws:kms:...

# GCP KMS
export COSIGN_KMS_KEY=gcpkms://projects/.../cryptoKeys/key

# Azure KMS
export COSIGN_KMS_KEY=azurekms://vault.azure.net/keys/key
```

### Vault Integration
```bash
# Configure Vault transit
cosign generate-key-pair --kms hashivault://transit/keys/cosign
```

## Transparency Log

### Rekor Integration
```bash
# Upload to Rekor
cosign upload blob --bundle bundle.json file.txt

# Search Rekor
rekor-cli search --artifact file.txt

# Verify with transparency log
cosign verify --rekor-url https://rekor.sigstore.dev \
  ghcr.io/ai-governance/platform-api:v1.0.0
```

## Governance Integration
This module integrates with the AI governance framework:
- Signs SBOMs from `07-security/sbom-tools`
- Used by `06-devops/ci-templates` for releases
- Verified by `07-security/policy-enforcement`
- Monitored via `08-observability/logging`
