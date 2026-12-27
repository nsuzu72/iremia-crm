"use client";
import { useState, useTransition } from "react";
import { markProgress } from "./actions";

type Project = {
  id: string;
  client_name: string;
  client_email: string;
  scope: string;
  notes: string | null;
  status_color: "blue" | "yellow" | "red" | null;
  hours_saved: number | null;
  hours_saved_note: string | null;
};

export default function ProjectCard({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [color, setColor] = useState<"blue" | "yellow" | "red">(project.status_color ?? "blue");
  const [pending, startTransition] = useTransition();

  const statusPill =
    project.status_color === "red" ? "bg-red-100 text-red-700"
    : project.status_color === "yellow" ? "bg-yellow-100 text-yellow-800"
    : "bg-blue-100 text-blue-700";

  return (
    <div className="rounded-xl border bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-lg font-semibold">{project.client_name}</p>
          <p className="text-sm text-gray-500">{project.client_email}</p>
        </div>
        <span className={`rounded px-2 py-1 text-xs font-semibold ${statusPill}`}>
          {project.status_color ?? "blue"}
        </span>
      </div>

      <p className="mt-3 text-sm">{project.scope}</p>
      {project.notes && (
        <p className="mt-1 text-xs italic text-gray-500">{project.notes}</p>
      )}

      <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-50 p-3">
        <div>
          <p className="text-2xl font-bold text-[var(--primary)]">
            {project.hours_saved ?? 0}
          </p>
          <p className="text-xs text-gray-500">hours saved</p>
        </div>
        <p className="text-xs text-gray-500 max-w-[60%]">
          {project.hours_saved_note ?? "—"}
        </p>
      </div>

      <div className="mt-4 flex gap-2">
        <button onClick={() => setOpen(true)}
          className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white">
          Mark Progress
        </button>
        <button className="rounded-lg border px-3 py-1.5 text-sm text-gray-500">
          Analytics
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40"
             onClick={() => setOpen(false)}>
          <form
            onClick={(e) => e.stopPropagation()}
            action={(fd: FormData) => {
              startTransition(async () => {
                await markProgress({
                  projectId: project.id,
                  note: String(fd.get("note") || ""),
                  statusColor: color,
                });
                setOpen(false);
                setNote("");
              });
            }}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
          >
            <h2 className="mb-4 text-lg font-bold">Mark Progress — {project.client_name}</h2>
            <label className="block text-sm font-medium">Note
              <textarea name="note" rows={3} required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-1 block w-full rounded border px-3 py-2"
                placeholder="Reviewed AR aging — sent invoice reminders for 3 overdue accounts" />
            </label>
            <fieldset className="mt-3">
              <legend className="text-sm font-medium">Update status to:</legend>
              <div className="mt-2 flex gap-3">
                {(["blue", "yellow", "red"] as const).map((c) => (
                  <label key={c} className="flex items-center gap-1 text-sm">
                    <input type="radio" name="color" checked={color === c}
                      onChange={() => setColor(c)} />
                    {c}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)}
                className="rounded px-3 py-1.5 text-sm">Cancel</button>
              <button type="submit" disabled={pending}
                className="rounded bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50">
                {pending ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}