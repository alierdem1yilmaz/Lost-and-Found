import { redirect } from "next/navigation";
import { ItemForm } from "@/components/ItemForm";
import { createClient } from "@/lib/supabase/server";
import { createItem } from "./actions";

export default async function ReportItemPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirectTo=/report");

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Report an Item</h1>
      <p className="mt-1 text-sm text-gray-500">
        Let the campus community know you lost or found something.
      </p>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <ItemForm action={createItem} submitLabel="Publish Listing" />
      </div>
    </div>
  );
}
