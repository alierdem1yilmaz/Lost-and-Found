"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { uploadItemImage, validateImageFile } from "@/lib/actions/item-image";
import { ITEM_CATEGORIES, type ItemCategory } from "@/types/database";
import type { ItemFormState } from "@/components/item-form";

export async function createItem(
  _prevState: ItemFormState,
  formData: FormData
): Promise<ItemFormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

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
  if (!image || image.size === 0) {
    return { error: "An item image is required." };
  }

  const imageError = validateImageFile(image);
  if (imageError) {
    return { error: imageError };
  }

  let imageUrl: string;
  try {
    imageUrl = await uploadItemImage(supabase, user.id, image);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Image upload failed." };
  }

  const { error } = await supabase.from("items").insert({
    owner_id: user.id,
    type,
    title,
    description: description || null,
    category: category as ItemCategory,
    location,
    item_date: itemDate,
    image_url: imageUrl,
  });

  if (error) {
    return { error: error.message };
  }

  redirect("/my-listings");
}
