"use client";
import { useEffect, useState } from "react";

type Director = { id: string; display_name: string; oa_match: boolean };

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    hour: "numeric", minute: "2-digit", timeZone: "America/New_York",
  }).format(new Date(iso));

export default function BookingForm({ directors }: { directors: Director[] }) {
  const [directorId, setDirectorId] = useState(directors[0]?.id ?? "");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<{ start: string }[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const director = directors.find((d) => d.id === directorId);

  useEffect(() => {
    if (!directorId || !date) return setSlots([]);
    setSelected(null);
    fetch(`/api/book/slots?directorId=${directorId}&date=${date}` +
      `&oaMatch=${director?.oa_match}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots ?? []));
  }, [directorId, date]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        directorId,
        directorName: director?.display_name,
        startsAt: selected,
        oaMatch: director?.oa_match,
        firstName, email, phone,
      }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error ?? "Booking failed, try again.");
    setDone(data.when);
  }

  if (done) {
    return (
      <div className="mt-6 rounded-xl border bg-[var(--surface)] p-6">
        <p className="text-lg font-semibold">You're booked.</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {done} Eastern — a confirmation email is on its way to {email}.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <select value={directorId} onChange={(e) => setDirectorId(e.target.value)}
        className="w-full rounded border bg-[var(--surface)] px-3 py-2 text-sm">
        {directors.map((d) => (
          <option key={d.id} value={d.id}>
            {d.display_name}{d.oa_match ? " (team call — all directors)" : ""}
          </option>
        ))}
      </select>

      <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
        className="w-full rounded border bg-[var(--surface)] px-3 py-2 text-sm" />

      {slots.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {slots.map((s) => (
            <button key={s.start} type="button"
              onClick={() => setSelected(s.start)}
              className={
                "rounded-lg border px-2 py-2 text-sm " +
                (selected === s.start
                  ? "border-[var(--primary)] bg-[var(--primary)] font-semibold text-white"
                  : "bg-[var(--surface)] hover:border-[var(--primary)]")
              }>
              {fmt(s.start)}
            </button>
          ))}
        </div>
      )}
      {date && slots.length === 0 && (
        <p className="text-sm text-[var(--muted)]">
          No open slots that day — try another date.
        </p>
      )}

      {selected && (
        <form onSubmit={submit}
          className="space-y-3 rounded-xl border bg-[var(--surface)] p-4">
          <p className="text-xs uppercase text-[var(--muted)]">
            Your slot: {fmt(selected)} Eastern
          </p>
          <input value={firstName} onChange={(e) => setFirstName(e.target.value)}
            placeholder="First name" required
            className="w-full rounded border px-3 py-2 text-sm" />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="Email" required
            className="w-full rounded border px-3 py-2 text-sm" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (optional)"
            className="w-full rounded border px-3 py-2 text-sm" />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit"
            className="w-full rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white">
            Book this call
          </button>
        </form>
      )}
    </div>
  );
}