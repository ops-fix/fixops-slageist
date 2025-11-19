# Writing for AI Architect Platform Docs

This guide provides comprehensive information about writing documentation for the AI Architect Platform. Whether you're documenting a new feature, updating existing docs, or contributing to the contributor guide, this resource will help you create high-quality documentation.

## Table of Contents

- [Documentation Philosophy](#documentation-philosophy)
- [Audience and Purpose](#audience-and-purpose)
- [Content Types](#content-types)
- [Writing Principles](#writing-principles)
- [Structure and Organization](#structure-and-organization)
- [Markdown Best Practices](#markdown-best-practices)
- [Code Examples](#code-examples)
- [Bilingual Documentation](#bilingual-documentation)
- [Module Documentation Requirements](#module-documentation-requirements)
- [Common Patterns](#common-patterns)

## Documentation Philosophy

The AI Architect Platform documentation aims to:

1. **Enable success**: Help users accomplish their goals efficiently
2. **Build understanding**: Explain not just how, but why
3. **Support all levels**: Serve both beginners and advanced users
4. **Stay current**: Keep documentation synchronized with code changes
5. **Be accessible**: Use clear language and inclusive examples

## Audience and Purpose

### Primary Audiences

1. **Developers**: Building on or extending the platform
2. **Operators**: Deploying and managing the platform
3. **Contributors**: Adding features or fixing bugs
4. **Architects**: Designing systems using the platform

### Documentation Goals

- **Tutorials**: Help users learn by doing
- **How-to guides**: Provide step-by-step instructions
- **Reference**: Offer detailed technical information
- **Explanations**: Build conceptual understanding

## Content Types

### 1. README Files

Every module and directory should have a `README.md` that includes:

- **Overview**: What is this module/directory?
- **Purpose**: Why does it exist?
- **Quick Start**: How do I use it?
- **Key Features**: What are the main capabilities?
- **Links**: Where can I learn more?

**Template:**
```markdown
# Module Name

Brief description of what this module does.

## Overview

Detailed explanation of the module's purpose and role in the system.

## Quick Start

\`\`\`bash
# Basic usage example
npm install module-name
\`\`\`

## Key Features

- Feature 1
- Feature 2
- Feature 3

## Documentation

- [API Reference](./docs/api-reference.md)
- [Configuration Guide](./docs/configuration.md)
- [Examples](./examples/)

## Contributing

See [CONTRIBUTING.md](../../CONTRIBUTING.md) for guidelines.
```

### 2. Guides and Tutorials

Step-by-step instructions that walk users through a process:

- Start with clear learning objectives
- List prerequisites
- Use numbered steps
- Include expected outcomes
- Provide troubleshooting tips

**Example Structure:**
```markdown
# How to Deploy Module X

Learn how to deploy Module X to a Kubernetes cluster.

## Prerequisites

- Kubernetes 1.24+
- kubectl configured
- Helm 3.x installed

## Steps

### 1. Prepare Configuration

\`\`\`bash
cp config.example.yaml config.yaml
\`\`\`

### 2. Update Values

Edit `config.yaml` and set:
- `database.url`: Your database connection string
- `api.key`: Your API key

### 3. Deploy

\`\`\`bash
helm install module-x ./charts/module-x -f config.yaml
\`\`\`

## Verification

Check deployment status:

\`\`\`bash
kubectl get pods -n module-x
\`\`\`

Expected output:
\`\`\`
NAME                        READY   STATUS    RESTARTS   AGE
module-x-5d8f9c7b4-abc123   1/1     Running   0          2m
\`\`\`

## Troubleshooting

### Pods not starting

Check logs: `kubectl logs -n module-x <pod-name>`
```

### 3. API Reference

Technical documentation for APIs and interfaces:

- Document all public APIs
- Include parameters and return values
- Provide examples
- Note any breaking changes

**Template:**
```markdown
## Function: processData

Processes input data according to specified rules.

### Signature

\`\`\`typescript
function processData(
  input: DataInput,
  options?: ProcessOptions
): Promise<ProcessResult>
\`\`\`

### Parameters

- `input` (DataInput): The data to process
  - `data` (string): Raw input data
  - `format` (string): Input format (json|xml|csv)
- `options` (ProcessOptions, optional): Processing options
  - `validate` (boolean): Whether to validate input (default: true)
  - `timeout` (number): Timeout in milliseconds (default: 5000)

### Returns

Promise<ProcessResult>: Processing result
- `success` (boolean): Whether processing succeeded
- `data` (any): Processed data
- `errors` (Error[]): Any errors encountered

### Example

\`\`\`typescript
const result = await processData(
  { data: '{"key": "value"}', format: 'json' },
  { validate: true }
);

if (result.success) {
  console.log('Processed:', result.data);
} else {
  console.error('Errors:', result.errors);
}
\`\`\`

### Throws

- `ValidationError`: If input validation fails
- `TimeoutError`: If processing exceeds timeout

### See Also

- [validateData](#function-validatedata)
- [transformData](#function-transformdata)
```

### 4. Architecture Documentation

Explain system design and technical decisions:

- Include diagrams
- Explain trade-offs
- Document patterns
- Reference related modules

### 5. Configuration Documentation

Document configuration options:

- List all parameters
- Explain each option
- Provide defaults
- Include examples
- Note environment variables

## Writing Principles

### 1. Be Clear and Concise

**Good:**
```markdown
Set the `timeout` value to 30 seconds to allow long-running operations:

\`\`\`yaml
timeout: 30000
\`\`\`
```

**Avoid:**
```markdown
You should probably set the timeout configuration parameter to something
like 30000 milliseconds or so, which would be 30 seconds, if you want to
make sure that operations that take a long time have enough time to complete.
```

### 2. Use Active Voice

**Good:** "The system validates the input."

**Avoid:** "The input is validated by the system."

### 3. Be Specific

**Good:** "Supports Node.js 18.16.0 or later"

**Avoid:** "Requires recent Node.js version"

### 4. Address the User Directly

**Good:** "Run `npm install` to install dependencies."

**Avoid:** "Dependencies can be installed by running npm install."

### 5. Use Inclusive Language

- Use "they/their" instead of "he/she"
- Say "main branch" instead of "master branch"
- Use "allowlist/denylist" instead of "whitelist/blacklist"
- Avoid unnecessarily gendered examples

## Structure and Organization

### Document Structure

Every major documentation file should follow this structure:

1. **Title**: Clear, descriptive heading
2. **Introduction**: Brief overview (1-2 paragraphs)
3. **Table of Contents**: For documents longer than 3 sections
4. **Main Content**: Organized into logical sections
5. **See Also/Related**: Links to related documentation
6. **Footer**: Contribution info or last updated date

### Heading Hierarchy

Use proper heading levels:

```markdown
# Document Title (H1)

## Major Section (H2)

### Subsection (H3)

#### Minor Section (H4)
```

- Use only one H1 per document (the title)
- Don't skip heading levels
- Keep headings descriptive but concise

### Linking

- Use relative links for internal documentation
- Use descriptive link text (not "click here")
- Check all links before submitting

**Good:**
```markdown
See the [Configuration Guide](./configuration.md) for details.
```

**Avoid:**
```markdown
Click [here](./configuration.md) for more info.
```

## Markdown Best Practices

### Code Blocks

Always specify the language:

````markdown
```typescript
const result = await processData(input);
```
````

Supported languages: `typescript`, `javascript`, `bash`, `yaml`, `json`, `markdown`, `dockerfile`, `sql`

### Lists

Use consistent formatting:

**Unordered lists:**
```markdown
- Item 1
- Item 2
  - Nested item
  - Another nested item
- Item 3
```

**Ordered lists:**
```markdown
1. First step
2. Second step
3. Third step
```

### Tables

Use tables for structured data:

```markdown
| Parameter | Type   | Required | Description     |
|-----------|--------|----------|-----------------|
| name      | string | Yes      | Module name     |
| version   | string | No       | Module version  |
```

### Emphasis

- **Bold** for UI elements, important terms, or emphasis
- *Italic* for introducing new terms or mild emphasis
- `Code` for code, commands, filenames, parameters

### Admonitions

Use blockquotes for notes and warnings:

```markdown
> **Note:** This feature requires admin privileges.

> **Warning:** This operation cannot be undone.

> **Tip:** Use keyboard shortcuts to speed up your workflow.
```

## Code Examples

### Complete and Runnable

All code examples should:
- Be complete enough to run
- Include necessary imports/setup
- Show expected output
- Handle errors appropriately

### Comment Appropriately

```typescript
// Import required modules
import { processData } from './processor';

// Configure processor options
const options = {
  validate: true,    // Enable input validation
  timeout: 5000      // 5 second timeout
};

// Process the data
const result = await processData(input, options);
```

### Show Real Use Cases

```typescript
// Example: Processing user registration data
async function registerUser(userData: UserData) {
  try {
    // Validate input
    const validation = await validateUserData(userData);
    if (!validation.success) {
      throw new ValidationError(validation.errors);
    }

    // Create user account
    const user = await createUser(userData);
    
    // Send welcome email
    await sendWelcomeEmail(user.email);
    
    return { success: true, userId: user.id };
  } catch (error) {
    console.error('Registration failed:', error);
    return { success: false, error: error.message };
  }
}
```

## Bilingual Documentation

The AI Architect Platform supports bilingual (English/Chinese) documentation.

### When to Provide Translations

- Core documentation (README, guides)
- User-facing documentation
- Error messages
- Configuration examples

### Translation Approaches

**Option 1: Separate Sections**
```markdown
# Module Name

English content here...

---

# 模块名称

Chinese content here...
```

**Option 2: Separate Files**
```
README.md          # English version
README.zh-CN.md    # Chinese version
```

### Translation Guidelines

- Keep technical terms in English where appropriate
- Maintain the same structure as the original
- Update both versions when content changes
- Use clear section markers

## Module Documentation Requirements

### L1 (Standalone) Documentation

Required:
- README.md with module overview
- module.yaml with metadata
- Basic API documentation
- Installation/setup instructions

### L2 (Kubernetes) Documentation

L1 requirements plus:
- Deployment guide
- Kubernetes manifests documentation
- Container configuration guide

### L3 (Enterprise) Documentation

L2 requirements plus:
- Security configuration guide
- Compliance documentation
- Policy documentation
- Troubleshooting guide

### L4 (Multi-cloud) Documentation

L3 requirements plus:
- Multi-cloud deployment guide
- Cloud-specific configurations
- Migration guides
- Performance tuning guide

### L5 (Autonomous) Documentation

L4 requirements plus:
- AI/ML model documentation
- Self-healing configuration
- Observability setup guide
- Disaster recovery procedures

## Common Patterns

### Environment Variables

```markdown
## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | 3000 | Server port |
| `DATABASE_URL` | Yes | - | Database connection string |

### Example

\`\`\`bash
PORT=3001 DATABASE_URL=postgresql://localhost/db npm start
\`\`\`
```

### CLI Commands

```markdown
## Commands

### start

Start the server:

\`\`\`bash
npm start [options]
\`\`\`

**Options:**
- `--port <number>` - Server port (default: 3000)
- `--env <string>` - Environment (development|production)

**Example:**
\`\`\`bash
npm start --port 3001 --env production
\`\`\`
```

### Error Handling

```markdown
## Error Codes

### E001: Invalid Configuration

**Cause:** Required configuration parameter is missing or invalid.

**Solution:** Check your configuration file and ensure all required parameters are set:
\`\`\`yaml
required_param: "value"
\`\`\`

**See also:** [Configuration Guide](./configuration.md)
```

## Quality Checklist

Before submitting documentation, verify:

- [ ] All links work correctly
- [ ] Code examples are complete and tested
- [ ] Spelling and grammar are correct
- [ ] Formatting is consistent
- [ ] Screenshots are clear and current
- [ ] Technical accuracy is verified
- [ ] Related documentation is updated
- [ ] Table of contents is accurate (if present)

## Getting Feedback

- Request review from documentation maintainers
- Ask for feedback from target audience
- Test documentation with new users
- Iterate based on feedback

## Resources

- [Markdown Guide](https://www.markdownguide.org/)
- [Repository Style Guide](./style-guide.md)
- [Best Practices](./best-practices-for-docs.md)
- [Example Modules](../../11-examples/)

Thank you for contributing to AI Architect Platform documentation!
