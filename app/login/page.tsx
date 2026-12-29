"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

/* Restyled login page (Part 3's logic, untouched — only the
   markup changed). Drop-in replacement for src/app/login/page.tsx. */

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const { createBrowserClient } = await import("@supabase/ssr");
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    const { error } = await supabase.auth.signInWithPassword({
      email, password,
    });
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <main className="band-dark flex min-h-screen items-center justify-center px-5 py-12">
      <div className="grid w-full max-w-[1060px] grid-cols-1 items-center gap-12 md:grid-cols-2">
        {/* Left: brand statement (hidden on small screens) */}
        <div className="hidden md:block">
          <span className="badge-solar mb-7">OC Digital</span>
          <h1 className="display-xl mb-6" style={{ color: "var(--on-dark)" }}>
            Your back office,<br />handled.
          </h1>
          <p className="max-w-[420px] text-[19px] leading-[1.45]"
            style={{ color: "var(--on-dark-mute)" }}>
            AR, AP, invoicing, work orders, and admin —
            run from one portal.
          </p>
        </div>

        {/* Right: sign-in card */}
        <form onSubmit={signIn}
          className="panel-strong space-y-6 bg-[var(--canvas)] p-8 sm:p-10">
          <div>
            <p className="overline mb-2">Portal Sign-In</p>
            <h2 className="display-md text-black">Welcome back.</h2>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div>
            <label className="field-label mb-1 block">Email</label>
            <input type="email" required placeholder="you@company.com"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="field-label mb-1 block">Password</label>
            <input type="password" required placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary w-full">
            Sign in
          </button>
        </form>
      </div>
    </main>
  );
}