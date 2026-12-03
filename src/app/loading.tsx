export default function Loading() {
  return (
    <div
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10"
      role="status"
      aria-label="Loading dashboard"
    >
      <div className="bg-muted h-8 w-48 animate-pulse rounded-md" />
      <div className="bg-muted h-24 animate-pulse rounded-lg" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="bg-muted h-32 animate-pulse rounded-lg" />
        <div className="bg-muted h-32 animate-pulse rounded-lg" />
      </div>
    </div>
  );
}
