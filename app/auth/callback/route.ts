import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const redirectTo = searchParams.get("redirectTo");

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("name")
        .eq("id", data.user.id)
        .maybeSingle();

      if (!profile?.name) {
        const profileSetupUrl = new URL("/profile-setup", origin);
        if (redirectTo) profileSetupUrl.searchParams.set("redirectTo", redirectTo);
        return NextResponse.redirect(profileSetupUrl);
      }

      return NextResponse.redirect(`${origin}${redirectTo || "/browse"}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
