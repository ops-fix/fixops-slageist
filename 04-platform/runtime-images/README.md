# Platform Runtime Images Module

## Overview
The Runtime Images module provides secure, hardened container base images for all AI governance platform components with built-in security scanning and attestation.

## Purpose
- Provide standardized base images for platform services
- Ensure consistent security posture across all containers
- Include SBOM generation for all images
- Implement image signing and attestation
- Maintain vulnerability-free runtime environments

## Prerequisites
- Docker or Podman
- Container registry with OCI support
- Cosign for image signing
- Syft/Grype for SBOM and vulnerability scanning

## Development

### Local Development
```bash
# Build base images
make build-all

# Build specific image
make build IMAGE=base-python

# Scan for vulnerabilities
make scan IMAGE=base-python:latest
```

### Testing
```bash
# Test image builds
make test-builds

# Verify security compliance
make security-scan

# Test image functionality
make test-runtime
```

## Deployment
```bash
# Build and push to registry
make release VERSION=v1.0.0

# Sign images
make sign-images

# Verify signatures
cosign verify registry.ai-governance.io/base-python:v1.0.0
```

## Available Images

### Base Python Runtime
```dockerfile
FROM registry.ai-governance.io/base-python:1.0.0
# Includes: Python 3.11, pip, common ML libraries
# Security: Non-root user, minimal attack surface
```

### Base Node Runtime
```dockerfile
FROM registry.ai-governance.io/base-node:1.0.0
# Includes: Node.js 20 LTS, npm, security tools
# Security: Non-root user, vulnerability-free
```

### ML Serving Runtime
```dockerfile
FROM registry.ai-governance.io/ml-serving:1.0.0
# Includes: TensorFlow Serving, TorchServe, ONNX Runtime
# Optimized for: GPU/CPU inference, low latency
```

## Image Features
- **Minimal Size**: Alpine-based where possible
- **Security Hardened**: CIS Docker Benchmark compliant
- **SBOM Included**: Embedded Software Bill of Materials
- **Signed**: Cosign signature verification
- **Scanned**: Regular vulnerability scanning
- **Non-Root**: All images run as non-root user

## Build Process
```bash
# Typical build workflow
./build.sh \
  --image base-python \
  --version 1.0.0 \
  --scan \
  --sign \
  --push
```

## Security Scanning
```bash
# Scan image for vulnerabilities
grype registry.ai-governance.io/base-python:1.0.0

# Generate SBOM
syft registry.ai-governance.io/base-python:1.0.0 -o spdx-json

# Verify no critical vulnerabilities
make verify-security
```

## Governance Integration
This module integrates with the AI governance framework:
- SBOM generation via `07-security/sbom-tools`
- Image attestation via `07-security/attestation`
- Used by `04-platform/operators` for deployments
- Scanned by `07-security/policy-enforcement`
