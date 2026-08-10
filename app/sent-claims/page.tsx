import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/Badge";
import { ChevronDownIcon, ClipboardListIcon, InboxIcon, PhotoIcon, claimStatusIcon } from "@/components/icons";
import { CATEGORY_LABELS, claimStatusBadge } from "@/lib/constants";
import { getMyClaims, getOwnerContact } from "@/lib/queries/claims";
import { createClient } from "@/lib/supabase/server";

export default async function SentClaimsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirectTo=/sent-claims");

  const claims = await getMyClaims(user.id);

  const accepted = claims.filter((c) => c.status === "accepted");
  const ownerContacts = await Promise.all(
    accepted.map((c) => getOwnerContact(c.item_id).then((contact) => [c.id, contact] as const))
  );
  const contactByClaimId = new Map(ownerContacts);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex items-center gap-2.5">
        <ClipboardListIcon className="h-5 w-5 text-gray-400" />
        <h1 className="text-xl font-semibold tracking-tight text-gray-900">Sent Claims</h1>
      </div>

      {claims.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-gray-200 bg-white py-20 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
            <InboxIcon className="h-6 w-6" />
          </div>
          <p className="text-gray-500">
            You haven&apos;t sent any claims yet.{" "}
            <Link href="/browse" className="font-medium text-blue-600 hover:underline">
              Browse items
            </Link>
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white px-4 shadow-sm sm:px-5">
          {claims.map((claim) => {
            const badge = claimStatusBadge(claim.status);
            const contact = contactByClaimId.get(claim.id);

            return (
              <li key={claim.id}>
                <details className="group" open={claim.status === "accepted"}>
                  <summary className="flex cursor-pointer list-none items-center gap-3 py-4 [&::-webkit-details-marker]:hidden">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                      {claim.item.image_url ? (
                        <Image
                          src={claim.item.image_url}
                          alt={claim.item.title}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-gray-300">
                          <PhotoIcon className="h-5 w-5" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-gray-900">{claim.item.title}</p>
                      <p className="mt-1 truncate text-xs text-gray-400">
                        {CATEGORY_LABELS[claim.item.category]} &middot; {claim.item.location}
                      </p>
                    </div>

                    <Badge tone={badge.tone} icon={claimStatusIcon(claim.status)}>
                      {badge.label}
                    </Badge>

                    <ChevronDownIcon className="h-4 w-4 shrink-0 text-gray-400 transition-transform group-open:rotate-180" />
                  </summary>

                  <div className="pb-4 pl-[calc(3.5rem+0.75rem)]">
                    <p className="text-sm text-gray-600">{claim.message}</p>

                    {claim.status === "accepted" && contact && (
                      <div className="mt-3 rounded-xl border border-green-200 bg-green-50 p-3.5">
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-green-700">
                          {claimStatusIcon("accepted", "h-4 w-4")}
                          Claim Accepted
                        </p>
                        <p className="mt-2.5 text-xs font-medium text-green-600">Owner Contact</p>
                        <p className="text-sm font-medium text-green-900">{contact.name ?? "—"}</p>
                        <p className="text-sm text-green-800">{contact.email}</p>
                      </div>
                    )}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
