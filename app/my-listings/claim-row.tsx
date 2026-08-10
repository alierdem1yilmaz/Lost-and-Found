"use client";

import { useState, useTransition } from "react";
import { Badge } from "@/components/Badge";
import { claimStatusIcon } from "@/components/icons";
import { claimStatusBadge } from "@/lib/constants";
import { acceptClaim, rejectClaim } from "./actions";
import type { ClaimWithClaimant } from "./page";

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

  const badge = claimStatusBadge(claim.status);
  const claimantName = claim.claimant?.name || "Unknown user";

  return (
    <div className="rounded-xl border border-gray-200 p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-gray-900">{claimantName}</p>
          {claim.claimant?.email && (
            <p className="text-xs text-gray-400">{claim.claimant.email}</p>
          )}
          <p className="mt-1 text-sm text-gray-600">{claim.message}</p>
        </div>
        <Badge tone={badge.tone} icon={claimStatusIcon(claim.status)}>
          {badge.label}
        </Badge>
      </div>

      {claim.status === "pending" && (
        <div className="mt-3 flex gap-2">
          <button
            onClick={handleAccept}
            disabled={isPending || disableActions}
            className="rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50"
          >
            Accept
          </button>
          <button
            onClick={handleReject}
            disabled={isPending}
            className="rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            Reject
          </button>
        </div>
      )}

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
