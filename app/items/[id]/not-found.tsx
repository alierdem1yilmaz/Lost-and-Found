import Link from "next/link";

export default function ItemNotFound() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 text-center">
      <h1 className="mb-2 text-xl font-semibold text-gray-900">Item not found</h1>
      <p className="mb-6 text-gray-500">This listing may have been removed.</p>
      <Link href="/browse" className="text-blue-600 hover:underline">
        Back to Browse
      </Link>
    </div>
  );
}
