import { NextRequest, NextResponse } from 'next/server';
import { addRepoSchema } from '@/lib/validation';
import { verifyRepoExists, GitHubApiError } from '@/lib/github';
import { getDashboardRepos } from '@/lib/dashboard';
import { addTrackedRepo, DuplicateRepoError } from '@/services/tracked-repo.service';

export async function GET() {
  const repos = await getDashboardRepos();
  return NextResponse.json({ repos });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = addRepoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed.', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { owner, name } = parsed.data;

  try {
    await verifyRepoExists(owner, name);
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status === 404 ? 404 : 502 }
      );
    }
    return NextResponse.json({ error: 'Failed to reach GitHub.' }, { status: 502 });
  }

  try {
    const created = await addTrackedRepo({ owner, name });
    return NextResponse.json({ repo: created }, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateRepoError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}
