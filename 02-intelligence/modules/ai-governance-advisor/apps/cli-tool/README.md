# AI Governance Advisor CLI

Command-line interface for AI Governance Advisor.

## Installation

**Binary (recommended)**:

```bash
# Linux/macOS
curl -L https://github.com/root-gov-dev/ops-core-root-system/releases/latest/download/advisor-cli-$(uname -s)-$(uname -m) -o advisor-cli
chmod +x advisor-cli
sudo mv advisor-cli /usr/local/bin/
```

**Homebrew**:

```bash
brew install advisor-cli
```

**Go Install**:

```bash
go install github.com/root-gov-dev/advisor-cli@latest
```

## Usage

**Configure API endpoint**:

```bash
advisor-cli config set API_URL http://localhost:8080
```

**Get recommendation**:

```bash
advisor-cli recommend \
  --event-type pull_request \
  --repo myorg/myrepo \
  --pr 123
```

**Assess risk**:

```bash
advisor-cli assess --changes changes.json
```

**Generate remediation plan**:

```bash
advisor-cli remediate --issue issue.json
```

**List recent decisions**:

```bash
advisor-cli list --limit 50
```

## Application Container Framework

This CLI demonstrates the **Application Container Framework**:

✅ **SPEC-003 Compliance**: Complete app.yaml specification
✅ **Parent Integration**: Consumes capabilities from parent module
✅ **Independent Distribution**: Can be installed standalone
✅ **Configuration Management**: Supports config file and env vars

## Status

**Status**: Skeleton created, implementation planned

Full implementation would include:

- Complete CLI commands
- API client library
- Interactive mode
- Output formatting (JSON, YAML, table)
- Shell completion

## License

MIT License
