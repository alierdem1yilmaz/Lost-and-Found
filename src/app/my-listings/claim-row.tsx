"use client";

import { useState, useTransition } from "react";
import { acceptClaim, rejectClaim } from "./actions";
import type { ClaimWithClaimant } from "./page";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  accepted:
    "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

export function ClaimRow({
  claim,
  itemId,
  disableActions,
}: {
  claim: ClaimWithClaimant;
  itemId: string;
  disableActions: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleAccept() {
    setError("");
    startTransition(async () => {
      try {
        await acceptClaim(claim.id, itemId);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  function handleReject() {
    setError("");
    startTransition(async () => {
      try {
        await rejectClaim(claim.id, itemId);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  const claimantName = claim.claimant?.name || "Unknown user";

  return (
    <div className="rounded-lg border border-black/10 p-3 dark:border-white/10">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium">{claimantName}</p>
          {claim.status === "accepted" && claim.claimant?.email && (
            <p className="text-xs text-black/50 dark:text-white/50">
              {claim.claimant.email}
            </p>
          )}
          <p className="mt-1 text-sm text-black/70 dark:text-white/70">
            {claim.message || "No message provided."}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${STATUS_STYLES[claim.status]}`}
        >
          {claim.status}
        </span>
      </div>

      {claim.status === "pending" && (
        <div className="mt-3 flex gap-2">
          <button
            onClick={handleAccept}
            disabled={isPending || disableActions}
            className="rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-green-700 disabled:opacity-60"
          >
            Accept
          </button>
          <button
            onClick={handleReject}
            disabled={isPending}
            className="rounded-md border border-black/15 px-3 py-1.5 text-xs font-medium transition hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
          >
            Reject
          </button>
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
