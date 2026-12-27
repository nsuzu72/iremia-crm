"use client";
import { useState, useTransition } from "react";
import { saveProfile } from "./actions";

type Profile = {
  display_name: string | null;
  role: string | null;
  company: string | null;
  phone: string | null;
  working_hours: Record<string, [string, string]> | null;
  oa_match: boolean | null;
};

const DAYS = [
  ["mon", "Monday"],
  ["tue", "Tuesday"],
  ["wed", "Wednesday"],
  ["thu", "Thursday"],
  ["fri", "Friday"],
  ["sat", "Saturday"],
  ["sun", "Sunday"],
] as const;

export default function ProfileForm({ profile }: { profile: Profile | null }) {
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [company, setCompany] = useState(profile?.company ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [workingHours, setWorkingHours] = useState<Record<string, [string, string]>>(
    profile?.working_hours ?? {}
  );
  const [oaMatch, setOaMatch] = useState(profile?.oa_match ?? false);
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  const initials = (displayName || "?").slice(0, 2).toUpperCase();

  const setHours = (day: string, idx: 0 | 1, value: string) => {
    setWorkingHours((prev) => {
      const current = prev[day] ?? ["09:00", "17:00"];
      const next = [...current] as [string, string];
      next[idx] = value;
      return { ...prev, [day]: next };
    });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    startTransition(async () => {
      await saveProfile({
        displayName, company, phone, workingHours, oaMatch,
      });
      setSaved(true);
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Profile card */}
      <div className="flex items-center gap-4 rounded-xl border bg-[var(--surface)] p-5">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-lg font-bold text-white">
          {initials}
        </div>
        <div>
          <p className="text-lg font-semibold">{displayName || "Unnamed"}</p>
          <p className="text-sm capitalize text-[var(--muted)]">{profile?.role}</p>
          {profile?.company && <p className="text-sm text-[var(--muted)]">{profile.company}</p>}
        </div>
      </div>

      {/* Editable identity fields */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border bg-[var(--surface)] p-5 md:grid-cols-2">
        <label className="block text-sm font-medium">
          Display Name
          <input value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1 block w-full rounded border px-3 py-2" />
        </label>
        <label className="block text-sm font-medium">
          Company
          <input value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="mt-1 block w-full rounded border px-3 py-2" />
        </label>
        <label className="block text-sm font-medium md:col-span-2">
          Phone
          <input value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 block w-full rounded border px-3 py-2" />
        </label>
      </div>

      {/* Working Hours */}
      <div className="rounded-xl border bg-[var(--surface)] p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          Working Hours <span className="normal-case font-normal">(Eastern time, stored as HH:MM 24h)</span>
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-[var(--muted)]">
              <th className="p-2 text-left">Day</th>
              <th className="p-2 text-left">Start</th>
              <th className="p-2 text-left">End</th>
            </tr>
          </thead>
          <tbody>
            {DAYS.map(([key, label]) => {
              const hours = workingHours[key] ?? ["", ""];
              return (
                <tr key={key} className="border-b">
                  <td className="p-2 font-medium">{label}</td>
                  <td className="p-2">
                    <input type="time" value={hours[0]}
                      onChange={(e) => setHours(key, 0, e.target.value)}
                      className="rounded border px-2 py-1" />
                  </td>
                  <td className="p-2">
                    <input type="time" value={hours[1]}
                      onChange={(e) => setHours(key, 1, e.target.value)}
                      className="rounded border px-2 py-1" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* OA Match toggle */}
      <div className="flex items-start gap-3 rounded-xl border bg-[var(--surface)] p-5">
        <input type="checkbox" id="oaMatch" checked={oaMatch}
          onChange={(e) => setOaMatch(e.target.checked)}
          className="mt-1 h-4 w-4" />
        <label htmlFor="oaMatch" className="text-sm">
          <span className="font-semibold">OA Match</span>
          <p className="mt-1 text-[var(--muted)]">
            Restrict public bookings to slots where every Director is available — recommended for intern/trainee Directors.
          </p>
        </label>
      </div>

      {/* Save */}
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending}
          className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {pending ? "Saving…" : "Save Profile"}
        </button>
        {saved && <span className="text-sm text-green-600">Saved.</span>}
      </div>
    </form>
  );
}