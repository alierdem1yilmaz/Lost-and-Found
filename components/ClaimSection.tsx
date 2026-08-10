"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge } from "@/components/Badge";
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
      <div className="flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
        <span>You already sent a claim for this item.</span>
        <Badge tone={badge.tone}>{badge.label}</Badge>
      </div>
    );
  }

  // Lost items, and items that are no longer open, never show a claim button.
  if (isOwner || !eligible) return null;

  if (!isLoggedIn) {
    return (
      <button
        onClick={() => router.push(`/login?redirect=/items/${itemId}`)}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Send Claim
      </button>
    );
  }

  if (success) {
    return (
      <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
        Claim sent. Track its status on the Sent Claims page.
      </div>
    );
  }

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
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
        className="rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isPending ? "Sending..." : "Send Claim"}
        </button>
        <button
          type="button"
          onClick={() => setShowForm(false)}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
