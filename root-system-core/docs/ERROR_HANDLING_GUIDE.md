# Error Handling Guide

## Overview

This document describes the comprehensive error handling improvements made to the ArchitectSparkPrototypeDev repository. All scripts now include proper error handling for common failure scenarios.

## Error Handling Patterns

### Python Scripts

All Python scripts follow these error handling patterns:

1. **File Not Found Errors**
   - Check if files exist before attempting to read them
   - Provide clear error messages with file paths
   - Suggest remediation steps

2. **Permission Errors**
   - Check file permissions before operations
   - Report permission issues clearly

3. **JSON/YAML Parsing Errors**
   - Catch parsing exceptions
   - Report line numbers and specific errors
   - Validate data structure after parsing

4. **Directory Operations**
   - Create directories with `exist_ok=True`
   - Handle permission errors when creating directories
   - Validate paths before operations

### JavaScript/Node.js Scripts

JavaScript scripts follow similar patterns:

1. **File Operations**
   - Use `fs.existsSync()` before reading
   - Handle `fs.accessSync()` for permission checks
   - Catch and report JSON parsing errors

2. **Directory Creation**
   - Use `{ recursive: true }` for mkdir
   - Wrap operations in try-catch blocks
   - Provide helpful error messages

3. **Process Execution**
   - Catch execution errors
   - Report stderr output
   - Use appropriate exit codes

## Updated Scripts

### 1. detect_drift.py

**Improvements:**

- File existence validation before reading
- Permission checks
- JSON parsing error handling
- Missing key validation in hashlock files
- Clear error messages with context

**Usage:**

```bash
python3 scripts/detect_drift.py base.json current.json
```

**Error Examples:**

```
ERROR: File not found: nonexistent.json
Please ensure the file exists at the specified path.

ERROR: Invalid JSON in file: broken.json
JSON Error: Expecting ',' delimiter: line 5 column 10 (char 42)

ERROR: Base file missing 'files' key: base.json
```

### 2. openapi_patch.py

**Improvements:**

- Input file validation
- Output directory creation
- YAML/JSON parsing fallback
- Document structure validation
- Comprehensive error reporting

**Usage:**

```bash
python3 scripts/openapi_patch.py --in api.yaml --out api.patched.yaml --version "1.0.0"
```

**Error Examples:**

```
ERROR: Input file not found: api.yaml
Please ensure the file exists at the specified path.

ERROR: Failed to parse input file as YAML or JSON: api.yaml
YAML Error: mapping values are not allowed here
JSON Error: Expecting value: line 1 column 1 (char 0)
```

### 3. normalize_and_hash.py

**Improvements:**

- Directory existence and permission validation
- File processing error handling
- Empty file warnings
- Output directory creation
- Graceful error recovery

**Usage:**

```bash
python3 scripts/normalize_and_hash.py /path/to/directory
```

**Error Examples:**

```
ERROR: Root directory does not exist: /nonexistent
ERROR: Path is not a directory: /etc/passwd
WARNING: Permission denied for file: /root/secret.txt
```

### 4. validate_vectors.py

**Improvements:**

- YAML loading with error handling
- Module directory scanning with error recovery
- Schema file validation
- Test vector processing with graceful failure
- Config validation with detailed error reporting
- Summary writing with error handling

**Usage:**

```bash
python3 scripts/validate_vectors.py --modules-root governance/modules --out artifacts/yaml-validation
```

**Error Examples:**

```
ERROR: YAML file not found: test-vectors/missing.yaml
ERROR: Invalid YAML in file: test-vectors/broken.yaml
WARNING: Empty YAML file: test-vectors/empty.yaml
ERROR: Invalid JSON in schema file: modules/test/schema.json
```

### 5. install_tools.py

**Improvements:**

- Input file validation with detailed errors
- Network retry with exponential backoff
- HTTP status code checking
- Directory creation for downloads
- Tool catalog validation
- Comprehensive installation reporting

**Usage:**

```bash
python3 scripts/install_tools.py --tools opa,conftest --inputs tools/required-inputs.yaml
```

**Error Examples:**

```
FATAL: Required inputs file not found: tools/required-inputs.yaml
FATAL: requested tools missing from tools/required-inputs.yaml: ['nonexistent']
Available tools: ['opa', 'conftest', 'syft']
retry 1/3 for https://example.com/tool.tar.gz: HTTP Error 503
✗ ERROR installing tool: checksum verification failed
```

### 6. dependency_bump.js

**Improvements:**

- Package.json existence checks
- Permission validation
- JSON parsing error handling
- Write operation error handling
- Error collection and reporting

**Usage:**

```bash
node scripts/dependency_bump.js
```

**Error Examples:**

```
ERROR: Permission denied reading package.json
ERROR: Failed to parse package.json: Unexpected token } in JSON
ERROR: Failed to write package.json: EACCES: permission denied
```

### 7. automation-cli.js

**Improvements:**

- Directory creation with error handling
- File operation error recovery
- Configuration file validation
- Command execution error handling
- Graceful degradation

**Usage:**

```bash
node tools/automation-cli.js init
node tools/automation-cli.js process create myprocess
node tools/automation-cli.js process list
```

**Error Examples:**

