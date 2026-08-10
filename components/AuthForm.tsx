"use client";

import { useActionState, useState } from "react";
import { signIn, signUp, type AuthActionResult } from "@/app/login/actions";

export function AuthForm({ redirectTo }: { redirectTo: string }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  const [state, formAction, pending] = useActionState<AuthActionResult, FormData>(
    async (_prevState, formData) => (mode === "signin" ? signIn(formData) : signUp(formData)),
    {}
  );

  return (
    <div className="mx-auto w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6">
      <div className="mb-4 flex rounded-md border border-gray-200 p-1 text-sm">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`flex-1 rounded px-3 py-1.5 ${
            mode === "signin" ? "bg-gray-900 text-white" : "text-gray-600"
          }`}
        >
          Log in
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`flex-1 rounded px-3 py-1.5 ${
            mode === "signup" ? "bg-gray-900 text-white" : "text-gray-600"
          }`}
        >
          Sign up
        </button>
      </div>

      <form action={formAction} className="flex flex-col gap-3">
        <input type="hidden" name="redirectTo" value={redirectTo} />

        {mode === "signup" && (
          <input
            type="text"
            name="name"
            placeholder="Full name"
            required
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        )}

        <input
          type="email"
          name="email"
          placeholder="school email"
          required
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          required
          minLength={6}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        />

        {state.error && <p className="text-sm text-red-600">{state.error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="mt-1 rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {pending ? "Please wait..." : mode === "signin" ? "Log in" : "Create account"}
        </button>
      </form>
    </div>
  );
}
