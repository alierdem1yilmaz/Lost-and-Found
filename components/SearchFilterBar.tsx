"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/constants";
import { SearchIcon } from "@/components/icons";

export function SearchFilterBar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [location, setLocation] = useState(searchParams.get("location") ?? "");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const type = searchParams.get("type") ?? "all";
  const category = searchParams.get("category") ?? "all";
  const sort = searchParams.get("sort") ?? "newest";

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "all") params.set(key, value);
    else params.delete(key);
    router.push(`/browse?${params.toString()}`);
  }

  // Debounce free-text inputs so we don't hit the server on every keystroke.
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (q) params.set("q", q);
      else params.delete("q");
      if (location) params.set("location", location);
      else params.delete("location");
      router.push(`/browse?${params.toString()}`);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, location]);

  const hasActiveFilters = Boolean(q || location || type !== "all" || category !== "all");

  function clearAll() {
    setQ("");
    setLocation("");
    router.push("/browse");
  }

  const selectClass =
    "rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-100 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100";

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative flex-1 sm:min-w-[220px]">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by title or description..."
          className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={type}
          onChange={(e) => updateParam("type", e.target.value)}
          className={selectClass}
        >
          <option value="all">All Types</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>

        <select
          value={category}
          onChange={(e) => updateParam("category", e.target.value)}
          className={selectClass}
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Location..."
          className="w-28 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
        />

        <select
          value={sort}
          onChange={(e) => updateParam("sort", e.target.value)}
          className={selectClass}
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="rounded-lg px-2.5 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
