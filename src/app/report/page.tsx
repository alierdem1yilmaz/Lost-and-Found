import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ItemForm } from "@/components/item-form";
import { createItem } from "./actions";

export default async function ReportItemPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirectTo=/report");
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <h1 className="text-2xl font-semibold">Report an Item</h1>
      <p className="mt-1 text-sm text-black/60 dark:text-white/60">
        Let the campus community know you lost or found something.
      </p>

      <div className="mt-6 rounded-xl border border-black/10 p-6 shadow-sm dark:border-white/10">
        <ItemForm action={createItem} submitLabel="Publish Listing" />
      </div>
    </main>
  );
}
