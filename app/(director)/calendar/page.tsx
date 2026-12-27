import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase/server";
import { getDaySlots, allDirectorIds } from "@/lib/calendar/availability";
import CalendarActions from "./calendar-actions";

export default async function CalendarPage() {
  await connection();
  const supabase = await getSupabase();

  // Current week (Mon-Sun) in America/New_York
  const now = new Date();
  const estString = now.toLocaleString("en-US", { timeZone: "America/New_York" });
  const estDate = new Date(estString);
  const dow = estDate.getDay();
  const monday = new Date(estDate);
  monday.setDate(estDate.getDate() - (dow === 0 ? 6 : dow - 1));

  const weekDates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    weekDates.push(d.toISOString().slice(0, 10));
  }

  const directorIds = await allDirectorIds(supabase);
  const { data: directors } = await supabase
    .from("profiles")
    .select("id, display_name")
    .in("id", directorIds)
    .order("display_name");

  const { data: rotations } = await supabase
    .from("rotations")
    .select("id, titles");

  // Build the slot grid: { date: { directorId: Slot[] } }
  const grid: Record<string, Record<string, any[]>> = {};
  for (const date of weekDates) {
    grid[date] = {};
    for (const dir of directors ?? []) {
      grid[date][dir.id] = await getDaySlots(dir.id, date);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Calendar</h1>
        <CalendarActions rotations={rotations ?? []} />
      </div>

      <div className="overflow-x-auto rounded-xl border bg-[var(--surface)]">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="sticky left-0 w-40 p-2 text-left bg-gray-50">Director</th>
              {weekDates.map((date) => (
                <th key={date} className="p-2 text-left whitespace-nowrap">
                  {new Date(date + "T12:00:00Z").toLocaleDateString("en-US", {
                    timeZone: "America/New_York",
                    weekday: "short", month: "short", day: "numeric",
                  })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(directors ?? []).map((dir) => (
              <tr key={dir.id} className="border-b">
                <td className="sticky left-0 p-2 font-medium bg-white">
                  {dir.display_name}
                </td>
                {weekDates.map((date) => {
                  const slots = grid[date][dir.id] ?? [];
                  return (
                    <td key={date} className="p-1 align-top">
                      <div className="flex flex-col gap-0.5 min-w-[24px]">
                        {slots.map((slot, i) => (
                          <div
                            key={i}
                            className={
                              "h-2.5 rounded-sm " +
                              (slot.status === "red"
                                ? "bg-red-400"
                                : slot.status === "yellow"
                                ? "bg-yellow-300"
                                : "bg-blue-200")
                            }
                            title={`${slot.start.slice(11, 16)} - ${slot.end.slice(11, 16)}`}
                          />
                        ))}
                        {slots.length === 0 && (
                          <span className="text-gray-400">—</span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
            {(directors ?? []).length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-gray-400">
                  No directors yet. Add a second director profile to see the grid populate.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}