# Auto-Remediate - Automated Governance Remediation Engine

Automated remediation engine for governance violations with confidence-based auto-merge capabilities.

## Features

- **Event-Driven**: Process governance events from JSON files or streams
- **Confidence-Based**: Auto-merge only when confidence exceeds threshold
- **Level Authorization**: Support for Level A (manual), B (auto), C (destructive) actions
- **Dry-Run Mode**: Test remediation logic without making changes
- **PR Generation**: Create PRs for manual review when needed
- **Audit Trail**: Complete logging and result tracking

## Installation

```bash
# Build
go build -o auto-remediate main.go

# Install
go install
```

## Usage

### Basic Usage

```bash
# Process events from file (dry-run)
./auto-remediate -events events.json -dry-run

# Process with auto-merge (production)
./auto-remediate -events events.json -threshold 0.90 -levels A,B

# Allow Level C (destructive) actions
./auto-remediate -events events.json -levels A,B,C
```

### Options

- `-events <file>`: JSON file containing events to process (required)
- `-dry-run`: Run in dry-run mode (no actual changes)
- `-threshold <float>`: Auto-merge confidence threshold (default: 0.85)
- `-levels <string>`: Allowed remediation levels, comma-separated (default: A,B)
- `-repo <string>`: GitHub repository (default: org/repo)

### Event Format

```json
[
  {
    "id": "evt-001",
    "type": "naming-violation",
    "severity": "medium",
    "resource": "ConfigMap/my-config",
    "violation": "uppercase_in_name",
    "timestamp": "2025-11-06T18:00:00Z",
    "metadata": {},
    "remediation": {
      "type": "fix-naming",
      "action": "rename_resource",
      "level": "B",
      "confidence": 0.95,
      "description": "Rename to follow kebab-case",
      "parameters": {
        "new_name": "my-config"
      }
    }
  }
]
```

## Remediation Types

- **fix-naming**: Fix naming convention violations
- **update-dependency**: Update dependencies to fix vulnerabilities
- **fix-security**: Apply security patches
- **update-config**: Update configuration values

## Remediation Levels

- **Level A**: Generate PR for manual review (always requires approval)
- **Level B**: Auto-merge if confidence >= threshold and validation passes
- **Level C**: Auto-merge and allow destructive actions (requires explicit approval)

## Examples

### Process Events in Dry-Run

```bash
cat > events.json <<EOF
[
  {
    "id": "test-001",
    "type": "naming-violation",
    "severity": "medium",
    "resource": "ConfigMap/TEST_CM",
    "violation": "uppercase",
    "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
    "remediation": {
      "type": "fix-naming",
      "action": "rename",
      "level": "B",
      "confidence": 0.95,
      "description": "Convert to kebab-case"
    }
  }
]
EOF

./auto-remediate -events events.json -dry-run
```

### Production Run with Auto-Merge

```bash
export GITHUB_TOKEN=ghp_xxx

./auto-remediate \
  -events production-events.json \
  -threshold 0.90 \
  -levels A,B \
  -repo myorg/myrepo
```

## Environment Variables

- `GITHUB_TOKEN`: GitHub personal access token for PR creation

## Output

The engine outputs:

- Real-time progress logs
- Summary of remediation results
- PR numbers and URLs (if created)
- Success/failure statistics

## Development

```bash
# Run tests
go test -v

# Build
go build -o auto-remediate main.go

# Run with example events
go run main.go -events examples/events.json -dry-run
```

## Security

- All PRs include full context and traceability
- Confidence thresholds prevent erroneous auto-merges
- Level C actions require explicit approval
- Complete audit trail maintained

## License

Apache-2.0
