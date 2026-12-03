import { getRepoCounts } from '@/lib/github';
import { listTrackedRepos } from '@/services/tracked-repo.service';
import type { TrackedRepo } from '@/db/schema';

export interface TrackedRepoWithCounts extends TrackedRepo {
  openPullRequests: number | null;
  openIssues: number | null;
  error: string | null;
}

/** Tracked repos joined with live open PR/issue counts from GitHub. */
export async function getDashboardRepos(): Promise<TrackedRepoWithCounts[]> {
  const repos = await listTrackedRepos();

  return Promise.all(
    repos.map(async (repo): Promise<TrackedRepoWithCounts> => {
      try {
        const counts = await getRepoCounts(repo.owner, repo.name);
        return { ...repo, ...counts, error: null };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to load counts from GitHub.';
        return { ...repo, openPullRequests: null, openIssues: null, error: message };
      }
    })
  );
}
