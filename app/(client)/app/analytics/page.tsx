import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase/server";

export default async function Analytics() {
  await connection();
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: project } = await supabase
    .from("projects")
    .select("hours_saved, hours_saved_note")
    .eq("client_profile_id", user!.id).single();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Analytics</h1>
      <div className="rounded-xl border bg-white p-6 text-center">
        <p className="text-5xl font-bold text-[var(--primary)]">
          {project?.hours_saved ?? 0}
        </p>
        <p className="mt-1 text-sm font-semibold">hours saved</p>
      </div>
      <p className="text-center text-sm text-[var(--muted)]">
        {project?.hours_saved_note ?? "Your OC Digital team is tracking time saved on your paperwork."}
      </p>
    </div>
  );
}