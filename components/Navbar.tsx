"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BasketIcon } from "@/components/icons";

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`rounded-md px-2 py-1 transition-colors ${
        active ? "font-medium text-gray-900" : "text-gray-500 hover:text-gray-900"
      }`}
    >
      {children}
    </Link>
  );
}

export function Navbar({
  userEmail,
  userName,
}: {
  userEmail: string | null;
  userName: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/browse");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-gray-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <BasketIcon className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
          <span className="hidden sm:inline">Campus Lost &amp; Found</span>
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          <NavLink href="/browse" active={pathname === "/browse"}>
            Browse
          </NavLink>
          <NavLink href="/report" active={pathname === "/report"}>
            Report Item
          </NavLink>
          {userEmail && (
            <>
              <NavLink href="/my-listings" active={pathname === "/my-listings"}>
                My Listings
              </NavLink>
              <NavLink href="/sent-claims" active={pathname === "/sent-claims"}>
                Sent Claims
              </NavLink>
            </>
          )}

          {userEmail ? (
            <div className="flex items-center gap-3 border-l border-gray-200 pl-4">
              <span className="hidden text-right leading-tight sm:block">
                <span className="block font-medium text-gray-900">{userName || "Unnamed User"}</span>
                <span className="block text-xs text-gray-400">{userEmail}</span>
              </span>
              <button
                onClick={handleLogout}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-gray-700 transition-colors hover:bg-gray-50"
              >
                Log out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-blue-600 px-3.5 py-1.5 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
