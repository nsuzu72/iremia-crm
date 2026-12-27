"use server";
import { getSupabase } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function addVa(input: {
  name: string; source: string; notes: string;
}) {
  const supabase = await getSupabase();
  const { error } = await supabase.from("vas").insert({
    name: input.name,
    source: input.source,
    notes: input.notes, // tasks/designated work, freeform
  });
  if (error) throw new Error(error.message);
  revalidatePath("/vaqa");
}

export async function removeVa(vaId: string) {
  const supabase = await getSupabase();
  await supabase.from("vas").delete().eq("id", vaId);
  revalidatePath("/vaqa");
}