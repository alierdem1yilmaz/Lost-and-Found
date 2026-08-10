import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ListingCard } from "./listing-card";
import type { Claim, Item } from "@/types/database";

export type ClaimWithClaimant = Claim & {
  claimant: { id: string; name: string | null; email: string } | null;
};

export type ItemWithClaims = Item & { claims: ClaimWithClaimant[] };

export default async function MyListingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirectTo=/my-listings");
  }

  const { data: items, error } = await supabase
    .from("items")
    .select("*, claims(*, claimant:profiles(id, name, email))")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  const listings = (items ?? []) as unknown as ItemWithClaims[];

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">My Listings</h1>
          <p className="mt-1 text-sm text-black/60 dark:text-white/60">
            Manage your lost or found items, review claims, and update their
            status.
          </p>
        </div>
        <Link
          href="/report"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          + Report New Item
        </Link>
      </div>

      {error && (
        <p className="mt-6 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          Failed to load your listings: {error.message}
        </p>
      )}

      {!error && listings.length === 0 && (
        <p className="mt-10 text-center text-sm text-black/50 dark:text-white/50">
          You haven&apos;t reported any items yet.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-4">
        {listings.map((item) => (
          <ListingCard key={item.id} item={item} />
        ))}
      </div>
    </main>
  );
}
