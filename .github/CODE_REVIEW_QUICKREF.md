# Quick Reference: GitHub Copilot Code Review

## 🚀 Quick Start

### For PR Authors

1. **Create your PR** on GitHub
2. **Add `@copilot` as a reviewer** in the Reviewers section
3. **Wait ~30 seconds** for AI-powered feedback
4. **Address feedback** and push changes
5. **Request human review** after Copilot feedback addressed

### For Reviewers

1. **Check PR description** for context
2. **Review code changes** against [checklist](.github/CODE_REVIEW_GUIDE.md#review-checklist)
3. **Provide specific feedback** with explanations
4. **Approve or request changes**

## 📋 Essential Checklists

### Security (Must Check)

- [ ] No hardcoded secrets
- [ ] Input validation present
- [ ] Auth/authz properly implemented
- [ ] Dependencies scanned

### Quality (Must Check)

- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] Code follows style guide
- [ ] No console.log in production

### Tier-Specific (L1-L5)

- **L1**: Basic tests, schema validation
- **L2**: Container security, health checks
- **L3**: Policy compliance, audit logs
- **L4**: Multi-cloud design, chaos tests
- **L5**: Self-healing logic, AI governance

## 💡 Tips

### Get Better Copilot Reviews

- Write clear PR descriptions
- Keep PRs focused (< 400 lines)
- Add context in commit messages
- Run tests locally first

### Provide Better Human Reviews

- Review within 24 hours
- Be specific about issues
- Suggest solutions
- Distinguish must-fix vs nice-to-have

## 🔗 Full Documentation

- **Complete Guide**: [CODE_REVIEW_GUIDE.md](.github/CODE_REVIEW_GUIDE.md)
- **Contributing**: [CONTRIBUTING.md](CONTRIBUTING.md)
- **Copilot Config**: [copilot-instructions.md](.github/copilot-instructions.md)

## 🆘 Common Issues

### Copilot not responding?

- Check you added `@copilot` in Reviewers (not in comments)
- Wait up to 2 minutes for initial review
- Check GitHub status page

### CI checks failing?

```bash
npm run lint -- --fix
npm run type-check
npm run test
npm run build
```

### Need to re-request review?

After pushing changes, re-select `@copilot` in Reviewers to get another review.

---

**Remember**: Code review is collaborative! Be constructive, ask questions, and focus on improving code quality together.
