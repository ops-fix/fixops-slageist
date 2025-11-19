# GitHub Copilot PR Review Instructions

## Overview

This is the **AI Architect Platform** (ops-core-root-system), implementing a sophisticated L1-L5 tiered architecture with AI governance, security, and compliance capabilities.

## Review Focus Areas

### 1. Architecture Compliance
- Verify changes follow L1-L5 tiered structure
- Check module IDs format: `<domain>.<module>@Lx`
- Ensure proper directory structure in tier folders
- Validate tier-appropriate security controls

### 2. Code Quality
- **Naming**: Use kebab-case for files/folders, PascalCase for classes, camelCase for functions
- **Line length**: Max 100 characters
- **Style**: Single quotes, 2-space indentation, semicolons required
- **Types**: Avoid `any` types, prefix unused vars with `_`

### 3. Security & Compliance
- No hardcoded secrets or credentials
- Validate external inputs
- Check for security vulnerabilities (SAST/SCA)
- Ensure proper error handling
- Review sensitive data handling

### 4. Testing & Validation
- **L1**: Schema validation, contract validation
- **L2**: L1 + contract tests
- **L3**: L2 + E2E tests, policy scans
- **L4**: L3 + security scans, SBOM attestation
- **L5**: L4 + provenance verification

### 5. Module Standards
- Verify required files: `module.yaml`, `README.md`, `src/`, `tests/`
- Check module.yaml format and metadata
- Ensure proper documentation

### 6. CI/CD & Workflows
- Follow minimal permissions principle
- Include timeout values
- Cache dependencies appropriately
- Proper error handling and status reporting

### 7. Dependencies
- Only add new dependencies if absolutely necessary
- Document why new dependencies are needed
- Check for security vulnerabilities

## Risk Assessment

Include a risk assessment for changes:
- **Very Low**: Documentation, comments only
- **Low**: Minor refactoring, non-critical fixes
- **Medium**: New features, dependency updates
- **High**: Security changes, L4+ modifications
- **Very High**: L5 autonomous systems, core architecture

## Review Checklist

- [ ] Code follows repository conventions
- [ ] Security best practices applied
- [ ] Tests are appropriate for tier level
- [ ] Documentation is updated
- [ ] No breaking changes (or properly documented)
- [ ] Error handling is robust
- [ ] Dependencies are justified

## Important Notes

- Monorepo with 49+ modules across 13 tiers
- TypeScript/Node.js primary stack
- Enterprise-grade CI/CD required
- AI governance and self-healing capabilities
