"use client";
import { useEffect, useState } from "react";
import { changePassword } from "./actions";

export default function SettingsCards() {
  const [dark, setDark] = useState(false);
  const [pw, setPw] = useState("");
  const [pwMsg, setPwMsg] = useState("");

  useEffect(() => {
    setDark(localStorage.getItem("oc-theme") === "dark");
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("oc-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-white p-4">
        <p className="text-sm font-semibold">Appearance</p>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={dark} onChange={toggle} />
          Dark mode (saved on this device)
        </label>
      </div>

      <div className="rounded-xl border bg-white p-4">
        <p className="text-sm font-semibold">Account Security</p>
        <form
          action={async (fd: FormData) => {
            const p = String(fd.get("password") || "");
            if (p.length < 8) { setPwMsg("Minimum 8 characters."); return; }
            try {
              await changePassword(p);
              setPwMsg("Password updated.");
              setPw("");
            } catch (e: any) {
              setPwMsg(e.message);
            }
          }}
          className="mt-2 space-y-2">
          <input type="password" name="password" placeholder="New password"
            value={pw} onChange={(e) => setPw(e.target.value)}
            className="block w-full rounded border px-3 py-2" />
          <button className="rounded bg-[var(--primary)] px-3 py-1.5 text-sm font-semibold text-white">
            Update password
          </button>
          {pwMsg && <p className="text-xs text-gray-500">{pwMsg}</p>}
        </form>
      </div>

      <div className="rounded-xl border bg-white p-4">
        <p className="text-sm font-semibold">Billing</p>
        <button disabled title="Becomes the Stripe portal link in Part 12"
          className="mt-2 rounded border px-3 py-1.5 text-sm text-gray-400">
          Manage billing
        </button>
      </div>
    </div>
  );
}