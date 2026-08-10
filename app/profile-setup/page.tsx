import { redirect } from "next/navigation";
import { MapPinIcon } from "@/components/icons";
import { createClient } from "@/lib/supabase/server";
import { ProfileSetupForm } from "./profile-setup-form";

export default async function ProfileSetupPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const { redirectTo } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-16 sm:px-6">
      <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
        <MapPinIcon className="h-6 w-6" strokeWidth={2} />
      </span>
      <h1 className="mb-1 text-center text-2xl font-semibold tracking-tight text-gray-900">
        Welcome!
      </h1>
      <p className="mb-2 text-center text-sm text-gray-500">
        Signed in as <strong className="text-gray-700">{user.email}</strong>
      </p>
      <p className="mb-7 text-center text-sm text-gray-500">
        Tell us your name to finish setting up your account.
      </p>
      <ProfileSetupForm redirectTo={redirectTo ?? "/browse"} />
    </div>
  );
}
