import { getSupabase } from "@/lib/supabase/server";
import { rotationIndexFor, type Rotation } from "./rotation";

export type Status = "blue" | "yellow" | "red";

export type Slot = {
  start: string;  // ISO timestamp
  end: string;    // ISO timestamp
  status: Status;
};

const PRECEDENCE: Record<Status, number> = { blue: 0, yellow: 1, red: 2 };

// 15-minute slots covering a director's working hours for one date.
// Later blocks overwrite earlier ones: red beats yellow beats blue.
export async function getDaySlots(directorId: string, date: string, db?: any): Promise<Slot[]> {
  const supabase = db ?? await getSupabase();
  const { data: profile } = await supabase
    .from("profiles").select("working_hours, oa_match")
    .eq("id", directorId).single();
  const wh: Record<string, [string, string]> = profile?.working_hours ?? {};
  const dayKey = dateKey(date);
  if (!wh[dayKey]) return [];
  const slots = buildBlueSlots(date, wh[dayKey]);

  const { data: events } = await supabase
    .from("calendar_events")
    .select("starts_at, ends_at, status, director_id")
    .gte("starts_at", date + "T00:00:00Z")
    .lt("starts_at", nextDate(date) + "T00:00:00Z");
  for (const ev of events ?? []) {
    if (ev.director_id && ev.director_id !== directorId) continue;
    paint(slots, ev.starts_at, ev.ends_at, ev.status);
  }

  await paintRecurring(slots, supabase, directorId, date);
  await paintRotation(slots, supabase, directorId, date);
  return slots;
}

function dateKey(d: string) {
  return ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]
    [new Date(d + "T12:00:00Z").getUTCDay()];
}

function nextDate(date: string): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function buildBlueSlots(date: string, hours: [string, string]): Slot[] {
  const [sh, sm] = hours[0].split(":").map(Number);
  const [eh, em] = hours[1].split(":").map(Number);
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  const slots: Slot[] = [];
  for (let m = startMin; m + 15 <= endMin; m += 15) {
    const s = new Date(date + "T00:00:00Z");
    s.setUTCMinutes(m);
    const e = new Date(s);
    e.setUTCMinutes(m + 15);
    slots.push({ start: s.toISOString(), end: e.toISOString(), status: "blue" });
  }
  return slots;
}

function paint(slots: Slot[], startsAt: string, endsAt: string, status: Status) {
  for (const slot of slots) {
    if (slot.end > startsAt && slot.start < endsAt) {
      if (PRECEDENCE[status] > PRECEDENCE[slot.status]) slot.status = status;
    }
  }
}

async function paintRecurring(slots: Slot[], supabase: any, directorId: string, date: string) {
  const dayKey = dateKey(date);
  const { data: rules } = await supabase
    .from("recurring_rules")
    .select("day_of_week, start_time, end_time, status")
    .eq("director_id", directorId)
    .eq("day_of_week", dayKey);
  for (const rule of rules ?? []) {
    paint(slots, `${date}T${rule.start_time}:00Z`, `${date}T${rule.end_time}:00Z`, rule.status);
  }
}

async function paintRotation(slots: Slot[], supabase: any, directorId: string, date: string) {
  const { data: rotation } = await supabase
    .from("rotations")
    .select("*")
    .eq("director_id", directorId)
    .lte("anchor_date", date)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();
  if (!rotation) return;

  const { data: skips } = await supabase
    .from("rotation_skips")
    .select("skip_date")
    .eq("rotation_id", rotation.id);

  const r: Rotation = {
    numDays: rotation.num_days,
    titles: rotation.titles ?? [],
    businessWeek: rotation.business_week ?? true,
    anchorDate: rotation.anchor_date,
    perDay: rotation.per_day ?? [],
  };
  const idx = rotationIndexFor(date, r, (skips ?? []).map((s: any) => s.skip_date));
  if (idx === null) return;
  const day = r.perDay[idx];
  if (!day) return;
  paint(slots, `${date}T${day.start}:00Z`, `${date}T${day.end}:00Z`, day.status);
}

// --- Step 8 helpers ---
export function overlaps(slot: Slot, startsAt: string, endsAt: string): boolean {
  return slot.end > startsAt && slot.start < endsAt;
}

export async function allDirectorIds(supabase: any): Promise<string[]> {
  const { data } = await supabase.from("profiles").select("id").eq("role", "director");
  return (data ?? []).map((row: any) => row.id);
}

// Step 8: recompute meeting conflict status across a range.
// Call at the end of bookMeeting, skipDay, undoSkip, and any event insert.
export async function recomputeMeetingsInRange(fromISO: string, toISO: string, db?: any) {
  const supabase = db ?? await getSupabase();
  const { data: meetings } = await supabase
    .from("meetings").select("*")
    .gte("starts_at", fromISO).lt("starts_at", toISO);
  for (const m of meetings ?? []) {
    const involved = m.scope === "all"
      ? await allDirectorIds(supabase) : [m.director_id];
    let worst: Status = "blue";
    for (const id of involved) {
      const slots = await getDaySlots(id, m.starts_at.slice(0, 10), supabase);
      const hit = slots.find((s) => overlaps(s, m.starts_at, m.ends_at));
      if (hit?.status === "red") { worst = "red"; break; }
      if (hit?.status === "yellow") worst = "yellow";
    }
    if (worst !== m.conflict_status) {
      await supabase.from("meetings")
        .update({ conflict_status: worst }).eq("id", m.id);
    }
  }
}