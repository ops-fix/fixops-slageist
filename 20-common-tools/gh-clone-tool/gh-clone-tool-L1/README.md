# GitHub Clone Tool

A simple and efficient CLI tool for cloning GitHub repositories with validation and authentication support.

## Features

- ✅ Clone GitHub repositories using owner/repo format or full URLs
- ✅ Validate repository existence before cloning
- ✅ Support for GitHub token authentication (for private repos)
- ✅ Branch selection support
- ✅ Custom target directory
- ✅ Clear error messages and progress indicators

## Installation

### From Source

```bash
cd 20-common-tools/gh-clone-tool/gh-clone-tool-L1
npm install
npm run build
npm link
```

### Using the Tool

```bash
# Link locally for development
npm link

# Now you can use gh-clone command
gh-clone github/copilot-cli
```

## Usage

### Basic Usage

Clone a repository using the owner/repo format:

```bash
gh-clone github/copilot-cli
```

Clone using full GitHub URL:

```bash
gh-clone https://github.com/github/copilot-cli
```

### Advanced Options

**Clone to a specific directory:**

```bash
gh-clone github/copilot-cli --dir ./my-project
```

**Clone a specific branch:**

```bash
gh-clone github/copilot-cli --branch main
```

**Use GitHub token for private repositories:**

```bash
gh-clone myorg/private-repo --token ghp_yourtokenhere
```

Or set the token as an environment variable:

```bash
export GITHUB_TOKEN=ghp_yourtokenhere
gh-clone myorg/private-repo
```

### Using the `clone` subcommand

You can also use the explicit `clone` subcommand:

```bash
gh-clone clone github/copilot-cli
gh-clone clone github/copilot-cli --dir ./copilot --branch main
```

## Configuration

The tool respects the following environment variables:

- `GITHUB_TOKEN`: GitHub personal access token for authentication

## Examples

1. **Clone a public repository:**

   ```bash
   gh-clone facebook/react
   ```

2. **Clone to a custom directory:**

   ```bash
   gh-clone microsoft/vscode --dir ./vscode-source
   ```

3. **Clone a specific branch:**

   ```bash
   gh-clone nodejs/node --branch v20.x
   ```

4. **Clone a private repository:**
   ```bash
   export GITHUB_TOKEN=ghp_your_token
   gh-clone myorg/private-repo
   ```

## Development

### Build

```bash
npm run build
```

### Run in Development Mode

```bash
npm run dev github/copilot-cli
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

### Testing

```bash
npm run test
```

## Architecture

This tool follows the AI Architect Platform's L1-L5 tier architecture:

- **Current Tier**: L1 (Standalone)
- **Module ID**: `common-tools.gh-clone-tool@L1`
- **Stability**: Stable
- **Risk Level**: Low

### Components

- `cli.ts`: Command-line interface using Commander.js
- `clone.ts`: Core cloning logic with GitHub API integration

## Dependencies

- `@octokit/rest`: GitHub API client for repository validation
- `commander`: CLI framework
- `simple-git`: Git operations wrapper

## Error Handling

The tool provides clear error messages for common scenarios:

- Repository not found (404)
- Authentication failure (401)
- Directory already exists
- Invalid repository format
- Network errors

## Security

- Tokens are never logged or displayed
- HTTPS is used for all GitHub operations
- Tokens can be provided via environment variables for better security

## License

Apache-2.0

## Contributing

This tool is part of the AI Architect Platform. Follow the platform's contribution guidelines.

## Support

For issues or questions, please refer to the main platform documentation or contact the DevOps team.
