"use client";
import { removeVa } from "./actions";

export default function VaRow({ va }: {
  va: { id: string; name: string; source: string | null; notes: string | null;
        status: string; created_at: string };
}) {
  return (
    <tr className="border-b hover:bg-gray-50">
      <td className="p-3 font-semibold">{va.name}</td>
      <td className="p-3">{va.source ?? "—"}</td>
      <td className="p-3 text-gray-600">{va.notes ?? "—"}</td>
      <td className="p-3 text-xs text-[var(--muted)]">
        {new Date(va.created_at).toLocaleDateString("en-US", { timeZone: "America/New_York" })}
      </td>
      <td className="p-3 text-right">
        <form action={removeVa.bind(null, va.id)}>
          <button className="rounded border px-2 py-1 text-xs text-red-500 hover:bg-red-50"
            title="Remove from roster">
            Remove
          </button>
        </form>
      </td>
    </tr>
  );
}