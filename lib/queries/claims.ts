import { createClient } from "@/lib/supabase/server";
import type { Claim, Item, OwnerContact } from "@/lib/types";

export type SentClaim = Claim & { item: Item };

export async function getMyClaims(userId: string): Promise<SentClaim[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("claims")
    .select("*, item:items(*)")
    .eq("claimant_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as SentClaim[];
}

export async function getOwnerContact(itemId: string): Promise<OwnerContact | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_owner_contact", { p_item_id: itemId });
  if (error) throw error;
  return data?.[0] ?? null;
}
