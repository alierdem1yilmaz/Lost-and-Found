"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function Navbar({ userEmail }: { userEmail: string | null }) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/browse");
    router.refresh();
  }

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/browse" className="font-semibold text-gray-900">
          Campus Lost &amp; Found
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          <Link href="/browse" className="text-gray-600 hover:text-gray-900">
            Browse
          </Link>
          {userEmail && (
            <Link href="/sent-claims" className="text-gray-600 hover:text-gray-900">
              Sent Claims
            </Link>
          )}

          {userEmail ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-gray-500 sm:inline">{userEmail}</span>
              <button
                onClick={handleLogout}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-gray-700 hover:bg-gray-50"
              >
                Log out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-gray-900 px-3 py-1.5 text-white hover:bg-gray-800"
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
