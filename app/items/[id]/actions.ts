"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface SubmitClaimResult {
  error?: string;
  success?: boolean;
}

const KNOWN_ERRORS: Record<string, string> = {
  cannot_claim_own_item: "You can't send a claim for your own listing.",
  only_found_items_claimable: "Only found items can be claimed.",
  item_not_open: "This item is no longer open for claims.",
  item_not_found: "This item no longer exists.",
};

export async function submitClaim(itemId: string, message: string): Promise<SubmitClaimResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "You must be logged in to send a claim." };

  const { error } = await supabase.from("claims").insert({
    item_id: itemId,
    claimant_id: user.id,
    message,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "You've already sent a claim for this item." };
    }
    const knownKey = Object.keys(KNOWN_ERRORS).find((key) => error.message.includes(key));
    return { error: knownKey ? KNOWN_ERRORS[knownKey] : "Something went wrong. Please try again." };
  }

  revalidatePath(`/items/${itemId}`);
  revalidatePath("/sent-claims");
  return { success: true };
}
