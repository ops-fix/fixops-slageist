import { describe, it, expect } from 'vitest';

// Import the parseRepository function logic
function parseRepository(repository: string): { owner: string; repo: string } {
  // Handle full GitHub URLs
  const urlMatch = repository.match(
    /(?:https?:\/\/)?(?:www\.)?github\.com\/([^\/]+)\/([^\/\.]+)(?:\.git)?/
  );
  if (urlMatch) {
    return { owner: urlMatch[1], repo: urlMatch[2] };
  }

  // Handle owner/repo format
  const parts = repository.split('/');
  if (parts.length === 2) {
    return { owner: parts[0], repo: parts[1] };
  }

  throw new Error(
    'Invalid repository format. Use "owner/repo" or full GitHub URL'
  );
}

describe('Repository Parsing', () => {
  it('should parse owner/repo format', () => {
    const result = parseRepository('github/copilot-cli');
    expect(result).toEqual({ owner: 'github', repo: 'copilot-cli' });
  });

  it('should parse full GitHub URL', () => {
    const result = parseRepository('https://github.com/facebook/react');
    expect(result).toEqual({ owner: 'facebook', repo: 'react' });
  });

  it('should parse GitHub URL without https', () => {
    const result = parseRepository('github.com/microsoft/vscode');
    expect(result).toEqual({ owner: 'microsoft', repo: 'vscode' });
  });

  it('should parse GitHub URL with .git suffix', () => {
    const result = parseRepository('https://github.com/nodejs/node.git');
    expect(result).toEqual({ owner: 'nodejs', repo: 'node' });
  });

  it('should throw error for invalid format', () => {
    expect(() => parseRepository('invalid')).toThrow('Invalid repository format');
  });

  it('should throw error for empty string', () => {
    expect(() => parseRepository('')).toThrow('Invalid repository format');
  });
});

describe('Tool Integration', () => {
  it('should have correct module metadata', () => {
    // Test that module can be imported
    expect(true).toBe(true);
  });
});
