import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ItemForm } from "@/components/item-form";
import { updateItem } from "../../actions";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirectTo=/my-listings/${id}/edit`);
  }

  const { data: item } = await supabase
    .from("items")
    .select("*")
    .eq("id", id)
    .single();

  if (!item || item.owner_id !== user.id) {
    notFound();
  }

  const boundUpdateItem = updateItem.bind(null, id);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <h1 className="text-2xl font-semibold">Edit Listing</h1>
      <p className="mt-1 text-sm text-black/60 dark:text-white/60">
        Update the details of your listing.
      </p>

      <div className="mt-6 rounded-xl border border-black/10 p-6 shadow-sm dark:border-white/10">
        <ItemForm
          action={boundUpdateItem}
          initialData={item}
          submitLabel="Save Changes"
        />
      </div>
    </main>
  );
}
