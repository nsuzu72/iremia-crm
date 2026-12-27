"use client";
import { useState } from "react";
import { skipDay, undoSkip, createRotation } from "./actions";

type Rotation = { id: string; titles: string[] };

export default function CalendarActions({ rotations }: { rotations: Rotation[] }) {
  const [skipOpen, setSkipOpen] = useState(false);
  const [undoOpen, setUndoOpen] = useState(false);
  const [rotOpen, setRotOpen] = useState(false);
  const [rotationId, setRotationId] = useState(rotations[0]?.id ?? "");

  return (
    <div className="flex gap-2">
      <button className="rounded-lg border px-3 py-1.5 text-sm text-gray-400" disabled title="Wire later">
        + Single Event
      </button>
      <button className="rounded-lg border px-3 py-1.5 text-sm text-gray-400" disabled title="Wire later">
        Recurring
      </button>
      <button onClick={() => setRotOpen(true)}
        className="rounded-lg border border-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-[var(--primary)]">
        Rotation
      </button>
      <button onClick={() => setSkipOpen(true)}
        className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-white">
        Skip / Snow Day
      </button>
      <button onClick={() => setUndoOpen(true)}
        className="rounded-lg border px-3 py-1.5 text-sm">
        Undo History
      </button>

      {rotOpen && <RotationModal onClose={() => setRotOpen(false)} />}
      {skipOpen && (
        <SkipModal rotations={rotations} rotationId={rotationId}
          setRotationId={setRotationId} onClose={() => setSkipOpen(false)} />
      )}
      {undoOpen && <UndoModal rotations={rotations} onClose={() => setUndoOpen(false)} />}
    </div>
  );
}

function RotationModal({ onClose }: { onClose: () => void }) {
  const [numDays, setNumDays] = useState(4);
  const [titlesStr, setTitlesStr] = useState("Day A, Day B, Day C, Day D");
  const [businessWeek, setBusinessWeek] = useState(true);
  const [anchorDate, setAnchorDate] = useState("2026-11-25");
  const [perDay, setPerDay] = useState(
    Array.from({ length: 4 }, () => ({
      status: "blue" as "blue" | "yellow" | "red",
      start: "10:45",
      end: "18:00",
    }))
  );

  const updateNumDays = (n: number) => {
    setNumDays(n);
    setPerDay(Array.from({ length: n }, (_, i) =>
      perDay[i] ?? { status: "blue" as const, start: "10:45", end: "18:00" }
    ));
  };

  const onSubmit = async (fd: FormData) => {
    const titles = titlesStr.split(",").map((s) => s.trim()).filter(Boolean);
    await createRotation({ numDays, titles, businessWeek, anchorDate, perDay });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40" onClick={onClose}>
      <form action={onSubmit} onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-lg font-bold">Create Rotation</h2>
        <label className="block text-sm font-medium">Number of days (1–10)
          <input type="number" min={1} max={10} value={numDays}
            onChange={(e) => updateNumDays(Number(e.target.value))}
            className="mt-1 block w-24 rounded border px-3 py-2" />
        </label>
        <label className="mt-3 block text-sm font-medium">Day titles (comma-separated)
          <input value={titlesStr}
            onChange={(e) => setTitlesStr(e.target.value)}
            className="mt-1 block w-full rounded border px-3 py-2" />
        </label>
        <label className="mt-3 block text-sm font-medium">Anchor date
          <input type="date" value={anchorDate}
            onChange={(e) => setAnchorDate(e.target.value)}
            className="mt-1 block w-full rounded border px-3 py-2" />
          <span className="mt-1 block text-xs text-gray-500">
            The day this rotation starts; it becomes Day 1 (index 0). Use 2026-11-25 to make Mon Nov 30 a Day D.
          </span>
        </label>
        <label className="mt-3 flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={businessWeek}
            onChange={(e) => setBusinessWeek(e.target.checked)} />
          Business week only (Mon–Fri)
        </label>

        <fieldset className="mt-4">
          <legend className="text-sm font-semibold">Per-day configuration</legend>
          <div className="mt-2 space-y-2">
            {perDay.map((day, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className="w-24 text-gray-500">
                  {titlesStr.split(",")[i]?.trim() ?? `Day ${i + 1}`}
                </span>
                <select value={day.status}
                  onChange={(e) => {
                    const next = [...perDay];
                    next[i] = { ...day, status: e.target.value as any };
                    setPerDay(next);
                  }}
                  className="rounded border px-2 py-1">
                  <option value="blue">blue</option>
                  <option value="yellow">yellow</option>
                  <option value="red">red</option>
                </select>
                <input type="time" value={day.start}
                  onChange={(e) => {
                    const next = [...perDay];
                    next[i] = { ...day, start: e.target.value };
                    setPerDay(next);
                  }}
                  className="rounded border px-2 py-1" />
                <span>→</span>
                <input type="time" value={day.end}
                  onChange={(e) => {
                    const next = [...perDay];
                    next[i] = { ...day, end: e.target.value };
                    setPerDay(next);
                  }}
                  className="rounded border px-2 py-1" />
              </div>
            ))}
          </div>
        </fieldset>

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose}
            className="rounded px-3 py-1.5 text-sm">Cancel</button>
          <button type="submit"
            className="rounded bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white">
            Create Rotation
          </button>
        </div>
      </form>
    </div>
  );
}

