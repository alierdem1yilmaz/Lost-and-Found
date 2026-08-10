import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/Badge";
import { PhotoIcon } from "@/components/icons";
import { CATEGORY_LABELS, itemStatusBadge, itemTypeBadge } from "@/lib/constants";
import type { Item } from "@/lib/types";

export function ItemCard({ item }: { item: Item }) {
  const typeBadge = itemTypeBadge(item.type);
  const statusBadge = itemStatusBadge(item.status);

  return (
    <Link
      href={`/items/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gray-200/60"
    >
      <div className="relative aspect-square w-full bg-gray-100">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-gray-300">
            <PhotoIcon className="h-8 w-8" />
            <span className="text-xs text-gray-400">No image</span>
          </div>
        )}
        <div className="absolute left-2 top-2 flex gap-1.5">
          <Badge tone={typeBadge.tone} variant="outline">
            {typeBadge.label}
          </Badge>
          {item.status === "claimed" && <Badge tone={statusBadge.tone}>{statusBadge.label}</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3.5">
        <h3 className="line-clamp-1 font-medium text-gray-900 group-hover:text-blue-700">
          {item.title}
        </h3>
        <p className="text-sm text-gray-500">{CATEGORY_LABELS[item.category]}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs text-gray-400">
          <span className="line-clamp-1">{item.location}</span>
          <span className="shrink-0">{new Date(item.item_date).toLocaleDateString()}</span>
        </div>
      </div>
    </Link>
  );
}
