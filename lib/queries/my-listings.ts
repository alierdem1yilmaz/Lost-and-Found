import { createClient } from "@/lib/supabase/server";
import type { Claim, ClaimantInfo, Item } from "@/lib/types";

export type ListingWithClaims = Item & { claims: Claim[] };

export async function getMyListings(userId: string): Promise<ListingWithClaims[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("items")
    .select("*, claims(*)")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as ListingWithClaims[];
}

export async function getClaimantInfo(claimId: string): Promise<ClaimantInfo | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_claimant_info", { p_claim_id: claimId });
  if (error) throw error;
  return data?.[0] ?? null;
}
