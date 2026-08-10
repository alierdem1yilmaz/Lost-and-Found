"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { PaperAirplaneIcon } from "@/components/icons";

export function MagicLinkForm({ redirectTo }: { redirectTo: string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    const supabase = createClient();
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("redirectTo", redirectTo);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: callbackUrl.toString() },
    });

    if (error) {
      setStatus("error");
      setErrorMessage(error.message);
    } else {
      setStatus("sent");
    }
  }

  const inputClass =
    "rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100";

  return (
    <div className="mx-auto w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-7">
      <h2 className="mb-1 text-sm font-medium text-gray-900">Log in with email</h2>
      <p className="mb-4 text-sm text-gray-500">
        We&apos;ll send you a magic link — no password needed.
      </p>

      {status === "sent" ? (
        <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3.5 text-sm text-green-700">
          <PaperAirplaneIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Check your inbox! We sent a magic link to <strong>{email}</strong>.
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="School email"
            className={inputClass}
          />

          {status === "error" && <p className="text-sm text-red-600">{errorMessage}</p>}

          <button
            type="submit"
            disabled={status === "loading"}
            className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            <PaperAirplaneIcon className="h-4 w-4" />
            {status === "loading" ? "Sending..." : "Send Magic Link"}
          </button>
        </form>
      )}
    </div>
  );
}
