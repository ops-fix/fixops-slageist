# Translation Content Correction System

This directory contains tools for detecting and fixing common Liquid template syntax errors that occur in translated content.

## Overview

When content is translated, Liquid template syntax can become corrupted in various ways. This system provides automated detection and correction for the most common patterns.

## Common Corruption Patterns

The following corruption patterns are automatically detected and fixed:

| Corrupted Pattern | Correct Pattern | Description |
|------------------|-----------------|-------------|
| `{{% data variables.` | `{% data variables.` | Extra opening brace |
| `{%%data variables.` | `{% data variables.` | Missing space, extra % |
| `{{% data reusables.` | `{% data reusables.` | Extra opening brace |
| `{%%data reusables.` | `{% data reusables.` | Missing space, extra % |
| `{{% ifversion ` | `{% ifversion ` | Extra opening brace |

## Directory Structure

```
src/languages/
├── lib/
│   └── correct-translation-content.js    # Core correction functions
├── scripts/
│   ├── count-translation-corruptions.ts  # Count corruptions in files
│   └── fix-translation-corruptions.ts    # Automatically fix corruptions
└── __tests__/
    └── correct-translation-content.test.js  # Unit tests
```

## Usage

### Counting Corruptions

To scan all content files and count corruptions:

```bash
npx tsx src/languages/scripts/count-translation-corruptions.ts
```

This will:
- Scan all markdown, HTML, and JSON files in documentation directories
- Count the number of corruptions found
- Report which files contain corruptions
- Exit with code 1 if corruptions are found

### Fixing Corruptions

To automatically fix all corruptions:

```bash
npx tsx src/languages/scripts/fix-translation-corruptions.ts
```

This will:
- Scan all content files
- Apply corrections to files with corruptions
- Report what was fixed
- Preserve the original file structure and formatting

### Using the Library

You can also use the correction functions in your own code:

```javascript
import {
  correctTranslatedContentStrings,
  hasLiquidCorruptions,
  countLiquidCorruptions
} from './lib/correct-translation-content.js';

// Check if content has corruptions
const hasCorruptions = hasLiquidCorruptions(content);

// Count corruptions
const corruptionCount = countLiquidCorruptions(content);

// Fix corruptions
const fixedContent = correctTranslatedContentStrings(content, '', {});
```

## API Reference

### `correctTranslatedContentStrings(content, englishContent, context)`

Corrects Liquid template syntax errors in translated content.

**Parameters:**
- `content` (string): The content to correct
- `englishContent` (string): The original English content (for reference, currently unused)
- `context` (object): Additional context (optional, for future extensions)

**Returns:** Corrected content string

### `hasLiquidCorruptions(content)`

Checks if content contains any Liquid template corruptions.

**Parameters:**
- `content` (string): The content to check

**Returns:** `true` if corruptions found, `false` otherwise

### `countLiquidCorruptions(content)`

Counts the number of Liquid template corruptions in content.

**Parameters:**
- `content` (string): The content to analyze

**Returns:** Number of corruptions found

## CI/CD Integration

The corruption counting script is integrated into the CI/CD pipeline via the workflow:

`.github/workflows/count-translation-corruptions.yml`

This workflow runs automatically when:
- Changes are made to the correction scripts
- Changes are made to the workflow itself
- Triggered manually via workflow_dispatch

## Testing

Unit tests are provided to verify the correction functionality:

```bash
npm test -- src/languages/__tests__/correct-translation-content.test.js
```

## Example

Before correction:
```liquid
{{% data variables.product.prodname_dotcom %}}
{%%data reusables.enterprise.example %}}
{{% ifversion fpt %}Some content{% endif %}
```

After correction:
```liquid
{% data variables.product.prodname_dotcom %}
{% data reusables.enterprise.example %}
{% ifversion fpt %}Some content{% endif %}
```

## Related Files

- `.github/workflows/count-translation-corruptions.yml` - CI/CD workflow
- `docs/examples/translation-sample.md` - Example file with corruptions

## References

Based on the GitHub Docs implementation:
https://github.com/github/docs/commit/063f0b838da89a91a951821d9a1a9aa167fc8811
