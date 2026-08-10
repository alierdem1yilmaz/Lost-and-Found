import Link from "next/link";
import { PhotoIcon } from "@/components/icons";

export default function ItemNotFound() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-20 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
        <PhotoIcon className="h-6 w-6" />
      </div>
      <h1 className="mb-2 text-xl font-semibold text-gray-900">Item not found</h1>
      <p className="mb-6 text-gray-500">This listing may have been removed.</p>
      <Link href="/browse" className="font-medium text-blue-600 hover:underline">
        Back to Browse
      </Link>
    </div>
  );
}
