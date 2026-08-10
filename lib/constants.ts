// These value lists must exactly mirror the CHECK constraints in
// supabase/schema.sql. There is no automatic sync — if the schema changes,
// update this file too (and tell Student 1, since items are a shared table).

import type { BadgeTone } from "@/components/Badge";

export const ITEM_TYPES = ["lost", "found"] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export const ITEM_STATUSES = ["open", "claimed", "returned", "closed"] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const CLAIM_STATUSES = ["pending", "accepted", "rejected"] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

export const CATEGORIES = [
  "electronics",
  "wallet_money",
  "keys",
  "bag",
  "clothing",
  "books",
  "id_cards",
  "accessories",
  "other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  electronics: "Electronics",
  wallet_money: "Wallet / Money",
  keys: "Keys",
  bag: "Bag",
  clothing: "Clothing",
  books: "Books",
  id_cards: "ID / Cards",
  accessories: "Accessories",
  other: "Other",
};

// Only items visible on the public Browse page (returned/closed are hidden).
export const BROWSE_VISIBLE_STATUSES: ItemStatus[] = ["open", "claimed"];

export function itemTypeBadge(type: ItemType): { label: string; tone: BadgeTone } {
  return type === "lost"
    ? { label: "Lost", tone: "danger" }
    : { label: "Found", tone: "success" };
}

export function itemStatusBadge(status: ItemStatus): { label: string; tone: BadgeTone } {
  switch (status) {
    case "open":
      return { label: "Open", tone: "success" };
    case "claimed":
      return { label: "Claimed", tone: "warning" };
    case "returned":
      return { label: "Returned", tone: "neutral" };
    case "closed":
      return { label: "Closed", tone: "neutral" };
  }
}

export function claimStatusBadge(status: ClaimStatus): { label: string; tone: BadgeTone } {
  switch (status) {
    case "pending":
      return { label: "Pending", tone: "warning" };
    case "accepted":
      return { label: "Accepted", tone: "success" };
    case "rejected":
      return { label: "Rejected", tone: "danger" };
  }
}
