export default function BrowseLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 h-6 w-64 animate-pulse rounded bg-gray-200" />
      <div className="mb-6 h-16 animate-pulse rounded-lg bg-gray-200" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded-lg bg-gray-200" />
        ))}
      </div>
    </div>
  );
}
