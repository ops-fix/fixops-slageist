---
applyTo: "**/*.ts"
excludeAgent: copilot-chat
---

# TypeScript Review Guidelines

## Code Quality
- Use proper TypeScript types - avoid `any`
- Prefix unused variables with underscore `_`
- Use arrow functions with minimal parens
- Keep lines under 100 characters
- Use single quotes for strings

## Security
- Validate all external inputs
- Use proper error handling with try-catch
- No hardcoded secrets or credentials
- Sanitize user inputs

## Best Practices
- Use interfaces for object shapes
- Prefer `const` over `let`
- Use async/await over raw Promises
- Include JSDoc for public APIs
