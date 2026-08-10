import type { Category, ClaimStatus, ItemStatus, ItemType } from "@/lib/constants";

export interface Item {
  id: string;
  owner_id: string;
  type: ItemType;
  title: string;
  description: string;
  category: Category;
  location: string;
  item_date: string;
  image_url: string | null;
  status: ItemStatus;
  created_at: string;
  updated_at: string;
}

export interface Claim {
  id: string;
  item_id: string;
  claimant_id: string;
  message: string;
  status: ClaimStatus;
  created_at: string;
}

export interface OwnerContact {
  name: string | null;
  email: string;
}

export interface ClaimantInfo {
  name: string | null;
  email: string | null;
}

export interface BrowseFilters {
  q?: string;
  type?: "all" | ItemType;
  category?: "all" | Category;
  location?: string;
  sort?: "newest" | "oldest";
}
