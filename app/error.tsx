"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="mb-2 text-xl font-semibold text-gray-900">Something went wrong</h1>
      <p className="mb-6 text-sm text-gray-500">
        {error.message.includes("PGRST205")
          ? "The database isn't set up yet — run supabase/schema.sql in the Supabase SQL editor."
          : "Please try again in a moment."}
      </p>
      <button
        onClick={reset}
        className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
      >
        Try again
      </button>
    </div>
  );
}