function SkipModal({ rotations, rotationId, setRotationId, onClose }: {
  rotations: Rotation[];
  rotationId: string;
  setRotationId: (v: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40" onClick={onClose}>
      <form
        action={async (fd: FormData) => {
          await skipDay(
            String(fd.get("rotationId")),
            String(fd.get("skipDate")),
            String(fd.get("reason") || ""),
          );
          onClose();
        }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
      >
        <h2 className="mb-4 text-lg font-bold">Skip / Snow Day</h2>
        <input type="hidden" name="rotationId" value={rotationId} />
        <label className="block text-sm font-medium">Rotation
          <select value={rotationId}
            onChange={(e) => setRotationId(e.target.value)}
            name="rotationId"
            className="mt-1 block w-full rounded border px-3 py-2">
            {rotations.length === 0 && <option value="">(no rotations yet — create one first)</option>}
            {rotations.map((r) => (
              <option key={r.id} value={r.id}>{r.titles?.join(" / ") ?? r.id}</option>
            ))}
          </select>
        </label>
        <label className="mt-3 block text-sm font-medium">Skip Date
          <input type="date" name="skipDate" required
            className="mt-1 block w-full rounded border px-3 py-2" />
        </label>
        <label className="mt-3 block text-sm font-medium">Reason
          <input type="text" name="reason"
            className="mt-1 block w-full rounded border px-3 py-2" />
        </label>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose}
            className="rounded px-3 py-1.5 text-sm">Cancel</button>
          <button type="submit" disabled={!rotationId}
            className="rounded bg-amber-500 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50">
            Skip Day
          </button>
        </div>
      </form>
    </div>
  );
}

function UndoModal({ rotations, onClose }: { rotations: Rotation[]; onClose: () => void }) {
  const [skips, setSkips] = useState<{ id: string; skip_date: string; reason: string | null }[] | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async (rotId: string) => {
    setLoading(true);
    const res = await fetch(`/api/rotation-skips?rotation_id=${rotId}`);
    const data = await res.json();
    setSkips(data.skips ?? []);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-bold">Undo Skip History</h2>
        {rotations.length === 0 ? (
          <p className="text-sm text-gray-500">No rotations exist yet.</p>
        ) : (
          <>
            <button onClick={() => load(rotations[0].id)}
              className="rounded border px-2 py-1 text-xs">
              Load skips for {rotations[0].titles?.join(" / ")}
            </button>
            {loading && <p className="mt-3 text-sm text-gray-500">Loading…</p>}
            {skips && skips.length === 0 && (
              <p className="mt-3 text-sm text-gray-500">No skips recorded for this rotation.</p>
            )}
            {skips && skips.length > 0 && (
              <ul className="mt-3 space-y-2">
                {skips.map((s) => (
                  <li key={s.id} className="flex items-center justify-between rounded border p-2">
                    <div>
                      <p className="text-sm font-medium">{s.skip_date}</p>
                      {s.reason && <p className="text-xs text-gray-500">{s.reason}</p>}
                    </div>
                    <button
                      onClick={async () => {
                        await undoSkip(s.id);
                        setSkips(skips.filter((x) => x.id !== s.id));
                      }}
                      className="rounded bg-red-500 px-2 py-1 text-xs font-semibold text-white"
                    >Undo</button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        <div className="mt-4 flex justify-end">
          <button onClick={onClose} className="rounded px-3 py-1.5 text-sm">Close</button>
        </div>
      </div>
    </div>
  );
}