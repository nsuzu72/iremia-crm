"use client";
import { useState } from "react";
import { bookMeeting } from "./actions";

export default function MeetingModal(
  { lead, onClose }: { lead: any; onClose: () => void },
) {
  const [when, setWhen] = useState("");

  async function confirm() {
    // datetime-local gives "2026-12-28T11:30" — Eastern, per the app's
    // display rule. Convert to a real UTC ISO before storing.
    const startsAt = new Date(when).toISOString();
    const endsAt = new Date(
      Date.parse(startsAt) + 30 * 60_000,
    ).toISOString();
    await bookMeeting({
      leadId: lead.id, type: "Intro call",
      startsAt, endsAt,
    });
    onClose();
  }

  return (
    <td colSpan={6} className="absolute inset-0 flex items-center justify-center bg-black/30">
      <div className="rounded-xl bg-[var(--surface)] p-6 shadow-xl">
        <p className="font-semibold">Add meeting to calendar now?</p>
        <input type="datetime-local" value={when}
          onChange={(e) => setWhen(e.target.value)}
          className="mt-3 w-full rounded border px-3 py-2 text-sm" />
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose}
            className="rounded px-3 py-1.5 text-sm text-[var(--muted)]">
            Cancel
          </button>
          <button onClick={confirm} disabled={!when}
            className="rounded-lg bg-[var(--primary)] px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-40">
            Book it
          </button>
        </div>
      </div>
    </td>
  );
}