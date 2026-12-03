'use client';

import { useState, type FormEvent } from 'react';

interface AddRepoFormProps {
  onAdd: (owner: string, name: string) => Promise<{ ok: boolean; error?: string }>;
}

export function AddRepoForm({ onAdd }: AddRepoFormProps) {
  const [owner, setOwner] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await onAdd(owner.trim(), name.trim());

    setIsSubmitting(false);
    if (result.ok) {
      setOwner('');
      setName('');
    } else {
      setError(result.error ?? 'Failed to add repository.');
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
      aria-label="Track a new repository"
    >
      <div className="flex flex-1 flex-col gap-1">
        <label htmlFor="owner" className="text-foreground text-sm font-medium">
          Owner <span aria-hidden="true">*</span>
        </label>
        <input
          id="owner"
          name="owner"
          type="text"
          required
          autoComplete="off"
          placeholder="e.g. vercel"
          value={owner}
          onChange={(event) => setOwner(event.target.value)}
          className="border-border bg-background text-foreground focus-visible:outline-ring rounded-md border px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1">
        <label htmlFor="name" className="text-foreground text-sm font-medium">
          Repository <span aria-hidden="true">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          autoComplete="off"
          placeholder="e.g. next.js"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="border-border bg-background text-foreground focus-visible:outline-ring rounded-md border px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2"
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
      >
        {isSubmitting ? 'Adding…' : 'Add repository'}
      </button>
      {error ? (
        <p role="alert" className="text-destructive text-sm sm:basis-full">
          {error}
        </p>
      ) : null}
    </form>
  );
}
