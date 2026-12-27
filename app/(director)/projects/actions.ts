"use server";
import { randomBytes } from "crypto";
import Stripe from "stripe"; 
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendClientCredentials } from "@/lib/email";
import { revalidatePath } from "next/cache";
import { getSupabase } from "@/lib/supabase/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!); // <-- NEW

export async function createProject(input: {
  leadId?: string | null;
  clientName: string;
  clientEmail: string;
  scope: string;
  notes: string;
}) {
  const tempPassword = randomBytes(12).toString("base64url");

  const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
    email: input.clientEmail,
    password: tempPassword,
    email_confirm: true, // no email-confirmation round trip
  });
  if (error) throw new Error(error.message);

  // Make sure this user has a profile row (the handle_new_user trigger
  // might not have fired if they were created via admin API)
  const { error: profileErr } = await supabaseAdmin.from("profiles").upsert({
  id: created.user!.id,
  display_name: input.clientName,
  role: "client",
});
if (profileErr) {
  console.error("Profile upsert failed:", profileErr);
  throw new Error("Profile upsert failed: " + profileErr.message);
}

const { data: project, error: projectErr } = await supabaseAdmin
  .from("projects")
  .insert({
    lead_id: input.leadId ?? null,
    client_profile_id: created!.user!.id,
    client_name: input.clientName,
    client_email: input.clientEmail,
    scope: input.scope,
    notes: input.notes,
  })
  .select("id")
  .single();
if (projectErr) {
  console.error("Project insert failed:", projectErr);
  throw new Error("Project insert failed: " + projectErr.message);
}

  await supabaseAdmin.from("todos").insert({
    project_id: project!.id,
    kind: "next_meeting",
    title: "Welcome — your first meeting",
  });

   // --- NEW: give this project a Stripe Customer, starting at $0 ---
  const customer = await stripe.customers.create({
    email: input.clientEmail,
    name: input.clientName,
  });
  await supabaseAdmin.from("stripe_customers").insert({
    project_id: project!.id,
    stripe_customer_id: customer.id,
  });
  // --- end new ---

  await sendClientCredentials(input.clientName, input.clientEmail, tempPassword);
  revalidatePath("/projects");
  return project!.id;
}

export async function markProgress(input: {
  projectId: string;
  note: string;
  statusColor: "blue" | "yellow" | "red";
}) {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  await supabase.from("progress_updates").insert({
    project_id: input.projectId,
    director_id: user.id,
    note: input.note,
  });
  await supabase.from("projects")
    .update({ status_color: input.statusColor })
    .eq("id", input.projectId);
  revalidatePath("/projects");
}