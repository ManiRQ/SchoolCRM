import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

// Point the app's DB singleton at a throwaway file before any app module is
// imported, so tests never touch the real dev.db.
const dbPath = path.join(os.tmpdir(), `repo-dashboard-test-${process.pid}-${Date.now()}.db`);
process.env.DATABASE_URL = `file:${dbPath}`;
process.env.GITHUB_TOKEN = 'test-token';

const migrationSql = fs.readFileSync(
  path.resolve(__dirname, '../../../../drizzle/0000_great_jackal.sql'),
  'utf-8'
);

beforeAll(() => {
  const setup = new Database(dbPath);
  for (const statement of migrationSql.split('--> statement-breakpoint')) {
    if (statement.trim()) setup.exec(statement);
  }
  setup.close();
});

afterAll(() => {
  fs.rmSync(dbPath, { force: true });
  fs.rmSync(`${dbPath}-wal`, { force: true });
  fs.rmSync(`${dbPath}-shm`, { force: true });
});

const { GET, POST } = await import('./route');
const { db, schema } = await import('@/db');

beforeEach(async () => {
  await db.delete(schema.trackedRepos);
});

function githubFetchMock(
  options: { repoExists?: boolean; prCount?: number; issueCount?: number } = {}
) {
  const { repoExists = true, prCount = 2, issueCount = 5 } = options;

  return vi.fn(async (input: string | URL | Request) => {
    const url = input.toString();

    if (url.includes('/search/issues')) {
      const total = url.includes('is%3Apr') || url.includes('is:pr') ? prCount : issueCount;
      return new Response(JSON.stringify({ total_count: total }), { status: 200 });
    }

    // GET /repos/:owner/:name existence check
    return new Response(JSON.stringify({}), { status: repoExists ? 200 : 404 });
  });
}

describe('GET /api/repos', () => {
  it('returns an empty list when nothing is tracked', async () => {
    vi.stubGlobal('fetch', githubFetchMock());

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.repos).toEqual([]);
    vi.unstubAllGlobals();
  });

  it('returns tracked repos with live open PR and issue counts', async () => {
    vi.stubGlobal('fetch', githubFetchMock({ prCount: 3, issueCount: 7 }));
    await db.insert(schema.trackedRepos).values({ owner: 'vercel', name: 'next.js' });

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.repos).toHaveLength(1);
    expect(data.repos[0]).toMatchObject({
      owner: 'vercel',
      name: 'next.js',
      openPullRequests: 3,
      openIssues: 7,
      error: null,
    });
    vi.unstubAllGlobals();
  });

  it('reports a per-repo error instead of failing the whole response when GitHub errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('rate limited', { status: 403 }))
    );
    await db.insert(schema.trackedRepos).values({ owner: 'vercel', name: 'next.js' });

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.repos[0].openPullRequests).toBeNull();
    expect(data.repos[0].error).toBeTruthy();
    vi.unstubAllGlobals();
  });
});

describe('POST /api/repos', () => {
  it('rejects a missing field with a 400 and field errors', async () => {
    const res = await POST(
      new Request('http://localhost/api/repos', {
        method: 'POST',
        body: JSON.stringify({ owner: 'vercel' }),
      }) as never
    );
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.fieldErrors.name).toBeDefined();
  });

  it('rejects a repo that does not exist on GitHub with a 404', async () => {
    vi.stubGlobal('fetch', githubFetchMock({ repoExists: false }));

    const res = await POST(
      new Request('http://localhost/api/repos', {
        method: 'POST',
        body: JSON.stringify({ owner: 'nobody', name: 'ghost-repo' }),
      }) as never
    );

    expect(res.status).toBe(404);
    vi.unstubAllGlobals();
  });

  it('tracks a valid repo and persists it', async () => {
    vi.stubGlobal('fetch', githubFetchMock());

    const res = await POST(
      new Request('http://localhost/api/repos', {
        method: 'POST',
        body: JSON.stringify({ owner: 'vercel', name: 'next.js' }),
      }) as never
    );
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.repo).toMatchObject({ owner: 'vercel', name: 'next.js' });

    const stored = await db.select().from(schema.trackedRepos);
    expect(stored).toHaveLength(1);
    vi.unstubAllGlobals();
  });

  it('rejects tracking the same repo twice with a 409', async () => {
    vi.stubGlobal('fetch', githubFetchMock());
    await db.insert(schema.trackedRepos).values({ owner: 'vercel', name: 'next.js' });

    const res = await POST(
      new Request('http://localhost/api/repos', {
        method: 'POST',
        body: JSON.stringify({ owner: 'vercel', name: 'next.js' }),
      }) as never
    );

    expect(res.status).toBe(409);
    vi.unstubAllGlobals();
  });
});
