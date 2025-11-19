# Copilot Review Instructions

This directory contains path-specific instruction files for GitHub Copilot PR reviews.

## Files

- **typescript.instructions.md** - TypeScript code review guidelines
- **yaml.instructions.md** - YAML/workflow configuration review guidelines  
- **testing.instructions.md** - Test code review guidelines
- **documentation.instructions.md** - Documentation review guidelines
- **security.instructions.md** - Security-focused review guidelines

## How It Works

Each instruction file uses YAML frontmatter to specify which files it applies to:

```yaml
---
applyTo: "**/*.ts"
excludeAgent: copilot-chat
---
```

GitHub Copilot automatically applies these instructions when reviewing PRs that modify matching files.

## Related Files

- **../copilot-instructions.md** - General PR review instructions (applied to all files)
- **../copilot-allowlist.json** - Network access allowlist for Copilot agents

## References

- [GitHub Docs: Customizing Copilot code review](https://docs.github.com/en/copilot/tutorials/use-custom-instructions)
- [Best practices for instruction files](https://github.blog/ai-and-ml/unlocking-the-full-power-of-copilot-code-review-master-your-instructions-files/)
