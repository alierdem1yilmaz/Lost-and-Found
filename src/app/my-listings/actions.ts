"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { uploadItemImage, validateImageFile } from "@/lib/actions/item-image";
import { ITEM_CATEGORIES, type ItemCategory } from "@/types/database";
import type { ItemFormState } from "@/components/item-form";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}

export async function updateItem(
  itemId: string,
  _prevState: ItemFormState,
  formData: FormData
): Promise<ItemFormState> {
  const { supabase, user } = await requireUser();

  const type = String(formData.get("type") || "");
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const category = String(formData.get("category") || "");
  const location = String(formData.get("location") || "").trim();
  const itemDate = String(formData.get("item_date") || "");
  const image = formData.get("image") as File | null;

  if (type !== "lost" && type !== "found") {
    return { error: "Please select Lost or Found." };
  }
  if (!title) {
    return { error: "Title is required." };
  }
  if (!ITEM_CATEGORIES.includes(category as ItemCategory)) {
    return { error: "Please select a valid category." };
  }
  if (!location) {
    return { error: "Location is required." };
  }
  if (!itemDate) {
    return { error: "Date is required." };
  }

  const updates: Record<string, unknown> = {
    type,
    title,
    description: description || null,
    category,
    location,
    item_date: itemDate,
  };

  if (image && image.size > 0) {
    const imageError = validateImageFile(image);
    if (imageError) {
      return { error: imageError };
    }
    try {
      updates.image_url = await uploadItemImage(supabase, user.id, image);
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : "Image upload failed.",
      };
    }
  }

  const { error } = await supabase
    .from("items")
    .update(updates)
    .eq("id", itemId)
    .eq("owner_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/my-listings");
  redirect("/my-listings");
}

export async function deleteListing(itemId: string) {
  const { supabase, user } = await requireUser();

  const { count } = await supabase
    .from("claims")
    .select("id", { count: "exact", head: true })
    .eq("item_id", itemId)
    .in("status", ["pending", "accepted"]);

  if (count && count > 0) {
    throw new Error(
      "This listing has active claims and can't be deleted. Close it instead."
    );
  }

  const { error } = await supabase
    .from("items")
    .delete()
    .eq("id", itemId)
    .eq("owner_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/my-listings");
}

export async function closeListing(itemId: string) {
  const { supabase, user } = await requireUser();

  const { error } = await supabase
    .from("items")
    .update({ status: "closed" })
    .eq("id", itemId)
    .eq("owner_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/my-listings");
}

export async function markReturned(itemId: string) {
  const { supabase, user } = await requireUser();

  const { error } = await supabase
    .from("items")
    .update({ status: "returned" })
    .eq("id", itemId)
    .eq("owner_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/my-listings");
}

export async function acceptClaim(claimId: string, itemId: string) {
  const { supabase, user } = await requireUser();

  const { data: item, error: itemFetchError } = await supabase
    .from("items")
    .select("id, owner_id")
    .eq("id", itemId)
    .single();

  if (itemFetchError || !item || item.owner_id !== user.id) {
    throw new Error("You don't have permission to manage this listing.");
  }

  const { error: acceptError } = await supabase
    .from("claims")
    .update({ status: "accepted" })
    .eq("id", claimId)
    .eq("item_id", itemId);
  if (acceptError) throw new Error(acceptError.message);

  const { error: itemError } = await supabase
    .from("items")
    .update({ status: "claimed" })
    .eq("id", itemId)
    .eq("owner_id", user.id);
  if (itemError) throw new Error(itemError.message);

  const { error: rejectOthersError } = await supabase
    .from("claims")
    .update({ status: "rejected" })
    .eq("item_id", itemId)
    .eq("status", "pending")
    .neq("id", claimId);
  if (rejectOthersError) throw new Error(rejectOthersError.message);

  revalidatePath("/my-listings");
}

export async function rejectClaim(claimId: string, itemId: string) {
  const { supabase } = await requireUser();

  const { error } = await supabase
    .from("claims")
    .update({ status: "rejected" })
    .eq("id", claimId)
    .eq("item_id", itemId);

  if (error) throw new Error(error.message);

  revalidatePath("/my-listings");
}
