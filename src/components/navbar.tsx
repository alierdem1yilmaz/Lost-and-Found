import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "./logout-button";

export async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let name: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("name")
      .eq("id", user.id)
      .maybeSingle();
    name = profile?.name ?? null;
  }

  return (
    <header className="border-b border-black/10 dark:border-white/10">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span aria-hidden>🎒</span>
          Campus Lost &amp; Found
        </Link>

        <nav className="flex flex-wrap items-center gap-2 text-sm">
          <Link
            href="/browse"
            className="rounded-md px-3 py-1.5 font-medium transition hover:bg-black/5 dark:hover:bg-white/10"
          >
            Browse Items
          </Link>
          <Link
            href="/report"
            className="rounded-md px-3 py-1.5 font-medium transition hover:bg-black/5 dark:hover:bg-white/10"
          >
            Report Item
          </Link>
          {user && (
            <Link
              href="/my-listings"
              className="rounded-md px-3 py-1.5 font-medium transition hover:bg-black/5 dark:hover:bg-white/10"
            >
              My Listings
            </Link>
          )}

          {user ? (
            <div className="ml-2 flex items-center gap-3 border-l border-black/10 pl-3 dark:border-white/10">
              <div className="text-right leading-tight">
                <div className="font-medium">{name || "Unnamed User"}</div>
                <div className="text-xs text-black/50 dark:text-white/50">
                  {user.email}
                </div>
              </div>
              <LogoutButton />
            </div>
          ) : (
            <Link
              href="/login"
              className="ml-2 rounded-md bg-blue-600 px-3 py-1.5 font-medium text-white transition hover:bg-blue-700"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
