import { NextRequest, NextResponse } from 'next/server';
import { removeTrackedRepo } from '@/services/tracked-repo.service';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const repoId = Number(id);

  if (!Number.isInteger(repoId) || repoId <= 0) {
    return NextResponse.json({ error: 'Invalid repo id.' }, { status: 400 });
  }

  const deleted = await removeTrackedRepo(repoId);

  if (!deleted) {
    return NextResponse.json({ error: 'Tracked repo not found.' }, { status: 404 });
  }

  return NextResponse.json({ repo: deleted });
}
