/**
 * Code Reviewer Tests
 *
 * Tests AI-powered code review with 20+ rules
 */

import { CodeReviewer } from '../../src/engines/code-reviewer'; // TODO: Check if this import is used
import { Octokit } from 'octokit';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('CodeReviewer', () => {
  let reviewer: CodeReviewer;
  let mockOctokit: jest.Mocked<Octokit>;

  beforeEach(() => {
    reviewer = new CodeReviewer();
    mockOctokit = {
      rest: {
        pulls: {
          get: jest.fn(),
          listFiles: jest.fn(),
        },
        repos: {
          getContent: jest.fn(),
        },
      },
    } as any;
  });

  describe('Security Issues', () => {
    it('should detect hardcoded API keys', async () => {
      const codeWithApiKey = `
const config = {
  apiKey: "sk_live_1234567890abcdefghij1234567890",
  api_key: "live_abcdefghijklmnopqrstuvwxyz123"
};
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: {
          head: { sha: 'abc123' },
        },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [
          {
            filename: 'config.ts',
            status: 'modified',
            patch: '+apiKey: "sk_live..."',
          },
        ],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithApiKey).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const apiKeyIssue = issues.find(i => i.message.includes('API key'));
      expect(apiKeyIssue).toBeDefined();
      expect(apiKeyIssue?.severity).toBe('critical');
      expect(apiKeyIssue?.type).toBe('security');
      expect(apiKeyIssue?.fixable).toBe(false);
      expect(apiKeyIssue?.suggestion).toContain('environment variables');
    });

    it('should detect hardcoded passwords', async () => {
      const codeWithPassword = `
const auth = {
  password: "SuperSecret123!",
  passwd: "AnotherPassword456"
};
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'auth.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithPassword).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const passwordIssue = issues.find(i => i.message.includes('password'));
      expect(passwordIssue).toBeDefined();
      expect(passwordIssue?.severity).toBe('critical');
      expect(passwordIssue?.suggestion).toContain('secure credential');
    });

    it('should detect SQL injection risks', async () => {
      const codeWithSQLInjection = `
const result = await db.query(\`SELECT * FROM users WHERE id = \${userId}\`);
const data = await conn.query("SELECT * FROM posts WHERE author = ${name}");
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'database.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithSQLInjection).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const sqlInjectionIssue = issues.find(i => i.message.includes('SQL injection'));
      expect(sqlInjectionIssue).toBeDefined();
      expect(sqlInjectionIssue?.severity).toBe('high');
      expect(sqlInjectionIssue?.suggestion).toContain('parameterized queries');
    });

    it('should detect eval usage', async () => {
      const codeWithEval = `
const result = eval("2 + 2");
eval(userInput);
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'utils.js', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithEval).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const evalIssue = issues.find(i => i.message.includes('eval'));
      expect(evalIssue).toBeDefined();
      expect(evalIssue?.severity).toBe('high');
    });
  });

  describe('Linting Issues', () => {
    it('should detect console.log statements', async () => {
      const codeWithConsole = `
// eslint-disable-next-line no-console$'
'console.log("Debug info");
// eslint-disable-next-line no-console$'
'console.debug("More debug");
// eslint-disable-next-line no-console$'
'console.info("Info");
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'app.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithConsole).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const consoleIssues = issues.filter(i => i.message.includes('console.log'));
      expect(consoleIssues.length).toBeGreaterThan(0);
      expect(consoleIssues[0].severity).toBe('low');
      expect(consoleIssues[0].fixable).toBe(true);
    });

    it('should detect debugger statements', async () => {
      const codeWithDebugger = `
function test() {
  return true;
}
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'test.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithDebugger).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const debuggerIssue = issues.find(i => i.message.includes('debugger'));
      expect(debuggerIssue).toBeDefined();
      expect(debuggerIssue?.severity).toBe('medium');
      expect(debuggerIssue?.fixable).toBe(true);
    });

    it('should detect var usage', async () => {
      const codeWithVar = `
var oldStyle = true;
var count = 0;
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'legacy.js', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithVar).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const varIssue = issues.find(i => i.message.includes('const/let'));
      expect(varIssue).toBeDefined();
      expect(varIssue?.fixable).toBe(true);
    });

    it('should detect incomplete TODO comments', async () => {
      const codeWithTodo = `
// TODO
// TODO fix this later
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'app.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithTodo).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const todoIssue = issues.find(i => i.message.includes('TODO'));
      expect(todoIssue).toBeDefined();
    });
  });

  describe('Performance Issues', () => {
    it('should detect triple nested loops', async () => {
      const codeWithNestedLoops = `
for (let i = 0; i < n; i++) {
  for (let j = 0; j < m; j++) {
    for (let k = 0; k < p; k++) {
      matrix[i][j][k] = 0;
    }
  }
}
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'algorithm.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithNestedLoops).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const nestedLoopIssue = issues.find(i => i.message.includes('nested loop'));
      expect(nestedLoopIssue).toBeDefined();
      expect(nestedLoopIssue?.severity).toBe('medium');
    });

    it('should detect synchronous file operations', async () => {
      const codeWithSyncOps = `
const fs = require('fs');
const data = fs.readFileSync('file.txt', 'utf8');
fs.writeFileSync('output.txt', data);
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'fileops.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithSyncOps).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const syncOpIssues = issues.filter(i => i.message.includes('Synchronous file'));
      expect(syncOpIssues.length).toBeGreaterThan(0);
    });

    it('should detect inefficient array concat', async () => {
      const codeWithConcat = `
let result = [];
for (let item of items) {
  result = result.concat(item);
}
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'utils.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithConcat).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const concatIssue = issues.find(i => i.message.includes('concat'));
      expect(concatIssue).toBeDefined();
    });
  });

  describe('Best Practice Issues', () => {
    it('should detect missing error handling', async () => {
      const codeWithoutErrorHandling = `
async function fetchData() {
  const result = await api.getData();
  return result;
}
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'api.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithoutErrorHandling).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const errorHandlingIssue = issues.find(i => i.message.includes('error handling'));
      expect(errorHandlingIssue).toBeDefined();
    });

    it('should detect magic numbers', async () => {
      const codeWithMagicNumbers = `
if (user.age > 150) {
  return false;
}
const buffer = new Array(1024);
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'validation.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithMagicNumbers).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const magicNumberIssues = issues.filter(i => i.message.includes('Magic number'));
      expect(magicNumberIssues.length).toBeGreaterThan(0);
    });

    it('should detect loose equality', async () => {
      const codeWithLooseEquality = `
if (value == null) return;
if (count != 0) process();
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'comparison.js', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithLooseEquality).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const equalityIssues = issues.filter(i => i.message.includes('strict equality'));
      expect(equalityIssues.length).toBeGreaterThan(0);
      expect(equalityIssues[0].fixable).toBe(true);
    });
  });

  describe('TypeScript Specific Issues', () => {
    it('should detect any type usage', async () => {
      const codeWithAny = `
function process(data: any): any {
  return data;
}
const handler: any = () => {};
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'processor.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithAny).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const anyTypeIssues = issues.filter(i => i.message.includes('any type'));
      expect(anyTypeIssues.length).toBeGreaterThan(0);
      expect(anyTypeIssues[0].severity).toBe('medium');
    });

    it('should not detect any type in .js files', async () => {
      const codeWithAny = `
function process(data: any) {
  return data;
}
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'processor.js', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithAny).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const anyTypeIssues = issues.filter(i => i.message.includes('any type'));
      expect(anyTypeIssues.length).toBe(0);
    });
  });

  describe('React Specific Issues', () => {
    it('should detect missing key prop', async () => {
      const codeWithoutKey = `
function List({ items }) {
  return items.map(item => <div>{item.name}</div>);
}
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'List.tsx', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeWithoutKey).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const keyPropIssue = issues.find(i => i.message.includes('key prop'));
      expect(keyPropIssue).toBeDefined();
      expect(keyPropIssue?.severity).toBe('high');
    });

    it('should not detect key prop issue in non-React files', async () => {
      const code = `
const mapped = items.map(item => ({ name: item }));
      `.trim();

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'mapper.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(code).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const keyPropIssues = issues.filter(i => i.message.includes('key prop'));
      expect(keyPropIssues.length).toBe(0);
    });
  });

  describe('Multiple Files', () => {
    it('should review multiple files', async () => {
      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [
          { filename: 'file1.ts', status: 'modified' },
          { filename: 'file2.ts', status: 'modified' },
        ],
      } as any);

      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('console.log("test");').toString('base64'),
          },
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('debugger;').toString('base64'),
          },
        } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      expect(issues.length).toBe(2);
      expect(issues.some(i => i.file === 'file1.ts')).toBe(true);
      expect(issues.some(i => i.file === 'file2.ts')).toBe(true);
    });

    it('should skip deleted files', async () => {
      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [
          { filename: 'deleted.ts', status: 'removed' },
          { filename: 'modified.ts', status: 'modified' },
        ],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const x = 1;').toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      expect(issues.every(i => i.file !== 'deleted.ts')).toBe(true);
    });
  });

  describe('Statistics', () => {
    it('should calculate correct statistics', () => {
      const issues = [
        {
          file: 'a.ts',
          line: 1,
          type: 'security' as const,
          severity: 'critical' as const,
          message: 'Issue 1',
          fixable: false,
        },
        {
          file: 'a.ts',
          line: 2,
          type: 'linting' as const,
          severity: 'low' as const,
          message: 'Issue 2',
          fixable: true,
        },
        {
          file: 'b.ts',
          line: 1,
          type: 'security' as const,
          severity: 'high' as const,
          message: 'Issue 3',
          fixable: false,
        },
        {
          file: 'b.ts',
          line: 2,
          type: 'performance' as const,
          severity: 'medium' as const,
          message: 'Issue 4',
          fixable: true,
        },
      ];

      const stats = reviewer.getStats(issues);

      expect(stats.total).toBe(4);
      expect(stats.bySeverity.critical).toBe(1);
      expect(stats.bySeverity.high).toBe(1);
      expect(stats.bySeverity.medium).toBe(1);
      expect(stats.bySeverity.low).toBe(1);
      expect(stats.byType.security).toBe(2);
      expect(stats.byType.linting).toBe(1);
      expect(stats.byType.performance).toBe(1);
      expect(stats.fixable).toBe(2);
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      mockOctokit.rest.pulls.get.mockRejectedValue(new Error('API Error'));

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      expect(issues).toEqual([]);
    });

    it('should handle missing file content', async () => {
      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'file.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: [{ type: 'dir', name: 'file.ts' }], // Return directory instead of file
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      expect(issues).toEqual([]);
    });

    it('should handle file fetch errors', async () => {
      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'file.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockRejectedValue(new Error('Not found'));

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      expect(issues).toEqual([]);
    });
  });

  describe('Line Numbers', () => {
    it('should calculate correct line numbers', async () => {
      const codeMultiLine = `line 1
line 2
// eslint-disable-next-line no-console$'
'console.log("debug");
line 4`;

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { sha: 'abc123' } },
      } as any);

      mockOctokit.rest.pulls.listFiles.mockResolvedValue({
        data: [{ filename: 'test.ts', status: 'modified' }],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from(codeMultiLine).toString('base64'),
        },
      } as any);

      const issues = await reviewer.review(mockOctokit, 'owner', 'repo', 1);

      const consoleIssue = issues.find(i => i.message.includes('console.log'));
      expect(consoleIssue?.line).toBe(3);
    });
  });
});
