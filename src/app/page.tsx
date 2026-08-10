import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 px-4 py-20 text-center">
      <h1 className="text-4xl font-bold sm:text-5xl">
        Campus Lost &amp; Found
      </h1>
      <p className="max-w-xl text-black/60 dark:text-white/60">
        Lost something on campus? Found something that isn&apos;t yours?
        Report it here and connect with the campus community to get it back
        to its owner.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/browse"
          className="rounded-md border border-black/15 px-5 py-2.5 text-sm font-medium transition hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
        >
          Browse Items
        </Link>
        <Link
          href="/report"
          className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Report Item
        </Link>
      </div>
    </main>
  );
}
