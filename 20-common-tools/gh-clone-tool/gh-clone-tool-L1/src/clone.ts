import { Octokit } from '@octokit/rest';
import { simpleGit } from 'simple-git';
import { resolve, basename } from 'path';
import { existsSync } from 'fs';

interface CloneOptions {
  dir?: string;
  branch?: string;
  token?: string;
}

/**
 * Parse repository identifier into owner and repo
 */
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

  throw new Error('Invalid repository format. Use "owner/repo" or full GitHub URL');
}

/**
 * Validate repository exists on GitHub
 */
async function validateRepository(owner: string, repo: string, token?: string): Promise<boolean> {
  const octokit = new Octokit({ auth: token || process.env.GITHUB_TOKEN });

  try {
    await octokit.repos.get({ owner, repo });
    return true;
  } catch (error: any) {
    if (error.status === 404) {
      throw new Error(`Repository ${owner}/${repo} not found`);
    }
    if (error.status === 401) {
      throw new Error('Authentication failed. Provide a valid GitHub token');
    }
    throw error;
  }
}

/**
 * Clone a GitHub repository
 */
export async function cloneRepository(
  repository: string,
  options: CloneOptions = {}
): Promise<void> {
  const { owner, repo } = parseRepository(repository);
  const token = options.token || process.env.GITHUB_TOKEN;

  console.log(`🔍 Validating repository ${owner}/${repo}...`);
  await validateRepository(owner, repo, token);

  // Determine clone URL and target directory
  const cloneUrl = token
    ? `https://${token}@github.com/${owner}/${repo}.git`
    : `https://github.com/${owner}/${repo}.git`;

  const targetDir = options.dir || resolve(process.cwd(), repo);

  // Check if directory already exists
  if (existsSync(targetDir)) {
    throw new Error(`Directory ${targetDir} already exists`);
  }

  console.log(`📦 Cloning ${owner}/${repo} to ${targetDir}...`);

  const git = simpleGit();

  try {
    const cloneOptions: string[] = [];
    if (options.branch) {
      cloneOptions.push('--branch', options.branch);
    }

    await git.clone(cloneUrl, targetDir, cloneOptions);
    console.log(`✅ Successfully cloned ${owner}/${repo}`);
    console.log(`📁 Location: ${targetDir}`);
  } catch (error: any) {
    throw new Error(`Failed to clone repository: ${error.message}`);
  }
}
