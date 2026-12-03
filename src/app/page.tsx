import { Dashboard } from '@/components/dashboard';
import { getDashboardRepos } from '@/lib/dashboard';

// Tracked repos and their counts change outside of any build, so this page
// must always render fresh from the database/GitHub instead of being
// prerendered once at build time.
export const dynamic = 'force-dynamic';

export default async function Home() {
  const repos = await getDashboardRepos();
  return <Dashboard initialRepos={repos} />;
}
