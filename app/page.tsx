import Link from "next/link";
import { BasketIcon } from "@/components/icons";

export default function Home() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white">
        <BasketIcon className="h-7 w-7" strokeWidth={2} />
      </span>
      <h1 className="text-4xl font-semibold tracking-tight text-gray-900 sm:text-5xl">
        Campus Lost &amp; Found
      </h1>
      <p className="mt-4 max-w-xl text-gray-500">
        Lost something on campus? Found something that isn&apos;t yours? Report it here and
        connect with the campus community to get it back to its owner.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/browse"
          className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
        >
          Browse Items
        </Link>
        <Link
          href="/report"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          Report Item
        </Link>
      </div>
    </div>
  );
}
