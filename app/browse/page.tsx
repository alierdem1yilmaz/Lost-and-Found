import { ItemCard } from "@/components/ItemCard";
import { SearchFilterBar } from "@/components/SearchFilterBar";
import { SearchIcon } from "@/components/icons";
import { getBrowseItems } from "@/lib/queries/items";
import type { BrowseFilters } from "@/lib/types";

interface BrowseSearchParams {
  q?: string;
  type?: string;
  category?: string;
  location?: string;
  sort?: string;
}

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<BrowseSearchParams>;
}) {
  const params = await searchParams;

  const filters: BrowseFilters = {
    q: params.q,
    type: (params.type as BrowseFilters["type"]) ?? "all",
    category: (params.category as BrowseFilters["category"]) ?? "all",
    location: params.location,
    sort: params.sort === "oldest" ? "oldest" : "newest",
  };

  const items = await getBrowseItems(filters);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Browse Lost &amp; Found Items
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {items.length} {items.length === 1 ? "item" : "items"} currently listed on campus
        </p>
      </div>

      <div className="mb-6">
        <SearchFilterBar />
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
            <SearchIcon className="h-6 w-6" />
          </div>
          <p className="text-gray-500">No items match your search. Try different filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
