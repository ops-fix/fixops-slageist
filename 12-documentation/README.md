# 12-documentation - Documentation Layer

## Overview

Comprehensive documentation for the AI-driven governance platform including technical documentation, architecture decisions, release notes, and governance visualizations.

## Components

### Contributing Guide

Resources for documentation contributors.

**Location**: `contributing/`

**Contents**:

- [Overview](./contributing/index.md) - Introduction to contributing
- [Writing for Docs](./contributing/writing-for-docs.md) - Comprehensive writing guide
- [Best Practices](./contributing/best-practices-for-docs.md) - Documentation best practices
- [Style Guide](./contributing/style-guide.md) - Formatting and style conventions

See also: [CONTRIBUTING.md](../CONTRIBUTING.md) in the repository root.

### Docs Site

Main documentation website built with MkDocs Material.

**Location**: `docs-site/`

**Sections**:

- Getting Started
- Architecture
- User Guides
- API Reference
- Operations
- Security

### Design Decisions

Architecture Decision Records (ADRs) documenting key technical decisions.

**Location**: `design-decisions/`

**Format**: Markdown using ADR template

- **Status**: Proposed, Accepted, Deprecated, Superseded
- **Context**: Background and problem statement
- **Decision**: What was decided
- **Consequences**: Impact and trade-offs

### Changelogs

Version history and release notes.

**Location**: `changelogs/`

**Format**: Keep a Changelog

- Added
- Changed
- Deprecated
- Removed
- Fixed
- Security

### Governance Maps

Visual diagrams of governance architecture and flows.

**Location**: `governance-maps/`

**Diagram Types**:

- Architecture diagrams
- Workflow diagrams
- Data flow diagrams
- Sequence diagrams

## Prerequisites

- Python 3.8+
- pip or pipenv
- Node.js 18+ (for diagram generation)

## Installation

```bash
# Install Python dependencies
pip install -r requirements.txt

# Or using pipenv
pipenv install

# Install Node.js tools (for diagrams)
npm install -g @mermaid-js/mermaid-cli
```

## Development

### Running Docs Site Locally

```bash
# Start development server
mkdocs serve

# Open in browser
open http://localhost:8000

# Watch for changes (auto-reload enabled by default)
```

### Building Documentation

```bash
# Build static site
mkdocs build

# Output location: site/

# Build and deploy to GitHub Pages
mkdocs gh-deploy
```

### Writing Documentation

```markdown
# Page Title

## Section

Content here with [links](../other-page.md) and code:

\`\`\`python
def example():
return "Hello World"
\`\`\`

!!! note
This is an admonition
```

### Creating ADRs

```bash
# Create new ADR
./scripts/new-adr.sh "Use PostgreSQL for persistence"

# This creates: design-decisions/0001-use-postgresql-for-persistence.md
```

ADR Template:

```markdown
# 1. Use PostgreSQL for Persistence

Date: 2025-11-06

## Status

Accepted

## Context

We need a reliable persistence layer for governance data...

## Decision

We will use PostgreSQL as our primary database...

## Consequences

### Positive

- ACID compliance
- Rich query capabilities
- Mature ecosystem

### Negative

- Additional operational complexity
- Scaling requires planning
```

### Adding Diagrams

#### Mermaid Diagrams

```markdown
\`\`\`mermaid
graph TD
A[Policy Event] --> B{Evaluator}
B -->|Pass| C[Apply]
B -->|Fail| D[Reject]
\`\`\`
```

#### PlantUML Diagrams

```markdown
\`\`\`plantuml
@startuml
actor User
User -> System: Request
System -> Database: Query
Database --> System: Data
System --> User: Response
@enduml
\`\`\`
```

## Configuration

### MkDocs Configuration

```yaml
# mkdocs.yml
site_name: AI Governance Platform
theme:
  name: material
  features:
    - navigation.tabs
    - navigation.sections
    - toc.integrate
  palette:
    - scheme: default
      primary: indigo
      accent: indigo

plugins:
  - search
  - mermaid2
  - git-revision-date-localized

nav:
  - Home: index.md
  - Getting Started: getting-started.md
  - Architecture:
      - Overview: architecture/overview.md
      - Components: architecture/components.md
  - API Reference: api/
```

## Documentation Structure

