import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { ClaimSection } from "@/components/ClaimSection";
import { ArrowLeftIcon, CalendarIcon, MapPinIcon, PhotoIcon, TagIcon } from "@/components/icons";
import { CATEGORY_LABELS, itemStatusBadge, itemTypeBadge } from "@/lib/constants";
import { getItemById, getMyExistingClaim } from "@/lib/queries/items";
import { createClient } from "@/lib/supabase/server";

const STATUS_DOT_CLASSES: Record<string, string> = {
  success: "bg-green-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  neutral: "bg-gray-400",
  info: "bg-blue-500",
};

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
  const eligible = item.type === "found" && item.status === "open";
  const isOwner = user?.id === item.owner_id;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        href="/browse"
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-gray-900"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to Browse
      </Link>

      <div className="grid gap-8 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-6">
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-gray-100">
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
            <div className="flex h-full flex-col items-center justify-center gap-1.5 text-gray-300">
              <PhotoIcon className="h-10 w-10" />
              <span className="text-sm text-gray-400">No image</span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <Badge tone={typeBadge.tone} variant="outline">
            {typeBadge.label}
          </Badge>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{item.title}</h1>
            <p className="mt-2 whitespace-pre-wrap text-gray-600">{item.description}</p>
          </div>

          <dl className="flex flex-col gap-2.5 border-t border-gray-100 pt-4 text-sm">
            <div className="flex items-center gap-2.5">
              <TagIcon className="h-4 w-4 shrink-0 text-gray-400" />
              <dt className="text-gray-500">Category</dt>
              <dd className="ml-auto font-medium text-gray-900">{CATEGORY_LABELS[item.category]}</dd>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPinIcon className="h-4 w-4 shrink-0 text-gray-400" />
              <dt className="text-gray-500">Location</dt>
              <dd className="ml-auto font-medium text-gray-900">{item.location}</dd>
            </div>
            <div className="flex items-center gap-2.5">
              <CalendarIcon className="h-4 w-4 shrink-0 text-gray-400" />
              <dt className="text-gray-500">{item.type === "found" ? "Date found" : "Date lost"}</dt>
              <dd className="ml-auto font-medium text-gray-900">
                {new Date(item.item_date).toLocaleDateString()}
              </dd>
            </div>
            <div className="flex items-center gap-2.5">
              <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT_CLASSES[statusBadge.tone]}`} />
              <dt className="text-gray-500">Status</dt>
              <dd className="ml-auto font-medium text-gray-900">{statusBadge.label}</dd>
            </div>
          </dl>

          <div className="border-t border-gray-100 pt-4">
            {eligible && !isOwner && !existingClaim && (
              <h2 className="mb-3 font-medium text-gray-900">Is this yours?</h2>
            )}
            <ClaimSection
              itemId={item.id}
              isLoggedIn={!!user}
              isOwner={isOwner}
              eligible={eligible}
              existingClaim={existingClaim}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
