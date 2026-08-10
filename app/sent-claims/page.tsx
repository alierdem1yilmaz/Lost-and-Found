import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/Badge";
import { CATEGORY_LABELS, claimStatusBadge } from "@/lib/constants";
import { getMyClaims, getOwnerContact } from "@/lib/queries/claims";
import { createClient } from "@/lib/supabase/server";

export default async function SentClaimsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirect=/sent-claims");

  const claims = await getMyClaims(user.id);

  const accepted = claims.filter((c) => c.status === "accepted");
  const ownerContacts = await Promise.all(
    accepted.map((c) => getOwnerContact(c.item_id).then((contact) => [c.id, contact] as const))
  );
  const contactByClaimId = new Map(ownerContacts);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-4 text-xl font-semibold text-gray-900">Sent Claims</h1>

      {claims.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          You haven&apos;t sent any claims yet.{" "}
          <Link href="/browse" className="text-blue-600 hover:underline">
            Browse items
          </Link>
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {claims.map((claim) => {
            const badge = claimStatusBadge(claim.status);
            const contact = contactByClaimId.get(claim.id);

            return (
              <li
                key={claim.id}
                className="flex gap-3 rounded-lg border border-gray-200 bg-white p-3"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-gray-100">
                  {claim.item.image_url ? (
                    <Image
                      src={claim.item.image_url}
                      alt={claim.item.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                      No image
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/items/${claim.item.id}`}
                      className="font-medium text-gray-900 hover:underline"
                    >
                      {claim.item.title}
                    </Link>
                    <Badge tone={badge.tone}>{badge.label}</Badge>
                  </div>
                  <p className="text-xs text-gray-500">
                    {CATEGORY_LABELS[claim.item.category]} &middot; {claim.item.location}
                  </p>
                  <p className="text-sm text-gray-600">{claim.message}</p>

                  {claim.status === "accepted" && contact && (
                    <div className="mt-2 rounded-md border border-green-200 bg-green-50 p-2 text-sm text-green-800">
                      <p className="font-medium">Owner contact</p>
                      <p>{contact.name ?? "—"}</p>
                      <p>{contact.email}</p>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
