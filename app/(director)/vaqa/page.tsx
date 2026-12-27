import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase/server";
import AddVaForm from "./add-va-form";
import VaRow from "./va-row";

export default async function VaqaPage() {
  await connection();
  const supabase = await getSupabase();
  const { data: vas } = await supabase
    .from("vas")
    .select("id, name, source, notes, status, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">VAQA</h1>
        <AddVaForm />
      </div>
      <div className="overflow-x-auto rounded-xl border bg-[var(--surface)]">
        <table className="w-full text-sm">
          <thead className="text-xs uppercase text-[var(--muted)]">
            <tr className="border-b">
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Source</th>
              <th className="p-3 text-left">Designated Tasks</th>
              <th className="p-3 text-left">Added</th>
              <th className="p-3 text-right">Remove</th>
            </tr>
          </thead>
          <tbody>
            {vas?.map((va) => <VaRow key={va.id} va={va} />)}
          </tbody>
        </table>
        {(!vas || vas.length === 0) && (
          <p className="p-6 text-center text-sm text-gray-400">
            No VAs on the roster yet.
          </p>
        )}
      </div>
    </div>
  );
}