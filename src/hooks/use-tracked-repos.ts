'use client';

import { useCallback, useState } from 'react';
import type { TrackedRepoWithCounts } from '@/lib/dashboard';

interface AddRepoResult {
  ok: boolean;
  error?: string;
}

export function useTrackedRepos(initialRepos: TrackedRepoWithCounts[]) {
  const [repos, setRepos] = useState(initialRepos);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    setRefreshError(null);
    try {
      const res = await fetch('/api/repos');
      if (!res.ok) throw new Error('Failed to refresh repos.');
      const data = (await res.json()) as { repos: TrackedRepoWithCounts[] };
      setRepos(data.repos);
    } catch {
      setRefreshError(
        'Could not refresh from GitHub. Your last known counts are still shown below.'
      );
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const addRepo = useCallback(
    async (owner: string, name: string): Promise<AddRepoResult> => {
      const res = await fetch('/api/repos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner, name }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        return { ok: false, error: data?.error ?? 'Failed to add repository.' };
      }

      await refresh();
      return { ok: true };
    },
    [refresh]
  );

  const removeRepo = useCallback(async (id: number) => {
    setRemovingId(id);
    try {
      const res = await fetch(`/api/repos/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setRepos((current) => current.filter((repo) => repo.id !== id));
      }
    } finally {
      setRemovingId(null);
    }
  }, []);

  return { repos, isRefreshing, refreshError, removingId, refresh, addRepo, removeRepo };
}
