"use server";
import { getSupabase } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { Resend } from "resend";

// --- Dictionary ---
export async function addEntry(input: { title: string; body: string; category: string }) {
  const supabase = await getSupabase();
  await supabase.from("dictionary_entries").insert(input);
  revalidatePath("/books");
}

// --- Papers ---
export async function uploadPaper(formData: FormData) {
  const file = formData.get("file") as File;
  if (!file) throw new Error("No file chosen");
  const path = `contracts/${Date.now()}-${file.name}`;
  const supabase = await getSupabase();
  const { error } = await supabase.storage
    .from("papers").upload(path, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  await supabase.from("papers").insert({ name: file.name, storage_path: path });
  revalidatePath("/books");
}

export async function viewPaper(storagePath: string) {
  const supabase = await getSupabase();
  const { data, error } = await supabase.storage
    .from("papers").createSignedUrl(storagePath, 3600);
  if (error) throw new Error(error.message);
  return data!.signedUrl;
}

// Portal mode: requires a project. Creates a To-Do the
// client sees. No new account, no new project is created.
export async function sendToPortal(input: {
  paperId: string; projectId: string; title: string;
}) {
  const { data: paper } = await supabaseAdmin
    .from("papers").select("storage_path, name")
    .eq("id", input.paperId).single();
  await supabaseAdmin.from("todos").insert({
    project_id: input.projectId,
    kind: "paperwork",
    title: input.title || paper!.name,
    payload: { storage_path: paper!.storage_path },
  });
  await supabaseAdmin.from("paper_sends").insert({
    paper_id: input.paperId,
    mode: "portal",
    project_id: input.projectId,
  });
  revalidatePath("/books");
}

// Email mode: sends the file as an attachment. Creates
// nothing in the portal - no account, no project, no todo.
export async function sendToEmail(input: { paperId: string; email: string }) {
  const { data: paper } = await supabaseAdmin
    .from("papers").select("storage_path, name")
    .eq("id", input.paperId).single();
  const { data: file } = await supabaseAdmin.storage
    .from("papers").download(paper!.storage_path);
  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({
    from: "OC Digital <no-reply@ocdigitalny.com>",
    to: input.email,
    subject: "Document from OC Digital: " + paper!.name,
    text: "Please find the document attached.",
    attachments: [{
      filename: paper!.name,
      content: Buffer.from(await file!.arrayBuffer()).toString("base64"),
    }],
  });
  await supabaseAdmin.from("paper_sends").insert({
    paper_id: input.paperId,
    mode: "email",
    email: input.email,
  });
  revalidatePath("/books");
}