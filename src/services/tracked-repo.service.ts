import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';

export interface AddTrackedRepoInput {
  owner: string;
  name: string;
}

export class DuplicateRepoError extends Error {
  constructor(owner: string, name: string) {
    super(`"${owner}/${name}" is already tracked.`);
    this.name = 'DuplicateRepoError';
  }
}

export async function listTrackedRepos() {
  return db.select().from(schema.trackedRepos).orderBy(schema.trackedRepos.createdAt);
}

export async function addTrackedRepo(input: AddTrackedRepoInput) {
  try {
    const [created] = await db
      .insert(schema.trackedRepos)
      .values({ owner: input.owner, name: input.name })
      .returning();
    return created;
  } catch (error) {
    if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
      throw new DuplicateRepoError(input.owner, input.name);
    }
    throw error;
  }
}

export async function removeTrackedRepo(id: number) {
  const [deleted] = await db
    .delete(schema.trackedRepos)
    .where(eq(schema.trackedRepos.id, id))
    .returning();
  return deleted;
}
