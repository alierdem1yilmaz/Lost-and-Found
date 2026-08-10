import { ItemCard } from "@/components/ItemCard";
import { SearchFilterBar } from "@/components/SearchFilterBar";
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
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="mb-4 text-xl font-semibold text-gray-900">Browse Lost &amp; Found Items</h1>

      <div className="mb-6">
        <SearchFilterBar />
      </div>

      {items.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          No items match your search. Try different filters.
        </p>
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
