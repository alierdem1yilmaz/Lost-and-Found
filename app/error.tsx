"use client";

import { ExclamationTriangleIcon } from "@/components/icons";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
        <ExclamationTriangleIcon className="h-6 w-6" />
      </div>
      <h1 className="mb-2 text-xl font-semibold text-gray-900">Something went wrong</h1>
      <p className="mb-6 text-sm text-gray-500">
        {error.message.includes("PGRST205")
          ? "The database isn't set up yet — run supabase/schema.sql in the Supabase SQL editor."
          : "Please try again in a moment."}
      </p>
      <button
        onClick={reset}
        className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-gray-800"
      >
        Try again
      </button>
    </div>
  );
}
