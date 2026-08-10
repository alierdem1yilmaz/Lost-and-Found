export default function BrowseLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-2 h-7 w-72 animate-pulse rounded bg-gray-200" />
      <div className="mb-6 h-4 w-40 animate-pulse rounded bg-gray-100" />
      <div className="mb-6 h-16 animate-pulse rounded-2xl bg-gray-100" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded-2xl bg-gray-100" />
        ))}
      </div>
    </div>
  );
}
