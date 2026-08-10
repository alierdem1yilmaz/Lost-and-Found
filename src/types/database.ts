export type ItemType = "lost" | "found";
export type ItemStatus = "open" | "claimed" | "returned" | "closed";
export type ClaimStatus = "pending" | "accepted" | "rejected";

export type ItemCategory =
  | "Electronics"
  | "Wallet / Money"
  | "Keys"
  | "Bag"
  | "Clothing"
  | "Books"
  | "ID / Cards"
  | "Accessories"
  | "Other";

export const ITEM_CATEGORIES: ItemCategory[] = [
  "Electronics",
  "Wallet / Money",
  "Keys",
  "Bag",
  "Clothing",
  "Books",
  "ID / Cards",
  "Accessories",
  "Other",
];

export interface Profile {
  id: string;
  email: string;
  name: string | null;
  created_at: string;
}

export interface Item {
  id: string;
  owner_id: string;
  type: ItemType;
  title: string;
  description: string | null;
  category: ItemCategory;
  location: string;
  item_date: string;
  image_url: string;
  status: ItemStatus;
  created_at: string;
  updated_at: string;
}

export interface Claim {
  id: string;
  item_id: string;
  claimant_id: string;
  message: string | null;
  status: ClaimStatus;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; email: string };
        Update: Partial<Profile>;
      };
      items: {
        Row: Item;
        Insert: Partial<Item> & {
          owner_id: string;
          type: ItemType;
          title: string;
          category: ItemCategory;
          location: string;
          item_date: string;
          image_url: string;
        };
        Update: Partial<Item>;
      };
      claims: {
        Row: Claim;
        Insert: Partial<Claim> & { item_id: string; claimant_id: string };
        Update: Partial<Claim>;
      };
    };
  };
}
