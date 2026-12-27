"use server";
import { getSupabase } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
export async function markContacted(leadId: string) {
 const supabase = await getSupabase();
 await supabase.from("leads").update({
 status: "contacted",
 contacted_at: new Date().toISOString(),
 }).eq("id", leadId);
 revalidatePath("/outreach");
}
export async function bookMeeting(input: {
 leadId: string; type: string;
 startsAt: string; endsAt: string;
}) {
 const supabase = await getSupabase();
 await supabase.from("meetings").insert({
 lead_id: input.leadId,
 meeting_type: input.type,
 starts_at: input.startsAt, // full ISO timestamp, UTC
 ends_at: input.endsAt,
 conflict_status: "blue", // recomputed in Part 6
 });
 revalidatePath("/outreach");
 revalidatePath("/calendar");
}
export async function addLead(formData: FormData) {
  const supabase = await getSupabase();
  await supabase.from("leads").insert({
    business: String(formData.get("business") || ""),
    owner:    String(formData.get("owner") || ""),
    phone:    String(formData.get("phone") || ""),
    notes:    String(formData.get("notes") || ""),
    status:   "pending",
  });
  revalidatePath("/outreach");
}