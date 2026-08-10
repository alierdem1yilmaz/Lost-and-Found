"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { formatDate } from "@/lib/format";
import { closeListing, deleteListing, markReturned } from "./actions";
import { StatusBadge } from "./status-badge";
import { ClaimRow } from "./claim-row";
import type { ItemWithClaims } from "./page";

export function ListingCard({ item }: { item: ItemWithClaims }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [claimsOpen, setClaimsOpen] = useState(true);

  const hasActiveClaims = item.claims.some(
    (c) => c.status === "pending" || c.status === "accepted"
  );
  const canDelete = !hasActiveClaims;
  const canEdit = item.status === "open" || item.status === "claimed";
  const canClose = item.status === "open" || item.status === "claimed";
  const canMarkReturned = item.status === "open" || item.status === "claimed";

  function handleClose() {
    setError("");
    startTransition(async () => {
      try {
        await closeListing(item.id);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  function handleDelete() {
    setError("");
    if (!confirm("Delete this listing? This can't be undone.")) return;
    startTransition(async () => {
      try {
        await deleteListing(item.id);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  function handleMarkReturned() {
    setError("");
    startTransition(async () => {
      try {
        await markReturned(item.id);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <div className="rounded-xl border border-black/10 p-4 shadow-sm dark:border-white/10">
      <div className="flex flex-wrap gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-black/5 dark:bg-white/10">
          <Image
            src={item.image_url}
            alt={item.title}
            fill
            unoptimized
            className="object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-black/5 px-2.5 py-1 text-xs font-medium uppercase tracking-wide dark:bg-white/10">
                {item.type}
              </span>
              <h2 className="text-lg font-semibold">{item.title}</h2>
            </div>
            <StatusBadge status={item.status} />
          </div>

          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-black/60 dark:text-white/60">
            <span>{item.category}</span>
            <span>📍 {item.location}</span>
            <span>🗓 {formatDate(item.item_date)}</span>
          </div>

          {error && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            {canEdit && (
              <Link
                href={`/my-listings/${item.id}/edit`}
                className="rounded-md border border-black/15 px-3 py-1.5 text-sm font-medium transition hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
              >
                Edit
              </Link>
            )}
            {canClose && (
              <button
                onClick={handleClose}
                disabled={isPending}
                className="rounded-md border border-black/15 px-3 py-1.5 text-sm font-medium transition hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
              >
                Close Listing
              </button>
            )}
            {canDelete && (
              <button
                onClick={handleDelete}
                disabled={isPending}
                className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
              >
                Delete
              </button>
            )}
            {canMarkReturned && (
              <button
                onClick={handleMarkReturned}
                disabled={isPending}
                className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:opacity-60"
              >
                Mark as Returned
              </button>
            )}
          </div>
        </div>
      </div>

      {item.type === "found" && item.claims.length > 0 && (
        <div className="mt-4 border-t border-black/10 pt-3 dark:border-white/10">
          <button
            onClick={() => setClaimsOpen((v) => !v)}
            className="flex items-center gap-1.5 text-sm font-medium"
          >
            <span>{claimsOpen ? "▾" : "▸"}</span>
            Received Claims ({item.claims.length})
          </button>

          {claimsOpen && (
            <div className="mt-3 flex flex-col gap-2">
              {item.claims.map((claim) => (
                <ClaimRow
                  key={claim.id}
                  claim={claim}
                  itemId={item.id}
                  disableActions={item.status !== "open"}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
