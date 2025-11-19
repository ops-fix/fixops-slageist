# Code Review Guide - AI Architect Platform

## Overview

This guide explains how to effectively use code reviews in the AI Architect Platform repository, including leveraging GitHub Copilot for AI-powered code review assistance.

## Table of Contents

- [Quick Start](#quick-start)
- [Using GitHub Copilot for Reviews](#using-github-copilot-for-reviews)
- [Review Checklist](#review-checklist)
- [Tier-Specific Reviews](#tier-specific-reviews)
- [Common Issues and Solutions](#common-issues-and-solutions)
- [Best Practices](#best-practices)

## Quick Start

### For Pull Request Authors

1. **Create a focused PR**
   ```bash
   git checkout -b feature/my-feature
   # Make changes
   git add .
   git commit -m "feat: add new feature"
   git push origin feature/my-feature
   ```

2. **Self-review your changes**
   - Review the diff on GitHub
   - Check for any accidental files (node_modules, .env, etc.)
   - Ensure all tests pass locally

3. **Request Copilot review**
   - Open your PR on GitHub
   - Click "Reviewers" → Select `@copilot`
   - Wait ~30 seconds for automated feedback

4. **Address feedback and merge**
   - Review and implement suggestions
   - Request human reviewer approval
   - Merge after all checks pass

### For Code Reviewers

1. **Review the PR description**
   - Understand the context and purpose
   - Check if the approach makes sense

2. **Review the code changes**
   - Follow the review checklist below
   - Consider architecture and maintainability
   - Check for security issues

3. **Provide constructive feedback**
   - Be specific about what needs to change
   - Explain why changes are needed
   - Suggest solutions when possible

4. **Approve or request changes**
   - Approve if all looks good
   - Request changes if issues found
   - Re-review after changes are made

## Using GitHub Copilot for Reviews

### Adding Copilot as a Reviewer

GitHub Copilot can automatically review your pull requests and provide AI-powered feedback.

**Steps:**

1. Navigate to your pull request on GitHub.com
2. On the right sidebar, find the "Reviewers" section
3. Click the gear icon or "Reviewers" dropdown
4. Type `@copilot` or select "Copilot" from the list
5. Copilot will automatically start the review

**What to Expect:**

- **Review Time**: ~30 seconds to 2 minutes
- **Review Type**: "Comment" reviews (non-blocking)
- **Comments**: Inline suggestions on specific lines of code
- **Suggestions**: Some comments include code suggestions you can commit directly

### Understanding Copilot Feedback

Copilot reviews focus on:

#### 1. **Code Quality**
- Naming conventions and clarity
- Code complexity and readability
- DRY principle violations
- Dead code or unused imports

#### 2. **Potential Bugs**
- Null/undefined handling
- Edge cases not covered
- Type mismatches
- Logic errors

#### 3. **Security Issues**
- Hardcoded credentials
- SQL injection risks
- XSS vulnerabilities
- Insecure dependencies

#### 4. **Performance Concerns**
- Inefficient algorithms
- Unnecessary re-renders (React)
- Database query optimization
- Memory leaks

#### 5. **Best Practices**
- Framework-specific patterns
- Error handling
- Async/await usage
- Testing coverage

### Interacting with Copilot Comments

**Accepting Suggestions:**

When Copilot provides a code suggestion:

1. Click "Commit suggestion" on the comment
2. OR click "Add suggestion to batch" to combine multiple suggestions
3. Then commit all at once with a single commit message

**Providing Feedback:**

- 👍 **Thumbs Up**: Helpful and accurate feedback
- 👎 **Thumbs Down**: Incorrect or not helpful (opens feedback form)
- 💬 **Reply**: Discuss the suggestion or ask for clarification

**Note:** Copilot does not respond to follow-up comments.

### Re-Requesting Review

After making changes based on Copilot's feedback:

1. Push your changes to the branch
2. Copilot does NOT automatically re-review
3. Manually re-select `@copilot` as a reviewer to request another review

### Limitations

- Copilot provides **comment reviews** only (not approvals/rejections)
- Does not block merging (use branch protection for that)
- Does not respond to follow-up questions in comments
- May occasionally provide false positives

## Review Checklist

Use this checklist when reviewing code (as a human reviewer or for self-review):

### General Code Quality

- [ ] **Naming**: Clear, descriptive names (kebab-case for files, camelCase for variables)
- [ ] **Formatting**: Follows Prettier config (100 char lines, 2-space indent, single quotes)
- [ ] **Comments**: JSDoc for public APIs, complex logic explained
- [ ] **Types**: Proper TypeScript types, no `any` (unless justified)
- [ ] **Imports**: Organized and only necessary imports included
- [ ] **Exports**: Clean public API, no accidental exports

### Architecture & Design

- [ ] **Tier Structure**: Changes follow L1-L5 tier organization
- [ ] **Module Boundaries**: Clear separation of concerns
- [ ] **Module Metadata**: `module.yaml` present and correct
- [ ] **Dependencies**: Appropriate and justified
- [ ] **Contracts**: API contracts defined (L2+)
- [ ] **Documentation**: README updated if behavior changes

### Security

- [ ] **No Secrets**: No hardcoded API keys, passwords, tokens
- [ ] **Input Validation**: All external inputs validated
- [ ] **Output Encoding**: XSS prevention in UI
- [ ] **Authentication**: Proper auth/authz checks
- [ ] **SQL Safety**: Parameterized queries, no string concatenation
- [ ] **Dependency Scan**: Run `npm audit` before adding new deps
- [ ] **SBOM**: Generated for new dependencies

### Performance

- [ ] **Efficient Queries**: No N+1 queries, proper indexing
- [ ] **Caching**: Appropriate caching strategies
- [ ] **Resource Cleanup**: Connections closed, memory freed
- [ ] **Async Operations**: Non-blocking I/O using async/await
- [ ] **Bundle Size**: Frontend changes don't bloat bundle
- [ ] **Lazy Loading**: Large components/routes lazy-loaded

### Testing

- [ ] **Unit Tests**: Added for new functions/classes
- [ ] **Integration Tests**: Added for new integrations (L2+)
- [ ] **E2E Tests**: Added for user flows (L3+)
- [ ] **Test Coverage**: Meets tier requirements
- [ ] **Tests Pass**: All tests pass locally and in CI
- [ ] **Edge Cases**: Tests cover error conditions

### CI/CD

- [ ] **Linting**: `npm run lint` passes
- [ ] **Type Check**: `npm run type-check` passes
- [ ] **Build**: `npm run build` succeeds
- [ ] **Tests**: `npm run test` passes
- [ ] **Workflows**: GitHub Actions complete successfully

### Documentation

- [ ] **README**: Updated if behavior changes
- [ ] **API Docs**: Generated/updated for API changes
- [ ] **Changelog**: Entry added if notable change
- [ ] **Migration Guide**: Provided if breaking change
- [ ] **Examples**: Updated to reflect new features

## Tier-Specific Reviews

Different tier levels (L1-L5) have different review requirements:

### L1 - Standalone

**Focus Areas:**
- Basic functionality works
- Code quality and readability
- Simple error handling

**Checklist:**
- [ ] Runs locally without errors
- [ ] Schema validation passes
- [ ] Basic unit tests present
- [ ] README has setup instructions

**Risk Level**: Low - Safe to merge with basic review

### L2 - Kubernetes

**Additional Focus:**
- Container compatibility
- Resource management
- Health checks

**Checklist:**
- [ ] Dockerfile present and optimized
- [ ] Health and readiness endpoints defined
- [ ] Resource limits set (CPU, memory)
- [ ] Container security scan passes
- [ ] K8s manifests valid

**Risk Level**: Medium - Requires container testing

### L3 - Enterprise

**Additional Focus:**
- Governance compliance
- Security policies
- Audit logging

**Checklist:**
- [ ] Policy validation passes
- [ ] OPA policies satisfied
- [ ] Audit logs implemented
- [ ] E2E tests cover main flows
- [ ] Security scan passes (SAST, SCA)
- [ ] Compliance report generated

**Risk Level**: Medium-High - Requires policy review

### L4 - Multicloud

**Additional Focus:**
- Cloud-agnostic design
- Resilience patterns
- Disaster recovery

**Checklist:**
- [ ] No cloud-specific APIs used
- [ ] Circuit breakers implemented
- [ ] Retry logic with backoff
- [ ] Chaos engineering tests pass
- [ ] Multi-region deployment validated
- [ ] SBOM attestation present

**Risk Level**: High - Requires extensive testing

### L5 - Autonomous

**Additional Focus:**
- Self-healing logic
- AI governance integration
- Predictive capabilities

**Checklist:**
- [ ] Auto-remediation logic tested
- [ ] Rollback mechanisms verified
- [ ] AI governance hooks present
- [ ] Monitoring and alerting configured
- [ ] DR strategy validated
- [ ] Provenance verification passes
- [ ] Human-in-the-loop for high-risk actions

**Risk Level**: Very High - Requires AI governance review

## Common Issues and Solutions

### Issue: Large Pull Request (>400 lines)

**Problem**: Hard to review thoroughly, increases merge conflicts

**Solution**:
```bash
# Break into smaller PRs
git checkout -b feature/part-1
# Make subset of changes
git commit -m "feat: part 1 - add data models"
git push origin feature/part-1

git checkout -b feature/part-2
# Make next subset
git commit -m "feat: part 2 - add API endpoints"
git push origin feature/part-2
```

### Issue: Merge Conflicts

**Problem**: Branch diverged from main, has conflicts

**Solution**:
```bash
# Update your branch
git checkout main
git pull origin main
git checkout feature/my-feature
git rebase main

# Resolve conflicts
# ... edit files ...
git add .
git rebase --continue

# Force push (only on your feature branch!)
git push --force-with-lease origin feature/my-feature
```

### Issue: Failing CI Checks

**Problem**: Lint, test, or build failures in CI

**Solution**:
```bash
# Run locally first
npm run lint
npm run type-check
npm run test
npm run build

# Fix issues
npm run lint -- --fix
npx prettier --write .

# Commit fixes
git add .
git commit -m "fix: resolve CI failures"
git push
```

### Issue: Hardcoded Secret Detected

**Problem**: Accidentally committed API key or password

**Solution**:
```bash
# Remove from current commit
git rm --cached .env
echo ".env" >> .gitignore
git add .gitignore
git commit --amend

# If already pushed, need to rewrite history (CAREFUL!)
git filter-branch --force --index-filter \
  'git rm --cached --ignore-unmatch .env' \
  --prune-empty --tag-name-filter cat -- --all

# Force push (coordinate with team!)
git push --force-with-lease

# Rotate the exposed secret immediately!
```

### Issue: No Tests Added

**Problem**: New feature without tests

**Solution**:
```typescript
// Add unit tests
// tests/unit/my-feature.spec.ts
import { describe, it, expect } from 'vitest';
import { myFeature } from '../src/my-feature';

describe('myFeature', () => {
  it('should handle valid input', () => {
    const result = myFeature('valid');
    expect(result).toBe('expected');
  });

  it('should throw on invalid input', () => {
    expect(() => myFeature('')).toThrow('Invalid input');
  });
});
```

### Issue: Missing Documentation

**Problem**: Code changes but README not updated

**Solution**:
```markdown
<!-- Update README.md -->

## New Feature

### Usage

\`\`\`typescript
import { myFeature } from './my-feature';

const result = myFeature('input');
console.log(result);
\`\`\`

### Configuration

- `FEATURE_ENABLED`: Enable the feature (default: false)
- `FEATURE_TIMEOUT`: Timeout in ms (default: 5000)
```

## Best Practices

### For Authors

1. **Write Clear PR Descriptions**
   ```markdown
   ## What
   Add user authentication using JWT tokens

   ## Why
   Required for security and user management

   ## How
   - Implemented JWT middleware
   - Added login/logout endpoints
   - Updated frontend to store tokens

   ## Testing
   - Added unit tests for auth middleware
   - Tested login flow manually

   ## Screenshots
   [If UI changes]
   ```

2. **Keep PRs Small**
   - Aim for < 400 lines changed
   - Single responsibility per PR
   - One feature/fix at a time

3. **Self-Review First**
   - Review your own diff before requesting review
   - Check for debug code, console.logs
   - Verify formatting and style

4. **Respond Quickly**
   - Address feedback within 24 hours
   - Ask for clarification if needed
   - Be open to suggestions

### For Reviewers

1. **Review Promptly**
   - Aim to review within 24 hours
   - Prioritize blocking PRs
   - Set aside dedicated review time

2. **Be Constructive**
   - Focus on the code, not the person
   - Explain the "why" behind feedback
   - Offer solutions, not just problems

3. **Ask Questions**
   - "Can you explain why X?"
   - "Have you considered Y?"
   - "What happens if Z?"

4. **Distinguish Levels**
   - **Must Fix**: Security, bugs, broken functionality
   - **Should Fix**: Best practices, performance
   - **Nice to Have**: Style preferences, minor refactorings

### Review Etiquette

**Good Feedback:**
```
❌ "This is wrong"
✅ "This could cause a null pointer error when user is undefined. 
   Consider adding a null check: `if (!user) return;`"

❌ "Bad variable name"
✅ "The variable name `x` is unclear. Consider renaming to 
   `userCount` to better describe what it represents."

❌ "This won't work"
✅ "This approach might not scale well with large datasets. 
   Have you considered using pagination? Here's an example: ..."
```

**Receiving Feedback:**
```
❌ "That's not a real issue"
✅ "Thanks for catching that! I've updated it."

❌ "This is how we've always done it"
✅ "Good point. Let me refactor this to be more maintainable."

❌ [No response]
✅ "I disagree because X. What do you think about Y instead?"
```

## Automated Review Integration

This repository integrates several automated review tools:

### 1. ESLint (Code Quality)
```bash
# Run locally
npm run lint

# Auto-fix issues
npm run lint -- --fix
```

### 2. Prettier (Formatting)
```bash
# Check formatting
npx prettier --check .

# Auto-format
npx prettier --write .
```

### 3. TypeScript (Type Safety)
```bash
# Type check
npm run type-check
```

### 4. Semgrep (Security)
```bash
# Security scan (in CI)
semgrep --config=auto .
```

### 5. CodeQL (Advanced Security)
```bash
# Runs automatically on PRs to main
# View results in Security tab
```

### 6. Dependency Scanning
```bash
# Check for known vulnerabilities
npm audit

# Fix automatically where possible
npm audit fix
```

## Continuous Improvement

### Review Metrics

Track these metrics to improve review process:

- **Time to First Review**: Target < 24 hours
- **Time to Merge**: Target < 3 days
- **Review Iterations**: Target < 3
- **Defects Caught**: More is better!

### Feedback Loop

After major releases, hold a retrospective:

1. What review processes worked well?
2. What issues slipped through review?
3. How can we improve our review checklist?
4. What training do reviewers need?

### Learning Resources

- [GitHub Copilot Code Review Documentation](https://docs.github.com/en/copilot/using-github-copilot/code-review-with-copilot)
- [Google Engineering Practices](https://google.github.io/eng-practices/review/)
- [The Art of Code Review](https://www.alexandra-hill.com/2018/06/25/the-art-of-giving-and-receiving-code-reviews/)
- Repository-specific: [.github/copilot-instructions.md](./copilot-instructions.md)

## Related Documentation

- [.github/copilot-instructions.md](./copilot-instructions.md) - Copilot configuration
- [.github/KB.md](./KB.md) - Workflows knowledge base
- [.github/README.md](./README.md) - GitHub Actions overview
- [CONTRIBUTING.md](../CONTRIBUTING.md) - Contribution guidelines

## Support

If you have questions about the review process:

1. Check this guide first
2. Review the [copilot-instructions.md](./copilot-instructions.md)
3. Ask in PR comments
4. Reach out in team chat
5. Open an issue for process improvements

---

**Remember**: Code review is a collaborative learning process. The goal is to improve
code quality, share knowledge, and catch issues early - all while maintaining a positive
and constructive team environment.
