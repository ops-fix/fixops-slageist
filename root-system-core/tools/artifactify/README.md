# Artifactify - Document to Artifact Converter

Convert DOCX/PDF documents to YAML/JSON/Markdown/Python artifacts for governance automation.

## Features

- **Multi-format Input**: DOCX, PDF, TXT, Markdown
- **Multi-format Output**: YAML, JSON, Markdown, Python
- **Validation**: Built-in output validation
- **Checksums**: SHA256 checksum generation
- **Metadata**: Optional metadata file generation
- **GitHub Action**: Use as a GitHub Action in workflows

## Installation

### As CLI Tool

```bash
npm install -g .
```

### As GitHub Action

```yaml
- uses: ./tools/artifactify
  with:
    source_file: document.docx
    output_format: yaml
    output_path: config.yaml
    validation: true
```

## Usage

### CLI

```bash
# Convert DOCX to YAML
node cli.js -i document.docx -f yaml -o config.yaml

# Convert PDF to JSON
node cli.js -i policy.pdf -f json -o policy.json

# Convert with validation
node cli.js -i doc.txt -f python -o script.py -v

# Generate metadata file
node cli.js -i doc.md -f yaml -o output.yaml -m
```

### Options

- `-i, --input <file>`: Input file path (required)
- `-f, --format <format>`: Output format: yaml, json, markdown, python (default: yaml)
- `-o, --output <file>`: Output file path (optional, auto-generated if not provided)
- `-v, --validate`: Validate output
- `-m, --metadata`: Generate metadata file

### Examples

```bash
# Basic conversion
artifactify -i compliance.docx -f yaml

# With all options
artifactify -i policy.pdf -f json -o policy.json -v -m

# Convert to Python
artifactify -i requirements.txt -f python -o requirements.py -v
```

## Output Formats

### YAML

Structured YAML with metadata and sections.

### JSON

JSON format with metadata and sections array.

### Markdown

Formatted Markdown with headers and content.

### Python

Python module with data dictionaries and helper functions.

## Development

```bash
# Install dependencies
npm install

# Test
npm test

# Build for GitHub Action
npm run build
```

## License

Apache-2.0
