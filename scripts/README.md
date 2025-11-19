# Scripts Directory

Utility scripts for maintaining, deploying, and validating the ops-core-root-system.

## Directory Structure

```
scripts/
├── validation/       # Validation and verification scripts
├── deployment/       # Deployment and setup scripts
├── maintenance/      # System maintenance scripts
├── naming/          # Naming convention utilities
├── remediation/     # Auto-remediation scripts
└── README.md        # This file
```

## Validation Scripts

Scripts for validating the system structure and policies.

| Script | Description |
|--------|-------------|
| `check-01-core-policies.sh` | Validate 01-core policies |
| `check-fixops-structure.sh` | Verify FixOps structure |
| `verify-all-modules.sh` | Verify all module structures |
| `verify-structure.sh` | General structure verification |
| `compare-01-vs-02-13.sh` | Compare module structures |
| `test-code-scanner.sh` | Run code security scanner |

### Usage Example

```bash
# Verify all modules
./scripts/validation/verify-all-modules.sh

# Check 01-core policies
./scripts/validation/check-01-core-policies.sh
```

## Deployment Scripts

Scripts for deploying and setting up the system.

| Script | Description |
|--------|-------------|
| `create-tier-structure.sh` | Create L1-L5 tier structure |
| `create-workflow-pr.sh` | Create workflow PRs |
| `migrate-to-core-structure.sh` | Migrate to core structure |

### Usage Example

```bash
# Create tier structure for a module
./scripts/deployment/create-tier-structure.sh module-name

# Migrate existing code to core structure
./scripts/deployment/migrate-to-core-structure.sh
```

## Maintenance Scripts

Scripts for system maintenance and operations.

| Script | Description |
|--------|-------------|
| `start-system.sh` | Start the entire system |
| `restart-backend.sh` | Restart backend services |
| `start-life-system.sh` | Start life system components |
| `start-automation.sh` | Start automation services |
| `watch-consciousness.sh` | Monitor system consciousness |
| `fix-everything-comprehensive.sh` | Comprehensive system fix |

### Usage Example

```bash
# Start the system
./scripts/maintenance/start-system.sh

# Watch system consciousness
./scripts/maintenance/watch-consciousness.sh

# Restart backend
./scripts/maintenance/restart-backend.sh
```

## Script Conventions

### File Naming
- Use kebab-case: `my-script.sh`
- Use descriptive names
- Include action in name (check-, verify-, start-, etc.)

### Script Structure
```bash
#!/bin/bash
# Script description
# Usage: ./script-name.sh [args]

set -e  # Exit on error
set -u  # Exit on undefined variable

# Functions
function main() {
    # Main logic
}

# Run main
main "$@"
```

### Error Handling
- Always check exit codes
- Provide meaningful error messages
- Clean up resources on failure

### Documentation
- Include usage comment at top
- Document required environment variables
- Provide examples

## Environment Variables

Common environment variables used by scripts:

```bash
# Paths
REPO_ROOT="/path/to/ops-core-root-system"
SCRIPTS_DIR="${REPO_ROOT}/scripts"

# Configuration
DEBUG=false
VERBOSE=false
DRY_RUN=false

# Docker
COMPOSE_FILE="docker-compose.yml"
```

## Best Practices

1. **Idempotent**: Scripts should be safe to run multiple times
2. **Verbose Mode**: Support `-v` or `--verbose` flag
3. **Dry Run**: Support `-n` or `--dry-run` flag for testing
4. **Error Handling**: Always handle errors gracefully
5. **Logging**: Log important operations
6. **Documentation**: Document usage and examples
7. **Testing**: Test scripts in isolated environments first

## Adding New Scripts

When adding a new script:

1. Choose appropriate subdirectory
2. Follow naming conventions
3. Include shebang (`#!/bin/bash`)
4. Add usage documentation
5. Make executable (`chmod +x`)
6. Test thoroughly
7. Update this README

## Security

- **Never commit secrets**: Use environment variables
- **Validate inputs**: Check all user inputs
- **Use quotes**: Quote variables to prevent injection
- **Set permissions**: Make scripts executable only by owner
- **Review before run**: Always review scripts before execution

## Troubleshooting

### Permission Denied

```bash
chmod +x scripts/path/to/script.sh
```

### Script Not Found

Ensure you're running from repository root:
```bash
cd /path/to/ops-core-root-system
./scripts/validation/verify-structure.sh
```

### Environment Variables

Check required environment variables are set:
```bash
echo $REPO_ROOT
echo $COMPOSE_FILE
```

## Support

For issues with scripts:
1. Check script documentation
2. Review error messages
3. Run with `bash -x` for debugging
4. Open an issue on GitHub

## Contributing

When contributing scripts:
1. Follow existing conventions
2. Add proper documentation
3. Include error handling
4. Test in multiple environments
5. Update this README
