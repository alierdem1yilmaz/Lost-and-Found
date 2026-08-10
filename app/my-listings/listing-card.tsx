"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Badge } from "@/components/Badge";
import { ChevronDownIcon, MapPinIcon, PhotoIcon } from "@/components/icons";
import { CATEGORY_LABELS, itemStatusBadge, itemTypeBadge } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { closeListing, deleteListing, markReturned } from "./actions";
import { ClaimRow } from "./claim-row";
import type { ItemWithClaims } from "./page";

export function ListingCard({ item }: { item: ItemWithClaims }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [claimsOpen, setClaimsOpen] = useState(true);

  const hasActiveClaims = item.claims.some((c) => c.status === "pending" || c.status === "accepted");
  const canDelete = !hasActiveClaims;
  const canEdit = item.status === "open" || item.status === "claimed";
  const canClose = item.status === "open" || item.status === "claimed";
  const canMarkReturned = item.status === "open" || item.status === "claimed";

  const typeBadge = itemTypeBadge(item.type);
  const statusBadge = itemStatusBadge(item.status);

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
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
          {item.image_url ? (
            <Image src={item.image_url} alt={item.title} fill className="object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-300">
              <PhotoIcon className="h-6 w-6" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge tone={typeBadge.tone} variant="outline">
                {typeBadge.label}
              </Badge>
              <h2 className="text-lg font-semibold text-gray-900">{item.title}</h2>
            </div>
            <Badge tone={statusBadge.tone}>{statusBadge.label}</Badge>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
            <span>{CATEGORY_LABELS[item.category]}</span>
            <span className="inline-flex items-center gap-1">
              <MapPinIcon className="h-3.5 w-3.5" />
              {item.location}
            </span>
            <span>{formatDate(item.item_date)}</span>
          </div>

          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

          <div className="mt-3 flex flex-wrap gap-2">
            {canEdit && (
              <Link
                href={`/my-listings/${item.id}/edit`}
                className="rounded-md border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
              >
                Edit
              </Link>
            )}
            {canClose && (
              <button
                onClick={handleClose}
                disabled={isPending}
                className="rounded-md border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Close Listing
              </button>
            )}
            {canDelete && (
              <button
                onClick={handleDelete}
                disabled={isPending}
                className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
              >
                Delete
              </button>
            )}
            {canMarkReturned && (
              <button
                onClick={handleMarkReturned}
                disabled={isPending}
                className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50"
              >
                Mark as Returned
              </button>
            )}
          </div>
        </div>
      </div>

      {item.type === "found" && item.claims.length > 0 && (
        <div className="mt-4 border-t border-gray-100 pt-3">
          <button
            onClick={() => setClaimsOpen((v) => !v)}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-900"
          >
            <ChevronDownIcon
              className={`h-4 w-4 text-gray-400 transition-transform ${claimsOpen ? "rotate-180" : ""}`}
            />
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
