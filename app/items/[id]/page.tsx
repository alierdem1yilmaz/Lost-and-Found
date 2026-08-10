import Image from "next/image";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { ClaimSection } from "@/components/ClaimSection";
import { CATEGORY_LABELS, itemStatusBadge, itemTypeBadge } from "@/lib/constants";
import { getItemById, getMyExistingClaim } from "@/lib/queries/items";
import { createClient } from "@/lib/supabase/server";

export default async function ItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getItemById(id);
  if (!item) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const existingClaim = user ? await getMyExistingClaim(item.id, user.id) : null;

  const typeBadge = itemTypeBadge(item.type);
  const statusBadge = itemStatusBadge(item.status);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
          {item.image_url ? (
            <Image
              src={item.image_url}
              alt={item.title}
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">No image</div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <Badge tone={typeBadge.tone}>{typeBadge.label}</Badge>
            <Badge tone={statusBadge.tone}>{statusBadge.label}</Badge>
          </div>

          <h1 className="text-2xl font-semibold text-gray-900">{item.title}</h1>
          <p className="whitespace-pre-wrap text-gray-700">{item.description}</p>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-gray-600">
            <div>
              <dt className="text-gray-400">Category</dt>
              <dd>{CATEGORY_LABELS[item.category]}</dd>
            </div>
            <div>
              <dt className="text-gray-400">Location</dt>
              <dd>{item.location}</dd>
            </div>
            <div>
              <dt className="text-gray-400">Item date</dt>
              <dd>{new Date(item.item_date).toLocaleDateString()}</dd>
            </div>
            <div>
              <dt className="text-gray-400">Reported</dt>
              <dd>{new Date(item.created_at).toLocaleDateString()}</dd>
            </div>
          </dl>

          <div className="pt-2">
            <ClaimSection
              itemId={item.id}
              isLoggedIn={!!user}
              isOwner={user?.id === item.owner_id}
              eligible={item.type === "found" && item.status === "open"}
              existingClaim={existingClaim}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
