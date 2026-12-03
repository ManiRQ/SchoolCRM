import 'dotenv/config';

const GITHUB_API_BASE = 'https://api.github.com';

export class GitHubApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'GitHubApiError';
  }
}

function getToken(): string {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error('GITHUB_TOKEN environment variable is not set.');
  }
  return token;
}

function authHeaders(): HeadersInit {
  return {
    Authorization: `Bearer ${getToken()}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

/** Confirms a repo exists (and is visible with this token) before tracking it. */
export async function verifyRepoExists(owner: string, name: string): Promise<void> {
  const res = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${name}`, {
    headers: authHeaders(),
  });

  if (res.status === 404) {
    throw new GitHubApiError(`Repository "${owner}/${name}" was not found on GitHub.`, 404);
  }
  if (!res.ok) {
    throw new GitHubApiError(
      `GitHub API error while checking repository: ${res.status}`,
      res.status
    );
  }
}

export interface RepoCounts {
  openPullRequests: number;
  openIssues: number;
}

async function countSearchResults(query: string): Promise<number> {
  const url = `${GITHUB_API_BASE}/search/issues?q=${encodeURIComponent(query)}&per_page=1`;
  const res = await fetch(url, { headers: authHeaders() });

  if (!res.ok) {
    throw new GitHubApiError(`GitHub search API error: ${res.status}`, res.status);
  }

  const data = (await res.json()) as { total_count: number };
  return data.total_count;
}

/**
 * Open PR and open issue counts for a repo. GitHub's repo-level
 * `open_issues_count` lumps PRs in with issues, so the Search API is used
 * to get the two numbers apart (`type:pr` vs `type:issue`).
 */
export async function getRepoCounts(owner: string, name: string): Promise<RepoCounts> {
  const repoQualifier = `repo:${owner}/${name}`;
  const [openPullRequests, openIssues] = await Promise.all([
    countSearchResults(`${repoQualifier} is:pr is:open`),
    countSearchResults(`${repoQualifier} is:issue is:open`),
  ]);

  return { openPullRequests, openIssues };
}
