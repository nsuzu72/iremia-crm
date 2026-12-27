"use client";
import { useState } from "react";
import MeetingModal from "./meeting-modal";

export default function LeadRow({ lead, onContacted }: any) {
  const [confirming, setConfirming] = useState(false);
  const badge =
    lead.status === "contacted" ? "Contacted" : "Pending";
  const meeting = lead.meetings?.[0];

  return (
    <tr className="border-b hover:bg-gray-50">
      <td className="p-3 font-semibold">{lead.business}</td>
      <td className="p-3">{lead.owner}</td>
      <td className="p-3">{lead.phone}</td>
      <td className="p-3 italic text-[var(--muted)]">{lead.notes}</td>
      <td className="p-3">{meeting ? (
        <span className={
          "rounded px-2 py-1 text-xs font-semibold " +
          (meeting.conflict_status === "red"
            ? "bg-red-100 text-red-700"
            : meeting.conflict_status === "yellow"
              ? "bg-yellow-100 text-yellow-800"
              : "bg-blue-100 text-blue-700")}>
          [{meeting.meeting_type}] {new Date(meeting.starts_at)
            .toLocaleString("en-US",
              {
                timeZone: "America/New_York", month: "short",
                day: "numeric", hour: "numeric", minute: "2-digit"
              })}
        </span>) : <span className="text-xs">Not scheduled</span>}
      </td>
      <td className="p-3">
        <div className="flex gap-2">
          <form action={onContacted.bind(null, lead.id)}>
            <button title="Outreach completed"
              className="rounded p-1.5 text-green-600 hover:bg-green-50">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </button>
          </form>
          <button title="Meeting booked"
            onClick={() => setConfirming(true)}
            className="rounded p-1.5 text-amber-500 hover:bg-amber-50">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </button>
        </div>
      </td>
      {confirming && (
        <MeetingModal lead={lead}
          onClose={() => setConfirming(false)} />)}
    </tr>
  );
}