```
✗ 创建目录失败 /restricted/path: Error: EACCES: permission denied
✗ 配置文件格式错误: automation-config.json
JSON解析错误: Unexpected token } in JSON at position 123
```

## Runtime Logs Handling

### ensure-runtime-logs.sh

Shell script that ensures runtime log directories and placeholder files exist.

**Usage:**

```bash
./scripts/ensure-runtime-logs.sh
```

**Features:**

- Creates `/home/runner/work/_temp/runtime-logs` directory
- Creates placeholder files: `blocked.jsonl`, `blocked.md`, `errors.log`, `warnings.log`
- Validates directory permissions
- Color-coded output

### ensure-runtime-logs.js

Node.js version for cross-platform compatibility.

**Usage:**

```bash
node scripts/ensure-runtime-logs.js
```

**Features:**

- Same functionality as shell version
- Works on Windows, macOS, and Linux
- Environment variable support: `RUNTIME_LOGS_DIR`
- Detailed file listing with sizes

## Best Practices

### 1. Always Check File Existence

```python
if not os.path.exists(filepath):
    print(f"ERROR: File not found: {filepath}", file=sys.stderr)
    sys.exit(1)
```

### 2. Validate Permissions

```python
if not os.access(filepath, os.R_OK):
    print(f"ERROR: Permission denied: {filepath}", file=sys.stderr)
    sys.exit(1)
```

### 3. Handle Parsing Errors

```python
try:
    data = json.loads(content)
except json.JSONDecodeError as e:
    print(f"ERROR: Invalid JSON: {e}", file=sys.stderr)
    sys.exit(1)
```

### 4. Create Directories Safely

```python
try:
    os.makedirs(directory, exist_ok=True)
except Exception as e:
    print(f"ERROR: Failed to create directory: {e}", file=sys.stderr)
    sys.exit(1)
```

### 5. Provide Context in Error Messages

- Include the file path or operation being performed
- Suggest remediation steps
- Use appropriate exit codes
- Log to stderr for errors

### 6. Use Try-Except for Cleanup

```python
try:
    # main operations
finally:
    # cleanup code that always runs
    shutil.rmtree(tmpdir, ignore_errors=True)
```

## Exit Codes

Standard exit codes used across all scripts:

- `0` - Success
- `1` - General error or failure
- `2` - Fatal error (configuration, missing dependencies)
- `130` - Interrupted by user (Ctrl+C)

## Testing Error Handling

### Test Missing Files

```bash
# Python
python3 scripts/detect_drift.py nonexistent1.json nonexistent2.json

# JavaScript
node scripts/dependency_bump.js  # in directory without package.json
```

### Test Invalid JSON/YAML

```bash
echo '{"invalid": json}' > broken.json
python3 scripts/detect_drift.py broken.json broken.json
```

### Test Permission Errors

```bash
touch readonly.json
chmod 000 readonly.json
python3 scripts/detect_drift.py readonly.json readonly.json
```

### Test Runtime Logs

```bash
# Ensure logs directory exists
node scripts/ensure-runtime-logs.js

# Verify files were created
ls -la /home/runner/work/_temp/runtime-logs/
```

## Workflow Integration

To use the runtime-logs handler in GitHub Actions workflows:

```yaml
- name: Ensure runtime logs directory
  run: node scripts/ensure-runtime-logs.js

- name: Upload runtime artifacts
  uses: actions/upload-artifact@v4
  with:
    name: runtime-logs
    path: /home/runner/work/_temp/runtime-logs/
    if-no-files-found: warn # Don't fail if files are empty
```

## Troubleshooting

### Common Issues

1. **"File not found" errors**
   - Verify the file path is correct
   - Check if the file exists in the expected location
   - Ensure you're running from the correct directory

2. **"Permission denied" errors**
   - Check file/directory permissions
   - Verify the user has appropriate access
   - On Unix systems, use `chmod` to adjust permissions

3. **"Invalid JSON/YAML" errors**
   - Validate file syntax using a linter
   - Check for trailing commas, quotes, brackets
   - Ensure file encoding is UTF-8

4. **"Directory creation failed" errors**
   - Verify parent directory exists and is writable
   - Check disk space
   - Verify path is not too long (on Windows)

## Future Improvements

Potential enhancements for error handling:

1. **Structured Logging**
   - Add JSON-formatted error logs
   - Include timestamps and severity levels
   - Integrate with monitoring systems

2. **Error Recovery**
   - Implement automatic retry mechanisms
   - Add fallback strategies for common failures
   - Provide recovery suggestions

3. **Validation Layers**
   - Pre-flight checks before operations
   - Schema validation for all inputs
   - Dependency verification

4. **Monitoring Integration**
   - Send errors to centralized logging
   - Create alerts for critical failures
   - Track error patterns over time

## References

- [Python Error Handling Best Practices](https://docs.python.org/3/tutorial/errors.html)
- [Node.js Error Handling](https://nodejs.org/api/errors.html)
- [Exit Status Codes](https://tldp.org/LDP/abs/html/exitcodes.html)
- [GitHub Actions Artifacts](https://docs.github.com/en/actions/using-workflows/storing-workflow-data-as-artifacts)
