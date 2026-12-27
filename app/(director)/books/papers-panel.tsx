"use client";
import { useState } from "react";
import { uploadPaper, viewPaper, sendToPortal, sendToEmail } from "./actions";

export default function PapersPanel({ papers, projects }: {
  papers: { id: string; name: string; storage_path: string; kind: string }[];
  projects: { id: string; client_name: string }[];
}) {
  const [portalFor, setPortalFor] = useState<string | null>(null);
  const [emailFor, setEmailFor] = useState<string | null>(null);
  const paper = papers.find((p) => p.id === (portalFor ?? emailFor));

  return (
    <section className="rounded-xl border bg-[var(--surface)] p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Papers</h2>
        <label className="cursor-pointer rounded-lg bg-[var(--primary)] px-3 py-1 text-xs font-semibold text-white">
          + Upload
          <input type="file" className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const fd = new FormData();
              fd.set("file", f);
              await uploadPaper(fd);
              e.target.value = "";
            }} />
        </label>
      </div>
      <div className="mt-3 space-y-2">
        {papers.map((p) => (
          <div key={p.id} className="flex items-center justify-between rounded border p-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">{p.name}</p>
              <p className="text-[10px] uppercase text-gray-400">{p.kind}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <button
                onClick={async () => window.open(await viewPaper(p.storage_path), "_blank")}
                className="rounded border px-2 py-1 text-xs">
                View
              </button>
              <button onClick={() => setPortalFor(p.id)}
                className="rounded bg-[var(--primary)] px-2 py-1 text-xs font-semibold text-white">
                Portal →
              </button>
              <button onClick={() => setEmailFor(p.id)}
                className="rounded bg-amber-500 px-2 py-1 text-xs font-semibold text-white">
                Email →
              </button>
            </div>
          </div>
        ))}
        {papers.length === 0 && <p className="text-sm text-gray-400">No papers uploaded yet.</p>}
      </div>

      {/* Portal picker */}
      {portalFor && paper && (
        <Modal onClose={() => setPortalFor(null)} title="Send to Portal">
          <form action={async (fd: FormData) => {
            await sendToPortal({
              paperId: paper.id,
              projectId: String(fd.get("projectId")),
              title: String(fd.get("title") || "") || paper.name,
            });
            setPortalFor(null);
          }}>
            <p className="mb-3 text-xs text-gray-500">
              Creates a paperwork To-Do for the chosen client. No account or project is created.
            </p>
            <label className="block text-sm font-medium">Project
              <select name="projectId" required className="mt-1 block w-full rounded border px-3 py-2">
                {projects.map((pr) => (
                  <option key={pr.id} value={pr.id}>{pr.client_name}</option>
                ))}
              </select>
            </label>
            <label className="mt-3 block text-sm font-medium">To-Do title
              <input name="title" defaultValue={paper.name}
                className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <button type="submit"
              className="mt-4 w-full rounded bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white">
              Send to Portal
            </button>
          </form>
        </Modal>
      )}

      {/* Email ask */}
      {emailFor && paper && (
        <Modal onClose={() => setEmailFor(null)} title="Send to Email">
          <form action={async (fd: FormData) => {
            await sendToEmail({ paperId: paper.id, email: String(fd.get("email")) });
            setEmailFor(null);
          }}>
            <p className="mb-3 text-xs text-gray-500">
              Sends the file as an attachment. Nothing is created in the portal.
            </p>
            <label className="block text-sm font-medium">Recipient email
              <input type="email" name="email" required
                className="mt-1 block w-full rounded border px-3 py-2" />
            </label>
            <button type="submit"
              className="mt-4 w-full rounded bg-amber-500 px-3 py-1.5 text-sm font-semibold text-white">
              Send Email
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}

function Modal({ title, children, onClose }: {
  title: string; children: React.ReactNode; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <h3 className="mb-3 font-bold">{title}</h3>
        {children}
        <button onClick={onClose} className="mt-3 w-full rounded px-3 py-1.5 text-sm">Cancel</button>
      </div>
    </div>
  );
}