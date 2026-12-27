export interface RotationDay {
 status: "blue" | "yellow" | "red";
 start: string; end: string; // "08:00", "15:30"
}
export interface Rotation {
 numDays: number; // 4 for an A/B/C/D schedule
 titles: string[]; // ["Day A","Day B","Day C","Day D"]
 businessWeek: boolean; // Mon-Fri only when true
 anchorDate: string; // ISO date the rotation starts on
 perDay: RotationDay[]; // one entry per day of the rotation
}
// Which rotation day does `date` land on? Skips (snow days) push the
// rotation forward by one business day from that date onward, so a
// skip simply is NOT counted. Returns null when not in rotation.
export function rotationIndexFor(
 date: string, r: Rotation, skipDates: string[],
): number | null {
 const d = new Date(date + "T00:00:00Z");
 const anchor = new Date(r.anchorDate + "T00:00:00Z");
 if (d < anchor) return null;
 if (r.businessWeek &&
 (d.getUTCDay() === 0 || d.getUTCDay() === 6)) return null;
 let count = 0;
 for (let t = new Date(anchor); t <= d;
 t.setUTCDate(t.getUTCDate() + 1)) {
 const iso = t.toISOString().slice(0, 10);
 if (skipDates.includes(iso)) continue; // skip day: not counted
 if (r.businessWeek) {
 const dow = t.getUTCDay();
 if (dow === 0 || dow === 6) continue; // weekend: not counted
 }
 count++;
 }
 if (count === 0) return null;
 return (count - 1) % r.numDays;
}
