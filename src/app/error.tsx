'use client';

import { useEffect } from 'react';

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-4 px-4 py-10 text-center">
      <h1 className="text-foreground font-[family-name:var(--font-heading)] text-xl font-semibold">
        Something went wrong
      </h1>
      <p role="alert" className="text-muted-foreground text-sm">
        The dashboard could not load. This is usually a GitHub API or token issue.
      </p>
      <button
        type="button"
        onClick={retry}
        className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium"
      >
        Try again
      </button>
    </div>
  );
}
