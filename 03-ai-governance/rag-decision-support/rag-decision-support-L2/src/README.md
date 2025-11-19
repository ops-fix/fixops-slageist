# Source Code - 03-ai-governance.rag-decision-support@L2

## Structure

This directory contains the source code and executable logic for rag-decision-support.

## Standards

### Code Formatting

- **Python**: black, isort
- **Go**: gofmt, goimports
- **TypeScript**: eslint, prettier
- **Rust**: rustfmt

### Linting

Run language-specific linters before commit:

```bash
# Python
black src/ && isort src/
pylint src/

# TypeScript
npm run lint
npm run type-check

# Go
go fmt ./...
golangci-lint run
```

### File Organization

- Keep contracts OUT of src/ (use contracts/ directory)
- Keep K8s manifests OUT of src/ (use manifests/ directory)
- Maintain clear separation of concerns
- Use consistent naming conventions

## Building

```bash
# TypeScript
npm run build

# Python
python -m build

# Go
go build -o bin/rag-decision-support
```

## Security

- No hardcoded secrets
- Use environment variables for configuration
- Validate all inputs
- Follow OWASP security guidelines
