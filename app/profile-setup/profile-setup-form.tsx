"use client";

import { useActionState } from "react";
import { saveProfileName, type ProfileSetupResult } from "./actions";

export function ProfileSetupForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction, isPending] = useActionState<ProfileSetupResult, FormData>(
    async (_prevState, formData) => saveProfileName(formData),
    {}
  );

  return (
    <form action={formAction} className="mt-5 flex flex-col gap-3">
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <input
        name="name"
        type="text"
        required
        placeholder="Full name"
        className="rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
      />

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 rounded-lg bg-blue-600 px-3.5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Continue"}
      </button>
    </form>
  );
}
