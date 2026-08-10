import { AuthForm } from "@/components/AuthForm";
import { MapPinIcon } from "@/components/icons";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const { redirect } = await searchParams;

  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-16 sm:px-6">
      <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
        <MapPinIcon className="h-6 w-6" strokeWidth={2} />
      </span>
      <h1 className="mb-1 text-center text-2xl font-semibold tracking-tight text-gray-900">
        Welcome to Campus Lost &amp; Found
      </h1>
      <p className="mb-7 text-center text-sm text-gray-500">
        Sign in to send claims and track their status.
      </p>
      <AuthForm redirectTo={redirect ?? "/browse"} />
    </div>
  );
}
