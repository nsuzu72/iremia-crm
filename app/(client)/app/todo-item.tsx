"use client";
import Link from "next/link";
import { useState } from "react";
import { downloadPaperwork } from "./actions";



export default function TodoItem({ todo, onDone }: any) {
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const handleDownload = async () => {
    try {
      const url = await downloadPaperwork(todo.id);
      setDownloadUrl(url);
    } catch (error) {
      console.error("Error downloading paperwork:", error);
    }
  };

  return (
    <div className="rounded-xl border bg-white p-4">
      <p className="text-xs font-semibold uppercase text-[var(--muted)]">
        {KIND_LABEL[todo.kind] ?? todo.kind}
      </p>
      <p className="mt-1 text-sm font-medium">{todo.title}</p>

      {todo.kind === "next_meeting" && (
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-gray-500">{todo.payload?.date ?? "Date TBD"}</span>
          <Link href="/app/contact?subject=Meeting change request"
            className="text-xs font-semibold text-[var(--primary)]">
            Request Change
          </Link>
        </div>
      )}

      {todo.kind === "paperwork" && (
        <div className="mt-2 flex gap-2">
          <button
            onClick={async () => {
              setBusy(true);
              try {
                const url = await downloadPaperwork(todo.id);
                window.open(url, "_blank");
              } catch (e: any) {
                alert(e.message);
              } finally {
                setBusy(false);
              }
            }}
            disabled={busy}
            className="rounded border px-2 py-1 text-xs disabled:opacity-50"
          >
            {busy ? "Opening…" : "Download"}
          </button>
          <label className="rounded bg-[var(--primary)] px-2 py-1 text-xs text-white">
            Upload<input type="file" className="hidden" />
          </label>
        </div>
      )}

      <form action={onDone.bind(null, todo.id)} className="mt-3">
        <button className="text-xs text-gray-400 hover:text-green-600">
          Mark done ✓
        </button>
      </form>
    </div>
  );
}

const KIND_LABEL: Record<string, string> = {
  paperwork: "Paperwork — upload or download",
  text_form: "Information request",
  next_meeting: "Next meeting",
};