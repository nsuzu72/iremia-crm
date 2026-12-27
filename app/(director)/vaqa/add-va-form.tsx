"use client";
import { useState } from "react";
import { addVa } from "./actions";

export default function AddVaForm() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}
        className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white">
        + Add VA
      </button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40"
             onClick={() => setOpen(false)}>
          <form action={async (fd: FormData) => {
            await addVa({
              name: String(fd.get("name") || ""),
              source: String(fd.get("source") || ""),
              notes: String(fd.get("notes") || ""),
            });
            setOpen(false);
          }} onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-lg font-bold">Add VA</h2>
            <label className="block text-sm font-medium">Name
              <input name="name" required
                className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <label className="mt-3 block text-sm font-medium">Source
              <input name="source" placeholder="Upwork / referral / Fiverr"
                className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <label className="mt-3 block text-sm font-medium">Designated Tasks
              <textarea name="notes" rows={3}
                placeholder="AR data entry, invoice filing, monthly reconciliation…"
                className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <p className="mt-2 text-xs text-gray-500">
              Roster only — no account, no email, no sheet. Just for reference.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)}
                className="rounded px-3 py-1.5 text-sm">Cancel</button>
              <button type="submit"
                className="rounded bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white">
                Save VA
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}