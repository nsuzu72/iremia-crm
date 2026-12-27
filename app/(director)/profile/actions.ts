"use server";
import { getSupabase } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function saveProfile(input: {
  displayName: string;
  company: string;
  phone: string;
  workingHours: Record<string, [string, string]>;
  oaMatch: boolean;
}) {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  await supabase.from("profiles").update({
    display_name: input.displayName,
    company: input.company,
    phone: input.phone,
    working_hours: input.workingHours,
    oa_match: input.oaMatch,
  }).eq("id", user.id);

  revalidatePath("/profile");
}