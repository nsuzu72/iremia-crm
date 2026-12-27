import { createClient } from "@supabase/supabase-js";
import { getDaySlots, allDirectorIds } from "@/lib/calendar/availability";

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const directorId = params.get("directorId");
  const date = params.get("date");
  const oaMatch = params.get("oaMatch") === "true";
  if (!directorId || !date) {
    return Response.json({ error: "directorId and date are required" }, { status: 400 });
  }

  // Engine reads profiles + calendar tables, which anon RLS blocks —
  // so the public endpoint runs it with the service-role client.
  // (If your Part 3 admin client module exists, import that instead.)
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );

  const ids = oaMatch ? await allDirectorIds(admin) : [directorId];
  if (ids.length === 0) return Response.json({ slots: [] });

  const perDirector = await Promise.all(
    ids.map((id) => getDaySlots(id, date, admin)),
  );

  // Keep the 15-minute slots where EVERY involved director is blue.
  const blue = perDirector[0]
    .map((slot, i) =>
      perDirector.every((slots) => slots[i]?.status === "blue") ? slot : null,
    )
    .filter(Boolean);

  return Response.json({ slots: blue });
}