---
name: Copilot SWE Agent
description: AI-powered software engineering agent for automated code fixes and improvements
---

# Copilot SWE Agent

This agent is responsible for automated software engineering tasks including bug fixes, feature implementations, and code improvements.

## Configuration

### Network Access

The agent uses an allow list for network access defined in `../copilot-allowlist.json`. This ensures secure and controlled access to external resources.

### Allowed Domains

- GitHub and GitHub-related services
- Azure blob storage for production results
- Local development environments (localhost, docker.internal)

## Usage

The agent is automatically triggered for:

- Issue fixes
- Pull request reviews
- Code improvements
- Security updates

## Security

All network access is restricted to the domains specified in the allow list configuration.
