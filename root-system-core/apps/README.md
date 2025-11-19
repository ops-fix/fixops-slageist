# Apps Directory

This directory contains various applications included in the repository.

## Package Manager

**This repository uses pnpm** as the package manager (configured as `pnpm@8.15.0` in package.json).

⚠️ **Do not use `npm install`** - it will fail with workspace protocol errors. Use `pnpm install` instead.

## Workspace Configuration

The following apps are included in the pnpm workspace:

- **frontend** - AI Architect Platform frontend application (React/Vite)
- **backend** - AI Architect Platform backend application (Node.js/Express)

## Excluded Apps

The following apps are **excluded** from the npm/pnpm workspace because they use different package managers:

- **cherry-studio-main** - Uses Yarn 4.9.1 with `patch:` protocol dependencies
- **MateChat-dev** - External/example application
- **OJ-agent-main** - External/example application
- **RuoYi-Vue3-master** - External/example application
- **app-main** - External/example application
- **ascend-transformer-boost-master** - External/example application
- **pytorch-master** - External/example application
- **ruoyi-ai-main** - External/example application

These excluded apps should be managed independently with their own package managers and dependencies.

### Why Cherry Studio is Excluded

Cherry Studio uses Yarn 2+ (Berry) with the `patch:` protocol for patched dependencies (e.g., `patch:@anthropic-ai/claude-agent-sdk@npm%3A0.1.25#~/.yarn/patches/...`). This protocol is Yarn-specific and not supported by npm or pnpm, which causes installation failures:

```
npm error Unsupported URL Type "patch:": patch:@anthropic-ai/claude-agent-sdk@...
```

To use Cherry Studio, navigate to its directory and use Yarn:

```bash
cd root-system-core/apps/cherry-studio-main
yarn install
```
