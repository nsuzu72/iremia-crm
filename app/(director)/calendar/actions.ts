"use server";
import { getSupabase } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { recomputeMeetingsInRange } from "@/lib/calendar/availability";

export async function skipDay(rotationId: string, date: string, reason: string) {
  const supabase = await getSupabase();
  await supabase.from("rotation_skips").insert({
    rotation_id: rotationId,
    skip_date: date,
    reason,
  });
  await recomputeMeetingsInRange(
    date + "T00:00:00Z",
    date + "T23:59:59Z",
  );
  revalidatePath("/calendar");
}

export async function createRotation(input: {
  numDays: number;
  titles: string[];
  businessWeek: boolean;
  anchorDate: string;
  perDay: { status: "blue" | "yellow" | "red"; start: string; end: string }[];
}) {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  await supabase.from("rotations").insert({
    director_id: user.id,
    num_days: input.numDays,
    titles: input.titles,
    business_week: input.businessWeek,
    anchor_date: input.anchorDate,
    date_start: input.anchorDate, // same as anchor for first rotation
    per_day: input.perDay,
  });
  revalidatePath("/calendar");
}

export async function undoSkip(skipId: string) {
  const supabase = await getSupabase();
  await supabase.from("rotation_skips").delete().eq("id", skipId);
  // Recompute the next 30 days — undo could affect any future rotation day
  const now = new Date();
  const later = new Date(now);
  later.setDate(later.getDate() + 30);
  await recomputeMeetingsInRange(now.toISOString(), later.toISOString());
  revalidatePath("/calendar");
}