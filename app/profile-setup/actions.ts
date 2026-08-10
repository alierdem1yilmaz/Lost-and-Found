"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface ProfileSetupResult {
  error?: string;
}

export async function saveProfileName(formData: FormData): Promise<ProfileSetupResult> {
  const name = String(formData.get("name") ?? "").trim();
  const redirectTo = String(formData.get("redirectTo") ?? "/browse");

  if (!name) {
    return { error: "Please enter your full name." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, email: user.email!, name });

  if (error) return { error: error.message };

  redirect(redirectTo);
}
