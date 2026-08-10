"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/constants";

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

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 sm:flex-row sm:flex-wrap sm:items-center">
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by title or description..."
        className="w-full flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm sm:min-w-[200px]"
      />

      <div className="flex flex-wrap gap-2">
        <select
          value={type}
          onChange={(e) => updateParam("type", e.target.value)}
          className="rounded-md border border-gray-300 px-2 py-2 text-sm"
        >
          <option value="all">All Types</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>

        <select
          value={category}
          onChange={(e) => updateParam("category", e.target.value)}
          className="rounded-md border border-gray-300 px-2 py-2 text-sm"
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
          className="w-32 rounded-md border border-gray-300 px-2 py-2 text-sm"
        />

        <select
          value={sort}
          onChange={(e) => updateParam("sort", e.target.value)}
          className="rounded-md border border-gray-300 px-2 py-2 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>
    </div>
  );
}
