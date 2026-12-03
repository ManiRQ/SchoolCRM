'use client';

import { AddRepoForm } from '@/components/add-repo-form';
import { RepoCard } from '@/components/repo-card';
import { useTrackedRepos } from '@/hooks/use-tracked-repos';
import type { TrackedRepoWithCounts } from '@/lib/dashboard';

interface DashboardProps {
  initialRepos: TrackedRepoWithCounts[];
}

export function Dashboard({ initialRepos }: DashboardProps) {
  const { repos, isRefreshing, refreshError, removingId, refresh, addRepo, removeRepo } =
    useTrackedRepos(initialRepos);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-foreground font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-tight">
          Repo dashboard
        </h1>
        <p className="text-muted-foreground text-sm">
          Track open pull requests and issues across your GitHub repositories.
        </p>
      </header>

      <section
        aria-labelledby="add-repo-heading"
        className="border-border bg-card rounded-lg border p-5"
      >
        <h2 id="add-repo-heading" className="sr-only">
          Add a repository
        </h2>
        <AddRepoForm onAdd={addRepo} />
      </section>

      <section aria-labelledby="tracked-repos-heading" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="tracked-repos-heading" className="text-muted-foreground text-sm font-medium">
            Tracked repositories
          </h2>
          <button
            type="button"
            onClick={refresh}
            disabled={isRefreshing}
            className="border-border text-foreground hover:border-ring rounded-md border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"
          >
            {isRefreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>

        {refreshError ? (
          <p role="alert" className="text-destructive text-sm">
            {refreshError}
          </p>
        ) : null}

        {repos.length === 0 ? (
          <div className="border-border rounded-lg border border-dashed p-8 text-center">
            <p className="text-muted-foreground text-sm">
              No repositories tracked yet. Add one above using its owner and name, e.g.
              &quot;vercel&quot; and &quot;next.js&quot;.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {repos.map((repo) => (
              <RepoCard
                key={repo.id}
                repo={repo}
                isRemoving={removingId === repo.id}
                onRemove={removeRepo}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
