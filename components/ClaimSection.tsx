"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge } from "@/components/Badge";
import { PaperAirplaneIcon, claimStatusIcon } from "@/components/icons";
import { claimStatusBadge, type ClaimStatus } from "@/lib/constants";
import { submitClaim } from "@/app/items/[id]/actions";

interface Props {
  itemId: string;
  isLoggedIn: boolean;
  isOwner: boolean;
  eligible: boolean;
  existingClaim: { id: string; status: ClaimStatus } | null;
}

export function ClaimSection({ itemId, isLoggedIn, isOwner, eligible, existingClaim }: Props) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (existingClaim) {
    const badge = claimStatusBadge(existingClaim.status);
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-sm text-gray-700">
        <span>You already sent a claim for this item.</span>
        <Badge tone={badge.tone} icon={claimStatusIcon(existingClaim.status)}>
          {badge.label}
        </Badge>
      </div>
    );
  }

  // Lost items, and items that are no longer open, never show a claim button.
  if (isOwner || !eligible) return null;

  if (!isLoggedIn) {
    return (
      <button
        onClick={() => router.push(`/login?redirectTo=/items/${itemId}`)}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
      >
        <PaperAirplaneIcon className="h-4 w-4" />
        Send Claim
      </button>
    );
  }

  if (success) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3.5 text-sm text-green-700">
        {claimStatusIcon("accepted", "mt-0.5 h-4 w-4 shrink-0")}
        <span>Claim sent. Track its status on the Sent Claims page.</span>
      </div>
    );
  }

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
      >
        <PaperAirplaneIcon className="h-4 w-4" />
        Send Claim
      </button>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await submitClaim(itemId, message);
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label htmlFor="proof" className="text-sm font-medium text-gray-700">
        Proof of Ownership
      </label>
      <textarea
        id="proof"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        required
        minLength={10}
        rows={4}
        placeholder="e.g. The wallet contains a blue student ID and two bank cards."
        className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          <PaperAirplaneIcon className="h-4 w-4" />
          {isPending ? "Sending..." : "Send Claim"}
        </button>
        <button
          type="button"
          onClick={() => setShowForm(false)}
          className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
