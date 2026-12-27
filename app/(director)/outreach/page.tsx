import { getSupabase } from "@/lib/supabase/server";
import { markContacted } from "./actions";
import AddLeadForm from "./add-lead-form";
import LeadRow from "./lead-row";
export default async function Outreach() {
 const supabase = await getSupabase();
 const { data: leads } = await supabase
 .from("leads")
 .select("*, meetings(starts_at, meeting_type, conflict_status)")
 .order("created_at", { ascending: false });
 return (
  <div>
    <div className="flex items-center justify-between">
      <h1 className="text-2xl font-bold">Outreach</h1>
      <AddLeadForm />
    </div>
    <table className="mt-4 w-full border bg-[var(--surface)] text-sm">
 <thead className="text-xs uppercase text-[var(--muted)]">
 <tr className="border-b">
 <th className="p-3 text-left">Business</th>
 <th className="p-3 text-left">Owner</th>
 <th className="p-3 text-left">Phone</th>
 <th className="p-3 text-left">Notes</th>
 <th className="p-3 text-left">Meeting</th>
 <th className="p-3 text-left">Actions</th>
 </tr>
 </thead>
 <tbody>
 {leads?.map((lead) => (
 <LeadRow key={lead.id} lead={lead}
 onContacted={markContacted} />
 ))}
 </tbody>
 </table>
 </div>
 );
}
