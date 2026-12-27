import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { revalidatePath } from "next/cache";
import { recomputeMeetingsInRange } from "@/lib/calendar/availability";

const MEETING_MINUTES = 30; // intro call length — change it here

export async function POST(req: Request) {
  const { directorId, directorName, startsAt, oaMatch, firstName, email, phone } =
    await req.json();
  if (!directorId || !startsAt || !firstName || !email) {
    return Response.json({ error: "Missing required fields" }, { status: 400 });
  }

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );

  const endsAt = new Date(
    new Date(startsAt).getTime() + MEETING_MINUTES * 60_000,
  ).toISOString();
  const date = startsAt.slice(0, 10);

  // Match the email against leads; create the lead if new.
  const { data: existing } = await admin
    .from("leads").select("id, status").eq("email", email).limit(1);
  let leadId: string = existing?.[0]?.id;
  if (!leadId) {
    const { data: created } = await admin.from("leads").insert({
      business: `${firstName} (booking page)`,
      owner: firstName,
      phone: phone || null,
      email,
      status: "booked",
      contacted_at: new Date().toISOString(),
      director_id: directorId,
    }).select("id").single();
    leadId = created!.id;
  } else if (existing![0].status !== "booked") {
    await admin.from("leads")
      .update({ status: "booked", contacted_at: new Date().toISOString() })
      .eq("id", leadId);
  }

  const { error } = await admin.from("meetings").insert({
    lead_id: leadId,
    meeting_type: "Intro call",
    starts_at: startsAt,
    ends_at: endsAt,
    scope: oaMatch ? "all" : "one",
    director_id: directorId,
    source: "booking",
    conflict_status: "blue",
  });
  if (error) return Response.json({ error: error.message }, { status: 500 });

  // Honest conflict color + fresh director views.
  const dayStart = date + "T00:00:00Z";
  const dayEnd = new Date(Date.parse(dayStart) + 86_400_000).toISOString();
  await recomputeMeetingsInRange(dayStart, dayEnd, admin);
  revalidatePath("/calendar");
  revalidatePath("/outreach");

  const when = new Intl.DateTimeFormat("en-US", {
    weekday: "long", month: "long", day: "numeric",
    hour: "numeric", minute: "2-digit",
    timeZone: "America/New_York",
  }).format(new Date(startsAt));

  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({
    from: "OC Digital <hello@ocdigitalny.com>", // your Part 7 verified address
    to: email,
    subject: "Your intro call is booked",
    html: `<p>Hi ${firstName},</p>
      <p>Your intro call with ${directorName} is confirmed for <b>${when} Eastern</b>.</p>
      <p>We'll reach out if anything changes. Talk soon.</p>
      <p>— OC Digital</p>`,
  });

  return Response.json({ ok: true, when });
}