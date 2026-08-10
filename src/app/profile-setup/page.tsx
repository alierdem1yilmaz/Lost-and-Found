import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileSetupForm } from "./profile-setup-form";

export default async function ProfileSetupPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
      <div className="rounded-xl border border-black/10 p-6 shadow-sm dark:border-white/10">
        <h1 className="text-2xl font-semibold">Welcome!</h1>
        <p className="mt-1 text-sm text-black/60 dark:text-white/60">
          Signed in as <strong>{user.email}</strong>. Tell us your name to
          finish setting up your account.
        </p>
        <ProfileSetupForm />
      </div>
    </main>
  );
}