```
12-documentation/
├── docs-site/
│   ├── docs/
│   │   ├── index.md
│   │   ├── getting-started.md
│   │   ├── architecture/
│   │   ├── guides/
│   │   ├── api/
│   │   └── operations/
│   ├── mkdocs.yml
│   └── requirements.txt
├── design-decisions/
│   ├── 0001-use-postgresql.md
│   ├── 0002-adopt-event-sourcing.md
│   └── template.md
├── changelogs/
│   ├── CHANGELOG.md
│   ├── v1.0.0.md
│   └── v2.0.0.md
└── governance-maps/
    ├── architecture.mmd
    ├── workflows.puml
    └── data-flows.dot
```

## Writing Guidelines

### Style Guide

- Use present tense ("Add feature" not "Added feature")
- Use imperative mood ("Move cursor to..." not "Moves cursor to...")
- Be concise and clear
- Use code blocks for examples
- Link to related documentation

### Code Examples

Always include:

- Complete, runnable examples
- Expected output
- Prerequisites
- Error handling

```python
# Good example
import os

def get_config():
    """Retrieve configuration from environment.

    Returns:
        dict: Configuration dictionary

    Raises:
        ValueError: If required env vars are missing
    """
    api_key = os.getenv('API_KEY')
    if not api_key:
        raise ValueError('API_KEY environment variable required')

    return {'api_key': api_key}
```

### API Documentation

Use OpenAPI/Swagger for API docs:

```yaml
openapi: 3.0.0
info:
  title: Governance API
  version: 1.0.0

paths:
  /policies:
    get:
      summary: List policies
      responses:
        '200':
          description: Success
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/Policy'
```

## Building & Deployment

### Local Build

```bash
# Build documentation
mkdocs build

# Serve built site
cd site && python -m http.server 8000
```

### Docker Build

```bash
# Build Docker image
docker build -t docs-site:latest .

# Run container
docker run -p 8000:8000 docs-site:latest
```

### GitHub Pages Deployment

```bash
# Deploy to gh-pages branch
mkdocs gh-deploy --force

# Custom domain
echo "docs.example.com" > docs-site/docs/CNAME
mkdocs gh-deploy
```

### CI/CD Deployment

Automated via `.github/workflows/documentation-ci.yml`

## Quality Checks

### Link Validation

```bash
# Check all links
mkdocs build --strict

# Check external links
npm run check-links

# Fix broken links
npm run fix-links
```

### Spell Check

```bash
# Run spell checker
npm run spell-check

# Add words to dictionary
echo "mycustomword" >> .spelling
```

### Accessibility Check

```bash
# Check WCAG compliance
npm run a11y-check
```

## Versioning

### Version Documentation

```bash
# Create version
mike deploy 2.0.0 latest --update-aliases

# List versions
mike list

# Set default version
mike set-default latest

# Delete version
mike delete 1.0.0
```

### Changelog Management

```bash
# Add new entry
./scripts/add-changelog-entry.sh \
  --version 2.0.0 \
  --type added \
  --message "New AI governance features"

# Generate release notes
./scripts/generate-release-notes.sh --version 2.0.0
```

## Search Configuration

### Enable Search

```yaml
# mkdocs.yml
plugins:
  - search:
      separator: '[\s\-\.]+'
      lang:
        - en
      prebuild_index: true
```

### Custom Search

```javascript
// Override search configuration
window.addEventListener('DOMContentLoaded', function () {
  const search = document.querySelector('.md-search');
  // Customize search behavior
});
```

## Troubleshooting

### Build Failures

```bash
# Clear cache
rm -rf site/

# Verbose build
mkdocs build --verbose

# Check configuration
mkdocs build --strict
```

### Missing Dependencies

```bash
# Reinstall dependencies
pip install --force-reinstall -r requirements.txt

# Check installed packages
pip list
```

### Broken Links

```bash
# Find broken links
mkdocs build 2>&1 | grep "WARNING"

# Test specific page
mkdocs serve --dev-addr localhost:8001
curl http://localhost:8001/path/to/page/
```

## Related Documentation

- [MkDocs Documentation](https://www.mkdocs.org)
- [Material Theme](https://squidfunk.github.io/mkdocs-material/)
- [Mermaid Diagrams](https://mermaid-js.github.io)
- [ADR Guidelines](https://adr.github.io)

## Support

- **Team**: documentation-team
- **Email**: docs@ai-architect-platform.com
- **Slack**: #documentation
