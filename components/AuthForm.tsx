"use client";

import { useActionState, useState } from "react";
import { signIn, signUp, type AuthActionResult } from "@/app/login/actions";

export function AuthForm({ redirectTo }: { redirectTo: string }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  const [state, formAction, pending] = useActionState<AuthActionResult, FormData>(
    async (_prevState, formData) => (mode === "signin" ? signIn(formData) : signUp(formData)),
    {}
  );

  const inputClass =
    "rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100";

  return (
    <div className="mx-auto w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-7">
      <div className="mb-5 flex rounded-lg bg-gray-100 p-1 text-sm">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`flex-1 rounded-md px-3 py-1.5 font-medium transition-colors ${
            mode === "signin" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Log in
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`flex-1 rounded-md px-3 py-1.5 font-medium transition-colors ${
            mode === "signup" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Sign up
        </button>
      </div>

      <form action={formAction} className="flex flex-col gap-3">
        <input type="hidden" name="redirectTo" value={redirectTo} />

        {mode === "signup" && (
          <input type="text" name="name" placeholder="Full name" required className={inputClass} />
        )}

        <input type="email" name="email" placeholder="School email" required className={inputClass} />

        <input
          type="password"
          name="password"
          placeholder="Password"
          required
          minLength={6}
          className={inputClass}
        />

        {state.error && <p className="text-sm text-red-600">{state.error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="mt-1 rounded-lg bg-blue-600 px-3.5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          {pending ? "Please wait..." : mode === "signin" ? "Log in" : "Create account"}
        </button>
      </form>
    </div>
  );
}
