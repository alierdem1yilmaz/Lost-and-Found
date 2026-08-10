import { AuthForm } from "@/components/AuthForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const { redirect } = await searchParams;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="mb-6 text-center text-2xl font-semibold text-gray-900">
        Welcome to Campus Lost &amp; Found
      </h1>
      <AuthForm redirectTo={redirect ?? "/browse"} />
    </div>
  );
}
