"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { sendContactMessage } from "./actions";

export default function ContactForm() {
  const params = useSearchParams();
  const [sent, setSent] = useState(false);

  return (
    <form
      action={async (fd: FormData) => {
        await sendContactMessage(String(fd.get("subject") || ""), String(fd.get("message") || ""));
        setSent(true);
      }}
      className="space-y-3 rounded-xl border bg-white p-4">
      <label className="block text-sm font-medium">Subject
        <input name="subject" required defaultValue={params.get("subject") ?? ""}
          className="mt-1 block w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm font-medium">Message
        <textarea name="message" rows={5} required
          className="mt-1 block w-full rounded border px-3 py-2" />
      </label>
      <button className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white">
        Send
      </button>
      {sent && <p className="text-sm text-green-600">Message sent. We'll reply by email.</p>}
    </form>
  );
}