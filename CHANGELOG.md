# Changelog

All notable changes to the AI Architect Platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.1] - 2025-11-17

### Changed

- Improved path detection heuristics to avoid various unnecessary permission requests:
  - Running standard bash/PowerShell commands that are known to be read-only
  - Commands like `npm test -- --something` in PowerShell
  - Shell redirections like `> some_file.txt` in paths with granted write permissions, `> /dev/null`, and `2>&1`
  - Arguments to `gh api` like `gh api /repos/user/repo/ec`
- Enhanced AI governance policy evaluation performance and accuracy
- Optimized FixOps SLAgeist consciousness state tracking
- Improved prompting to reduce the number of intermediate markdown files left in the workspace

### Fixed

- Fixed permission detection issues in multi-cloud environments
- Fixed FixOps SLAgeist consciousness state tracking issues
- Improved containerized deployment stability
- Resolved CI pipeline status check handling for skipped jobs

### Documentation

- Updated module catalog with latest L1-L5 tier implementations
- Enhanced architecture documentation for multi-tier deployments
- Added bilingual support documentation

## [2.0.0] - 2025-01-15

### Added

- Complete L1-L5 tier architecture implementation across all 13 functional domains
- AI governance framework with policy evaluation and auto-remediation
- FixOps SLAgeist monitoring and consciousness tracking system
- Multi-cloud orchestration capabilities (L4 tier)
- Autonomous self-healing capabilities (L5 tier)
- Comprehensive security scanning and SBOM generation
- Enterprise-grade CI/CD pipelines with GitHub Actions
- Observability stack with Prometheus and Grafana integration
- Contract-based testing framework
- Chaos engineering test suite

### Changed

- Migrated from monolithic to modular tier-based architecture
- Reorganized repository into 13 functional domains (01-13)
- Standardized module structure across all tiers
- Enhanced Docker Compose configuration for multi-service deployment

### Infrastructure

- Kubernetes-native deployments (L2 tier)
- GitOps configuration management (99-gitops)
- Development environment with DevContainer support
- Staging and production environment configurations

### Security

- Implemented supply chain security with SLSA attestation
- Added CodeQL security scanning
- Integrated Semgrep SAST scanning
- Container security scanning with Trivy
- Secret scanning and detection

## [1.0.0] - Initial Release

### Added

- Initial platform architecture
- Core identity and authentication services
- Basic frontend and backend applications
- PostgreSQL and Redis infrastructure
- Initial documentation and quickstart guides
