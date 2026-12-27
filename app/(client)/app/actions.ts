"use server";
import { getSupabase } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

async function myProject() {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: project } = await supabase
    .from("projects").select("id")
    .eq("client_profile_id", user!.id).single();
  return { supabase, project, user };
}

export async function markTodoDone(todoId: string) {
  const { supabase } = await myProject();
  const { error } = await supabase.from("todos")
    .update({ done: true }).eq("id", todoId);
  if (error) throw new Error(error.message);
  revalidatePath("/app");
}

export async function downloadPaperwork(todoId: string) {
  const { supabase, project } = await myProject();
  const { data: todo } = await supabase
    .from("todos").select("payload")
    .eq("id", todoId).eq("project_id", project!.id).single();
  const path = todo?.payload?.storage_path;
  if (!path) throw new Error("No document attached to this item.");

  const { data, error } = await supabase.storage
    .from("papers").createSignedUrl(path, 3600);
  if (error || !data) throw new Error(error?.message ?? "Could not create link.");
  return data.signedUrl;
}

export async function sendContactMessage(subject: string, message: string) {
  const { supabase, user } = await myProject();
  const { data: me } = await supabase
    .from("profiles").select("display_name").eq("id", user!.id).single();

  // Email the director via the Part 7 mail module
  const { sendClientMessage } = await import("@/lib/email");
  await sendClientMessage(me?.display_name ?? "Client", user!.email!, subject, message);
  revalidatePath("/app/contact");
}

export async function changePassword(newPassword: string) {
  const { supabase } = await myProject();
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}