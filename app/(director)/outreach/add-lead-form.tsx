"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { addLead } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}
      className="rounded bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50">
      {pending ? "Saving…" : "Save Lead"}
    </button>
  );
}

export default function AddLeadForm() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white"
      >
        + Add Lead
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40"
          onClick={() => setOpen(false)}
        >
          <form
            action={async (formData: FormData) => {
              await addLead(formData);
              setOpen(false);
            }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
          >
            <h2 className="mb-4 text-lg font-bold">New Lead</h2>

            <label className="block text-sm font-medium">
              Business
              <input
                name="business"
                required
                className="mt-1 block w-full rounded border px-3 py-2"
              />
            </label>

            <label className="mt-3 block text-sm font-medium">
              Owner
              <input
                name="owner"
                className="mt-1 block w-full rounded border px-3 py-2"
              />
            </label>

            <label className="mt-3 block text-sm font-medium">
              Phone
              <input
                name="phone"
                className="mt-1 block w-full rounded border px-3 py-2"
              />
            </label>

            <label className="mt-3 block text-sm font-medium">
              Notes
              <textarea
                name="notes"
                rows={3}
                className="mt-1 block w-full rounded border px-3 py-2"
              />
            </label>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded px-3 py-1.5 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white"
              >
                Save Lead
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
