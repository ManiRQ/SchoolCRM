'use client';

import type { TrackedRepoWithCounts } from '@/lib/dashboard';

interface RepoCardProps {
  repo: TrackedRepoWithCounts;
  isRemoving: boolean;
  onRemove: (id: number) => void;
}

function CountStat({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="bg-muted flex flex-col gap-1 rounded-md px-4 py-3">
      <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
        {label}
      </span>
      <span className="text-foreground font-[family-name:var(--font-heading)] text-2xl font-semibold tabular-nums">
        {value ?? '—'}
      </span>
    </div>
  );
}

export function RepoCard({ repo, isRemoving, onRemove }: RepoCardProps) {
  return (
    <li className="border-border bg-card flex flex-col gap-4 rounded-lg border p-5 transition-opacity">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-xs">{repo.owner}</p>
          <h2 className="text-card-foreground font-[family-name:var(--font-heading)] text-lg font-semibold">
            {repo.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onRemove(repo.id)}
          disabled={isRemoving}
          aria-label={`Stop tracking ${repo.owner}/${repo.name}`}
          className="border-border text-muted-foreground hover:border-destructive hover:text-destructive rounded-md border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"
        >
          {isRemoving ? 'Removing…' : 'Remove'}
        </button>
      </div>

      {repo.error ? (
        <p role="alert" className="text-destructive text-sm">
          {repo.error}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <CountStat label="Open pull requests" value={repo.openPullRequests} />
          <CountStat label="Open issues" value={repo.openIssues} />
        </div>
      )}
    </li>
  );
}
