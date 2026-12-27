"use client";
import { useState } from "react";
import { createProject } from "./actions";

export default function NewProjectForm() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}
        className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white">
        + New Project
      </button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40"
             onClick={() => setOpen(false)}>
          <form
            action={async (fd: FormData) => {
              await createProject({
                leadId: fd.get("leadId") ? String(fd.get("leadId")) : null,
                clientName: String(fd.get("clientName") || ""),
                clientEmail: String(fd.get("clientEmail") || ""),
                scope: String(fd.get("scope") || ""),
                notes: String(fd.get("notes") || ""),
              });
              setOpen(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
          >
            <h2 className="mb-4 text-lg font-bold">New Project</h2>
            <p className="mb-3 text-xs text-gray-500">
              This creates the client's auth account with a temp password and emails it to them.
              Use your own Resend signup email for testing.
            </p>
            <label className="block text-sm font-medium">Client Name
              <input name="clientName" required
                className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <label className="mt-3 block text-sm font-medium">Client Email
              <input name="clientEmail" type="email" required
                className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <label className="mt-3 block text-sm font-medium">Scope
              <input name="scope" required
                placeholder="AR, AP, monthly reconciliation"
                className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <label className="mt-3 block text-sm font-medium">Notes
              <textarea name="notes" rows={2}
                className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)}
                className="rounded px-3 py-1.5 text-sm">Cancel</button>
              <button type="submit"
                className="rounded bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white">
                Create & Email Client
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}