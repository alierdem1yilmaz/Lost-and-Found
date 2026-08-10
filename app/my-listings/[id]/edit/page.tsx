import { notFound, redirect } from "next/navigation";
import { ItemForm } from "@/components/ItemForm";
import { createClient } from "@/lib/supabase/server";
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

  if (!user) redirect(`/login?redirectTo=/my-listings/${id}/edit`);

  const { data: item } = await supabase.from("items").select("*").eq("id", id).single();

  if (!item || item.owner_id !== user.id) notFound();

  const boundUpdateItem = updateItem.bind(null, id);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Edit Listing</h1>
      <p className="mt-1 text-sm text-gray-500">Update the details of your listing.</p>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <ItemForm action={boundUpdateItem} initialData={item} submitLabel="Save Changes" />
      </div>
    </div>
  );
}
