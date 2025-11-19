# Contributing to AI Architect Platform Documentation

Welcome to the AI Architect Platform documentation contributor guide! This section provides resources and guidelines for contributing to the project's documentation.

## Quick Links

- [Getting Started](../../CONTRIBUTING.md#getting-started)
- [Writing for AI Architect Platform Docs](./writing-for-docs.md)
- [Best Practices for Documentation](./best-practices-for-docs.md)
- [Documentation Style Guide](./style-guide.md)

## What You'll Find Here

### For New Contributors

If you're new to contributing to AI Architect Platform documentation:

1. Read the main [CONTRIBUTING.md](../../CONTRIBUTING.md) guide
2. Review [Writing for AI Architect Platform Docs](./writing-for-docs.md)
3. Check out [Best Practices for Documentation](./best-practices-for-docs.md)
4. Familiarize yourself with our [Style Guide](./style-guide.md)

### For Experienced Contributors

- **Quick Reference**: Use the [Style Guide](./style-guide.md) for formatting questions
- **Architecture**: Review the [L1-L5 tier structure](../../TIER_STRUCTURE_GUIDE.md)
- **Module Docs**: See [Module Catalog](../../MODULE_CATALOG.md) for module-specific documentation

## Documentation Structure

The AI Architect Platform documentation is organized into several key areas:

### Root-Level Documentation

Located in the repository root, these files provide high-level guidance:

- `README.md` - Project overview and quick start
- `CONTRIBUTING.md` - Main contribution guide
- `QUICKSTART.md` - Quick start guide
- `TIER_STRUCTURE_GUIDE.md` - L1-L5 architecture guide
- `MODULE_CATALOG.md` - Complete module listing
- `OPERATIONS_MANUAL.md` - Operational procedures
- `SECURITY.md` - Security policies

### Tier-Organized Documentation (01-13)

Documentation follows the monorepo structure:

```
01-core/              # Core services documentation
02-intelligence/      # AI layer documentation
03-ai-governance/     # AI governance documentation
04-platform/          # Platform layer documentation
05-applications/      # Application layer documentation
06-devops/            # DevOps documentation
07-security/          # Security documentation
08-observability/     # Observability documentation
09-integration/       # Integration documentation
10-shared/            # Shared libraries documentation
11-examples/          # Examples and tutorials
12-documentation/     # Documentation site and guides
13-testing/           # Testing documentation
```

### Module Documentation

Each module contains its own documentation:

```
<module-name>/
├── README.md               # Module overview
├── module.yaml            # Module metadata
├── docs/                  # Detailed documentation
│   ├── architecture.md    # Architecture overview
│   ├── api-reference.md   # API documentation
│   ├── configuration.md   # Configuration guide
│   └── troubleshooting.md # Common issues
└── L*-<tier>/            # Tier-specific docs
    └── README.md
```

## Types of Documentation Contributions

### 1. Bug Fixes

Fix errors, typos, or outdated information in existing documentation.

**Example**: Correcting an incorrect command or updating deprecated API references.

### 2. New Content

Add documentation for new features, modules, or concepts.

**Example**: Writing a guide for a newly implemented module or feature.

### 3. Improvements

Enhance existing documentation with better examples, clarifications, or restructuring.

**Example**: Adding code examples to an API reference or improving readability.

### 4. Translations

Add or improve bilingual (English/Chinese) documentation.

**Example**: Translating a guide or keeping translations in sync with English content.

### 5. Visual Content

Add diagrams, screenshots, or other visual aids to improve understanding.

**Example**: Creating architecture diagrams or adding UI screenshots.

## Documentation Workflow

### 1. Identify What to Document

- New features or modules
- API changes
- Configuration updates
- Common troubleshooting scenarios
- Best practices or patterns

### 2. Choose the Right Location

- **Root-level**: High-level guides and references
- **Tier directories**: Tier-specific documentation
- **Module directories**: Module-specific details
- **12-documentation**: Contributor guides and site docs

### 3. Follow the Style Guide

- Use clear, concise language
- Include code examples where applicable
- Follow Markdown formatting conventions
- Maintain consistent structure

### 4. Test Your Documentation

- Verify all links work
- Test code examples
- Ensure commands are accurate
- Check for spelling and grammar

### 5. Submit for Review

- Create a pull request
- Provide context in the PR description
- Request review from maintainers
- Address feedback

## Documentation Standards

### Markdown Conventions

- Use ATX-style headers (`#` syntax)
- Include a table of contents for long documents
- Use code blocks with language identifiers
- Link to related documentation

### Code Examples

Always include:
- Complete, working examples
- Comments explaining key parts
- Expected output or results
- Context about when to use the example

### Bilingual Documentation

For bilingual content:
- Start with English version
- Add Chinese translation in same file or separate file
- Keep translations synchronized
- Mark clearly which language each section is in

## Getting Help

If you need help contributing to documentation:

1. Check existing documentation in this guide
2. Look for similar examples in the repository
3. Ask questions in [GitHub Discussions](https://github.com/root-gov-dev/ops-core-root-system/discussions)
4. Tag documentation maintainers in your PR

## Recognition

Documentation contributors are valued members of the community! Your contributions help everyone understand and use the platform better.

Thank you for contributing to AI Architect Platform documentation! 📚
