"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/constants";
import type { Item } from "@/lib/types";

export type ItemFormState = { error: string };

export type ItemFormAction = (prevState: ItemFormState, formData: FormData) => Promise<ItemFormState>;

const initialState: ItemFormState = { error: "" };

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100";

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
  const [preview, setPreview] = useState<string | null>(initialData?.image_url ?? null);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setPreview(URL.createObjectURL(file));
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <span className="mb-1.5 block text-sm font-medium text-gray-700">Lost / Found</span>
        <div className="flex overflow-hidden rounded-lg border border-gray-200 bg-gray-50 p-1">
          {(["lost", "found"] as const).map((option) => (
            <label
              key={option}
              className="flex-1 cursor-pointer rounded-md px-3 py-1.5 text-center text-sm font-medium capitalize text-gray-500 transition-colors has-checked:bg-white has-checked:text-gray-900 has-checked:shadow-sm"
            >
              <input
                type="radio"
                name="type"
                value={option}
                defaultChecked={initialData ? initialData.type === option : option === "lost"}
                className="sr-only"
              />
              {option}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-gray-700">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={initialData?.title}
          placeholder="e.g. Brown Leather Wallet"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          required
          defaultValue={initialData?.description ?? ""}
          placeholder="Describe the item and where/when you found it..."
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-gray-700">
            Category
          </label>
          <select
            id="category"
            name="category"
            required
            defaultValue={initialData?.category ?? ""}
            className={inputClass}
          >
            <option value="" disabled>
              Select category
            </option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="item_date" className="mb-1.5 block text-sm font-medium text-gray-700">
            Date
          </label>
          <input
            id="item_date"
            name="item_date"
            type="date"
            required
            defaultValue={initialData?.item_date}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="location" className="mb-1.5 block text-sm font-medium text-gray-700">
          Location
        </label>
        <input
          id="location"
          name="location"
          type="text"
          required
          defaultValue={initialData?.location}
          placeholder="e.g. Library 2nd Floor"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="image" className="mb-1.5 block text-sm font-medium text-gray-700">
          Upload Photo
        </label>
        <input
          id="image"
          name="image"
          type="file"
          accept="image/jpeg,image/jpg,image/png"
          required={!initialData}
          onChange={handleImageChange}
          className="w-full rounded-lg border border-dashed border-gray-300 bg-gray-50 px-3.5 py-4 text-sm text-gray-500 outline-none file:mr-3 file:rounded-md file:border-0 file:bg-gray-200 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-gray-700"
        />
        <p className="mt-1.5 text-xs text-gray-400">JPG, JPEG, PNG up to 5MB</p>
        {preview && (
          <div className="relative mt-3 h-32 w-32 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
            <Image src={preview} alt="Preview" fill unoptimized className="object-cover" />
          </div>
        )}
      </div>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
      >
        {isPending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
