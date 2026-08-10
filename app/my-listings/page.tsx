import Link from "next/link";
import { redirect } from "next/navigation";
import { ListingCard } from "./listing-card";
import { getClaimantInfo, getMyListings } from "@/lib/queries/my-listings";
import { createClient } from "@/lib/supabase/server";
import type { Claim, ClaimantInfo, Item } from "@/lib/types";

export type ClaimWithClaimant = Claim & { claimant: ClaimantInfo | null };
export type ItemWithClaims = Item & { claims: ClaimWithClaimant[] };

export default async function MyListingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirectTo=/my-listings");

  const listings = await getMyListings(user.id);

  const listingsWithClaimants: ItemWithClaims[] = await Promise.all(
    listings.map(async (item) => ({
      ...item,
      claims: await Promise.all(
        item.claims.map(async (claim) => ({
          ...claim,
          claimant: await getClaimantInfo(claim.id),
        }))
      ),
    }))
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">My Listings</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your lost or found items, review claims, and update their status.
          </p>
        </div>
        <Link
          href="/report"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          + Report New Item
        </Link>
      </div>

      {listingsWithClaimants.length === 0 ? (
        <p className="mt-16 py-4 text-center text-gray-500">
          You haven&apos;t reported any items yet.
        </p>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {listingsWithClaimants.map((item) => (
            <ListingCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
