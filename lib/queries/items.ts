import { createClient } from "@/lib/supabase/server";
import { BROWSE_VISIBLE_STATUSES } from "@/lib/constants";
import type { BrowseFilters, Item } from "@/lib/types";

// PostgREST's .or() filter string uses "," and "()" as syntax separators —
// strip them from free-text user input before interpolating.
function sanitizeForFilter(value: string) {
  return value.replace(/[,()]/g, "").trim();
}

export async function getBrowseItems(filters: BrowseFilters): Promise<Item[]> {
  const supabase = await createClient();

  let query = supabase
    .from("items")
    .select("*")
    .in("status", BROWSE_VISIBLE_STATUSES);

  if (filters.type && filters.type !== "all") {
    query = query.eq("type", filters.type);
  }

  if (filters.category && filters.category !== "all") {
    query = query.eq("category", filters.category);
  }

  if (filters.location) {
    const location = sanitizeForFilter(filters.location);
    if (location) query = query.ilike("location", `%${location}%`);
  }

  if (filters.q) {
    const q = sanitizeForFilter(filters.q);
    if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
  }

  query = query.order("created_at", { ascending: filters.sort === "oldest" });

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getItemById(id: string): Promise<Item | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("items").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getMyExistingClaim(itemId: string, userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("claims")
    .select("id,status")
    .eq("item_id", itemId)
    .eq("claimant_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
