## Description

<!-- Provide a clear and concise description of your changes -->

### What

<!-- What changes are you making? -->

### Why

<!-- Why are these changes needed? What problem do they solve? -->

### How

<!-- How did you implement the changes? List key technical decisions -->

## Type of Change

<!-- Check all that apply -->

- [ ] 🐛 Bug fix (non-breaking change which fixes an issue)
- [ ] ✨ New feature (non-breaking change which adds functionality)
- [ ] 💥 Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] 📝 Documentation update
- [ ] 🎨 Code style/formatting update
- [ ] ♻️ Refactoring (no functional changes)
- [ ] ⚡ Performance improvement
- [ ] ✅ Test additions or updates
- [ ] 🔧 Configuration change
- [ ] 🔐 Security fix

## Tier Level

<!-- Select the highest tier level affected by your changes -->

- [ ] L1 - Standalone (local development)
- [ ] L2 - Kubernetes (containerized)
- [ ] L3 - Enterprise (governance & compliance)
- [ ] L4 - Multicloud (cross-cloud orchestration)
- [ ] L5 - Autonomous (self-healing & AI-driven)

## Testing

<!-- Describe the tests you ran and how to reproduce them -->

### Test Coverage

- [ ] Unit tests added/updated
- [ ] Integration tests added/updated (L2+)
- [ ] E2E tests added/updated (L3+)
- [ ] Manual testing performed
- [ ] All tests pass locally

### Test Commands

```bash
# Commands used for testing
npm run test
npm run lint
npm run type-check
npm run build
```

### Test Results

<!-- Paste relevant test output or screenshots -->

```
# Test output
```

## Checklist

<!-- Check all that apply before requesting review -->

### Code Quality

- [ ] Code follows the project's style guidelines (ESLint, Prettier)
- [ ] Self-reviewed my own code
- [ ] Commented complex code sections
- [ ] No console.log or debug code left in
- [ ] Variable and function names are clear and descriptive
- [ ] Code is DRY (Don't Repeat Yourself)

### Documentation

- [ ] Updated relevant documentation (README, JSDoc, etc.)
- [ ] Updated `module.yaml` if structure changed
- [ ] Added/updated code comments where needed
- [ ] Updated CHANGELOG.md if notable change

### Security

- [ ] No hardcoded secrets or credentials
- [ ] Input validation implemented
- [ ] Dependencies scanned for vulnerabilities
- [ ] No new security warnings introduced

### Architecture

- [ ] Changes follow L1-L5 tier structure
- [ ] Module boundaries respected
- [ ] No circular dependencies introduced
- [ ] Backward compatibility maintained (or breaking change documented)

### CI/CD

- [ ] All CI checks pass
- [ ] Build succeeds locally and in CI
- [ ] No new linting errors
- [ ] TypeScript compilation succeeds

## Related Issues

<!-- Link to related issues, use "Closes #123" to auto-close issues on merge -->

Closes #
Related to #

## Screenshots

<!-- If applicable, add screenshots to help explain your changes -->

## Deployment Notes

<!-- Any special deployment considerations? Database migrations? Config changes? -->

## Rollback Plan

<!-- How can this change be rolled back if issues are found? (Required for L4+) -->

## Code Review

<!-- This section is for reviewers -->

### Review Checklist for Reviewers

- [ ] Code changes reviewed thoroughly
- [ ] Tests are adequate and pass
- [ ] Documentation is complete and accurate
- [ ] Security considerations addressed
- [ ] Performance implications considered
- [ ] Tier-specific requirements met

### Automated Review

To get AI-powered feedback, add `@copilot` as a reviewer in the Reviewers section.

See [CODE_REVIEW_GUIDE.md](.github/CODE_REVIEW_GUIDE.md) for detailed review guidelines.

---

## Additional Context

<!-- Add any other context about the pull request here -->
