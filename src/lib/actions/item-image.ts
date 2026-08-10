import type { SupabaseClient } from "@supabase/supabase-js";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const MAX_SIZE = 5 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Image must be a JPG, JPEG, or PNG file.";
  }
  if (file.size > MAX_SIZE) {
    return "Image must be 5MB or smaller.";
  }
  return null;
}

export async function uploadItemImage(
  supabase: SupabaseClient,
  userId: string,
  file: File
): Promise<string> {
  const extension = file.name.split(".").pop() || "jpg";
  const uniqueFilename = `${crypto.randomUUID()}.${extension}`;
  const path = `${userId}/${uniqueFilename}`;

  const { error } = await supabase.storage
    .from("item-images")
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Image upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from("item-images").getPublicUrl(path);
  return data.publicUrl;
}
