# AI Architect Platform Documentation Style Guide

This style guide provides specific formatting, terminology, and style conventions for AI Architect Platform documentation. Use this as a quick reference when writing or reviewing documentation.

## Table of Contents

- [Formatting Conventions](#formatting-conventions)
- [Terminology](#terminology)
- [File Naming](#file-naming)
- [Markdown Syntax](#markdown-syntax)
- [Code Formatting](#code-formatting)
- [UI Elements](#ui-elements)
- [Capitalization](#capitalization)
- [Punctuation](#punctuation)
- [Numbers and Dates](#numbers-and-dates)

## Formatting Conventions

### Text Emphasis

| Use Case | Format | Example |
|----------|--------|---------|
| UI elements | **Bold** | Click the **Save** button |
| File names | `Code` | Edit the `config.yaml` file |
| Commands | `Code` | Run `npm install` |
| Code variables | `Code` | Set the `timeout` value |
| New terms (first use) | *Italic* | A *module* is a self-contained component |
| Emphasis | **Bold** or *Italic* | This is **very important** |
| Keyboard keys | <kbd>Key</kbd> | Press <kbd>Enter</kbd> |

### Heading Capitalization

Use sentence case for headings:

**Good:**
- Configuration options
- Setting up the database
- How to deploy to Kubernetes

**Avoid:**
- Configuration Options
- Setting Up The Database
- How To Deploy To Kubernetes

### Lists

**Unordered lists** for items without sequence:
```markdown
- PostgreSQL
- Redis
- MongoDB
```

**Ordered lists** for sequential steps:
```markdown
1. Install dependencies
2. Configure environment
3. Start the server
```

**Definition lists** for term-definition pairs:
```markdown
**Term**
: Definition of the term

**Another term**
: Another definition
```

## Terminology

### Project-Specific Terms

| Term | Usage | Example |
|------|-------|---------|
| AI Architect Platform | Full project name (use on first mention) | The AI Architect Platform provides... |
| ops-core-root-system | Repository name | Clone the ops-core-root-system repository |
| L1-L5 tiers | Architecture levels (capitalize L) | Deploy to the L3-enterprise tier |
| module | Self-contained component | The identity module handles authentication |
| tier | Maturity/deployment level | Each tier has specific requirements |

### Tier Names

Always use consistent naming:

| Tier | Full Name | When to Use |
|------|-----------|-------------|
| L1 | L1-standalone | First reference or formal docs |
| L2 | L2-kubernetes | First reference or formal docs |
| L3 | L3-enterprise | First reference or formal docs |
| L4 | L4-multi-cloud | First reference or formal docs |
| L5 | L5-autonomous | First reference or formal docs |

After first use, you can use "L1", "L2", etc.

### Technology Names

Use official capitalization and spelling:

| Correct | Incorrect |
|---------|-----------|
| TypeScript | Typescript, typescript |
| JavaScript | Javascript, javascript |
| Node.js | NodeJS, Node, node.js |
| PostgreSQL | Postgres, postgres, PostgreSql |
| MongoDB | Mongo, mongo, MongoDb |
| Kubernetes | K8s (use sparingly), kubernetes |
| Docker | docker |
| GitHub | Github |
| npm | NPM, Npm |

### Common Terms

| Term | Usage |
|------|-------|
| API | Application Programming Interface (spell out on first use in document) |
| CLI | Command-Line Interface (spell out on first use) |
| UI | User Interface (spell out on first use) |
| JSON | JavaScript Object Notation (usually don't need to spell out) |
| YAML | YAML Ain't Markup Language (usually don't need to spell out) |
| HTTP/HTTPS | Always uppercase |
| URL | Always uppercase |

## File Naming

### Documentation Files

Use lowercase with hyphens:

**Good:**
- `installation-guide.md`
- `api-reference.md`
- `troubleshooting-common-issues.md`

**Avoid:**
- `InstallationGuide.md`
- `API_Reference.md`
- `troubleshooting_common_issues.md`

### Special Files

These files use specific naming:
- `README.md` (always uppercase)
- `CONTRIBUTING.md` (always uppercase)
- `LICENSE` (always uppercase, no extension)
- `CHANGELOG.md` (always uppercase)

## Markdown Syntax

### Headers

Use ATX-style headers (with `#`):

**Good:**
```markdown
# Main Title
## Section
### Subsection
```

**Avoid:**
```markdown
Main Title
==========

Section
-------
```

### Links

Use descriptive link text:

**Good:**
```markdown
See the [installation guide](./installation.md) for details.
```

**Avoid:**
```markdown
Click [here](./installation.md).
See [this link](./installation.md) for more.
```

### Images

Always include alt text:

```markdown
![Screenshot of the dashboard showing system metrics](./images/dashboard.png)
```

### Code Blocks

Always specify the language:

````markdown
```typescript
const config: Config = {
  port: 3000,
  host: 'localhost'
};
```
````

Supported languages:
- `typescript`, `javascript`, `jsx`, `tsx`
- `bash`, `sh`, `shell`
- `yaml`, `yml`
- `json`
- `markdown`, `md`
- `dockerfile`
- `sql`
- `python`
- `go`

### Inline Code

Use backticks for:
- Code elements: `const myVar = 'value'`
- File names: `config.yaml`
- Commands: `npm install`
- Parameters: `--port`
- Function names: `authenticate()`
- Variable names: `maxRetries`

### Tables

Align for readability in source:

```markdown
| Column 1      | Column 2   | Column 3   |
|---------------|------------|------------|
| Value 1       | Value 2    | Value 3    |
| Longer value  | Short      | Medium val |
```

## Code Formatting

### TypeScript/JavaScript

Follow the repository's ESLint/Prettier config:

```typescript
// Good: Single quotes, semicolons, 2-space indent
const greeting = 'Hello, world';
const user = {
  name: 'Alice',
  age: 30,
};

// Function declarations
function processData(input: string): Promise<Result> {
  return Promise.resolve({ success: true });
}

// Arrow functions
const transform = (data: Data) => {
  return data.map(item => item.value);
};
```

### Command Examples

Show commands as they would be entered:

```bash
# Good: Clear, complete commands
npm install
npm run build
npm start

# Include working directory context when needed
cd /path/to/project
npm install

# Show environment variables inline
PORT=3001 npm start

# Or in separate lines for clarity
export PORT=3001
npm start
```

### Configuration Examples

```yaml
# YAML: Use 2-space indentation
server:
  port: 3000
  host: localhost
  
database:
  url: postgresql://localhost:5432/db
  poolSize: 10
```

```json
{
  "server": {
    "port": 3000,
    "host": "localhost"
  },
  "database": {
    "url": "postgresql://localhost:5432/db",
    "poolSize": 10
  }
}
```

## UI Elements

### Buttons and Controls

Use bold for UI elements:

- Click the **Save** button
- Select **File > Open**
- Enable the **Auto-save** checkbox
- Choose **Settings** from the menu

### Menu Paths

Use right angle bracket (>) to show menu navigation:

- **File > New > Project**
- **Settings > Advanced > Security**

### Keyboard Shortcuts

Use `<kbd>` tags:

- Press <kbd>Ctrl</kbd>+<kbd>C</kbd> to copy
- Use <kbd>Cmd</kbd>+<kbd>V</kbd> to paste (macOS)
- Hit <kbd>Enter</kbd> to submit

## Capitalization

### Sentence Case

Use sentence case (capitalize only the first word) for:
- Headings
- Button labels in descriptions
- List items (unless proper nouns)

**Examples:**
- Getting started with modules
- Configure the database
- Deploy to production

### Title Case

Use title case (capitalize main words) for:
- Document titles
- Product names
- Proper nouns

**Examples:**
- AI Architect Platform
- Quick Start Guide (when referring to the document title)
- PostgreSQL Database

### All Caps

Avoid all caps except for:
- Acronyms: API, CLI, URL, HTTP, JSON, YAML
- Constants in code: `MAX_RETRIES`, `DEFAULT_PORT`

## Punctuation

### Periods

- Use periods for complete sentences
- Omit periods in list items that aren't complete sentences
- Use periods consistently within a list if any items are complete sentences

**Example:**
```markdown
Requirements:
- Node.js 18 or later
- Docker installed and running
- At least 4GB RAM

Steps:
1. Install the dependencies.
2. Configure your environment variables.
3. Start the development server.
```

### Commas

Use serial (Oxford) commas:

**Good:** "Frontend, backend, and database"

**Avoid:** "Frontend, backend and database"

### Colons

Use colons to introduce lists, examples, or explanations:

```markdown
The system supports three authentication methods:
- JWT tokens
- OAuth2
- API keys

Example:
\`\`\`typescript
const config = { ... };
\`\`\`
```

### Quotation Marks

Use "double quotes" for quotations and UI text:

- The error message says "Connection failed"
- The user entered "admin" as the username

Use backticks for code elements:

- The `username` parameter is required

## Numbers and Dates

### Numbers

- Spell out numbers zero through nine: "three servers"
- Use numerals for 10 and above: "15 instances"
- Use numerals for all technical values: "5 GB RAM", "3 retries"
- Use commas for thousands: "1,000 requests"

### Versions

Use semantic versioning format:

- Version 2.1.0
- v2.1.0 (with 'v' prefix in git tags)
- Requires Node.js 18.16.0 or later

### Dates and Times

Use ISO 8601 format in code and logs:

```
2024-03-27T21:14:29Z
```

In prose, use readable format:

- March 27, 2024
- Updated on November 18, 2025

### Time Zones

Always specify time zone when relevant:

- 3:00 PM PST
- 15:00 UTC
- 2024-03-27 14:30:00+00:00 (in code)

## Voice and Tone

### Active Voice

**Good:** "The system validates the input"

**Avoid:** "The input is validated by the system"

### Direct Address

Address the reader as "you":

**Good:** "You can configure the timeout value"

**Avoid:** "One can configure the timeout value"

### Imperative Mood

Use imperative mood for instructions:

**Good:** "Install the dependencies"

**Avoid:** "The dependencies should be installed"

### Professional but Friendly

- Be helpful and encouraging
- Avoid being overly casual
- Don't use humor that might not translate well
- Be respectful and inclusive

## Special Sections

### Notes and Warnings

```markdown
> **Note:** This feature requires admin privileges.

> **Warning:** This operation cannot be undone.

> **Tip:** Use the `--verbose` flag to see detailed output.

> **Important:** Back up your data before proceeding.
```

### Prerequisites

Always list prerequisites clearly:

```markdown
## Prerequisites

Before starting, ensure you have:

- Node.js 18.16.0 or later
- PostgreSQL 14.0 or later
- Docker 24.0.0 or later
- At least 4GB available RAM
```

### Examples

Label examples clearly:

```markdown
### Example: Basic configuration

\`\`\`yaml
server:
  port: 3000
\`\`\`

### Example: Advanced configuration with custom settings

\`\`\`yaml
server:
  port: 3000
  timeout: 30000
  maxConnections: 100
\`\`\`
```

## Bilingual Content

For Chinese translations:

```markdown
# Module Name

English content...

---

# 模块名称

Chinese content...
```

Keep structure identical between languages.

## Quick Reference Card

| Element | Format | Example |
|---------|--------|---------|
| Command | `code` | Run `npm install` |
| File | `code` | Edit `config.yaml` |
| Variable | `code` | Set `PORT=3000` |
| UI element | **bold** | Click **Save** |
| Menu path | **bold** with > | **File > Open** |
| Keyboard | `<kbd>` | Press <kbd>Enter</kbd> |
| Emphasis | **bold** or *italic* | This is **important** |
| New term | *italic* | A *module* is... |
| Link | `[text](url)` | See the [guide](./guide.md) |

## Resources

- Repository ESLint config: `eslint.config.mjs`
- Repository Prettier config: `.prettierrc.json`
- Markdown Guide: https://www.markdownguide.org/
- Conventional Commits: https://www.conventionalcommits.org/

---

When in doubt, check existing documentation for patterns and ask for guidance in your pull request!
