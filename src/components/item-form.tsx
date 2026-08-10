"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { ITEM_CATEGORIES, type Item } from "@/types/database";

export type ItemFormState = { error: string };

export type ItemFormAction = (
  prevState: ItemFormState,
  formData: FormData
) => Promise<ItemFormState>;

const initialState: ItemFormState = { error: "" };

export function ItemForm({
  action,
  initialData,
  submitLabel,
}: {
  action: ItemFormAction;
  initialData?: Item;
  submitLabel: string;
}) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [preview, setPreview] = useState<string | null>(
    initialData?.image_url ?? null
  );

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <span className="mb-1 block text-sm font-medium">Lost / Found</span>
        <div className="flex overflow-hidden rounded-md border border-black/15 dark:border-white/20">
          {(["lost", "found"] as const).map((option) => (
            <label
              key={option}
              className="flex-1 cursor-pointer px-3 py-2 text-center text-sm font-medium capitalize has-checked:bg-blue-600 has-checked:text-white"
            >
              <input
                type="radio"
                name="type"
                value={option}
                defaultChecked={
                  initialData ? initialData.type === option : option === "lost"
                }
                className="sr-only"
              />
              {option}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={initialData?.title}
          placeholder="e.g. Brown Leather Wallet"
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/40"
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-1 block text-sm font-medium"
        >
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={initialData?.description ?? ""}
          placeholder="Describe the item and where/when you found it..."
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/40"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="category"
            className="mb-1 block text-sm font-medium"
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            required
            defaultValue={initialData?.category ?? ""}
            className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:bg-transparent dark:focus:border-white/40"
          >
            <option value="" disabled>
              Select category
            </option>
            {ITEM_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="item_date" className="mb-1 block text-sm font-medium">
            Date
          </label>
          <input
            id="item_date"
            name="item_date"
            type="date"
            required
            defaultValue={initialData?.item_date}
            className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/40"
          />
        </div>
      </div>

      <div>
        <label htmlFor="location" className="mb-1 block text-sm font-medium">
          Location
        </label>
        <input
          id="location"
          name="location"
          type="text"
          required
          defaultValue={initialData?.location}
          placeholder="e.g. Library 2nd Floor"
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/40"
        />
      </div>

      <div>
        <label htmlFor="image" className="mb-1 block text-sm font-medium">
          Upload Photo
        </label>
        <input
          id="image"
          name="image"
          type="file"
          accept="image/jpeg,image/jpg,image/png"
          required={!initialData}
          onChange={handleImageChange}
          className="w-full rounded-md border border-dashed border-black/20 px-3 py-4 text-sm outline-none file:mr-3 file:rounded-md file:border-0 file:bg-black/5 file:px-3 file:py-1.5 file:text-sm dark:border-white/20 dark:file:bg-white/10"
        />
        <p className="mt-1 text-xs text-black/50 dark:text-white/50">
          JPG, JPEG, PNG up to 5MB
        </p>
        {preview && (
          <div className="relative mt-3 h-40 w-40 overflow-hidden rounded-md border border-black/10 dark:border-white/10">
            <Image
              src={preview}
              alt="Preview"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        )}
      </div>

      {state.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
      >
        {isPending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
