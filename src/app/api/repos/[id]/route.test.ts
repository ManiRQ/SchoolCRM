import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const dbPath = path.join(os.tmpdir(), `repo-dashboard-test-id-${process.pid}-${Date.now()}.db`);
process.env.DATABASE_URL = `file:${dbPath}`;
process.env.GITHUB_TOKEN = 'test-token';

const migrationSql = fs.readFileSync(
  path.resolve(__dirname, '../../../../../drizzle/0000_great_jackal.sql'),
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

const { DELETE } = await import('./route');
const { db, schema } = await import('@/db');

beforeEach(async () => {
  await db.delete(schema.trackedRepos);
});

describe('DELETE /api/repos/:id', () => {
  it('removes a tracked repo and it no longer appears afterwards', async () => {
    const [created] = await db
      .insert(schema.trackedRepos)
      .values({ owner: 'vercel', name: 'next.js' })
      .returning();

    const res = await DELETE(
      new Request('http://localhost/api/repos/1', { method: 'DELETE' }) as never,
      {
        params: Promise.resolve({ id: String(created!.id) }),
      }
    );

    expect(res.status).toBe(200);
    const remaining = await db.select().from(schema.trackedRepos);
    expect(remaining).toHaveLength(0);
  });

  it('returns 404 for a repo id that does not exist', async () => {
    const res = await DELETE(
      new Request('http://localhost/api/repos/999', { method: 'DELETE' }) as never,
      {
        params: Promise.resolve({ id: '999' }),
      }
    );

    expect(res.status).toBe(404);
  });

  it('rejects a non-numeric id with 400', async () => {
    const res = await DELETE(
      new Request('http://localhost/api/repos/abc', { method: 'DELETE' }) as never,
      {
        params: Promise.resolve({ id: 'abc' }),
      }
    );

    expect(res.status).toBe(400);
  });
});
