# GitHub Clone Tool Module

A tiered GitHub repository cloning tool following the AI Architect Platform's L1-L5 architecture.

## Overview

The GitHub Clone Tool provides a simple CLI interface for cloning GitHub repositories with validation, authentication, and error handling. It's designed to work seamlessly within the platform's ecosystem.

## Module Structure

This module follows the standard tier structure:

```
gh-clone-tool/
├── module.yaml              # Parent module definition
├── gh-clone-tool-L1/        # L1: Standalone implementation
├── gh-clone-tool-L2/        # L2: Kubernetes-native (planned)
├── gh-clone-tool-L3/        # L3: Enterprise governance (planned)
├── gh-clone-tool-L4/        # L4: Multi-cloud orchestration (planned)
└── gh-clone-tool-L5/        # L5: Autonomous self-healing (planned)
```

## Tiers

### L1: Standalone (Current)

- **Status**: Implemented
- **Stability**: Stable
- **Risk Level**: Low
- **Module ID**: `common-tools.gh-clone-tool@L1`

**Features:**

- Basic repository cloning
- GitHub API validation
- Token authentication
- Branch selection
- Custom target directory

**See**: [L1 README](./gh-clone-tool-L1/README.md)

### L2-L5 (Planned)

Higher tiers will add:

- Containerized deployment
- Enterprise policy integration
- Multi-cloud support
- AI-driven optimization

## Quick Start

```bash
# Navigate to L1 implementation
cd gh-clone-tool-L1

# Install dependencies
npm install

# Build the tool
npm run build

# Link for local use
npm link

# Use the tool
gh-clone github/copilot-cli
```

## Use Cases

1. **Development Workflow**: Clone repositories for local development
2. **CI/CD Integration**: Automate repository cloning in pipelines
3. **Monorepo Management**: Clone multiple repositories efficiently
4. **Security Audits**: Clone repositories for security scanning

## Module Metadata

- **Module ID Base**: `common-tools.gh-clone-tool`
- **Domain**: Common Tools
- **Owner**: devops-team@ops-core.io
- **Tags**: github, cli, common-tools

## Dependencies

External:

- `@octokit/rest`: GitHub API client
- `commander`: CLI framework
- `simple-git`: Git operations

Platform:

- None (L1 is standalone)

## Integration

The tool can be integrated with:

- CI/CD pipelines (06-devops)
- GitOps workflows (06-devops/gitops-flux)
- Development automation scripts

## Development

### Testing

```bash
npm run test
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## License

Apache-2.0

## Contributing

Follow the platform's contribution guidelines and tier architecture standards.
