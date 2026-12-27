"use client";
import { useState } from "react";
import { addEntry } from "./actions";
import { CopyButton } from "./copy-button";

export default function DictionaryPanel({ entries }: {
  entries: { id: string; title: string; body: string; category: string }[];
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const filtered = entries.filter((e) =>
    (e.title + e.body + e.category).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section className="rounded-xl border bg-[var(--surface)] p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Dictionary / Copy Bank</h2>
        <button onClick={() => setOpen(true)}
          className="rounded-lg bg-[var(--primary)] px-3 py-1 text-xs font-semibold text-white">
          + Add Entry
        </button>
      </div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search entries…"
        className="mt-3 block w-full rounded border px-3 py-2 text-sm"
      />
      <div className="mt-3 max-h-[28rem] space-y-2 overflow-y-auto">
        {filtered.map((e) => (
          <div key={e.id} className="flex items-start justify-between gap-2 rounded border p-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold">{e.title}
                <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] uppercase text-gray-500">
                  {e.category}
                </span>
              </p>
              <p className="mt-0.5 whitespace-pre-wrap text-xs text-gray-600">{e.body}</p>
            </div>
            <CopyButton text={e.body} />
          </div>
        ))}
        {filtered.length === 0 && <p className="text-sm text-gray-400">No entries yet.</p>}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40" onClick={() => setOpen(false)}>
          <form action={async (fd: FormData) => {
            await addEntry({
              title: String(fd.get("title") || ""),
              body: String(fd.get("body") || ""),
              category: String(fd.get("category") || "general"),
            });
            setOpen(false);
          }} onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h3 className="mb-4 font-bold">New Entry</h3>
            <label className="block text-sm font-medium">Title
              <input name="title" required className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <label className="mt-3 block text-sm font-medium">Category
              <input name="category" placeholder="general / script / definition"
                className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <label className="mt-3 block text-sm font-medium">Body
              <textarea name="body" rows={4} required
                className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded px-3 py-1.5 text-sm">Cancel</button>
              <button type="submit" className="rounded bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}