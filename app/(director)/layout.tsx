import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase/server";

const TABS = [
  ["Dashboard", "/"],
  ["Outreach", "/outreach"],
  ["Calendar", "/calendar"],
  ["Books", "/books"],
  ["Projects", "/projects"],
  ["VAQA", "/vaqa"],
  ["Profile", "/profile"],
] as const;

async function DirectorGate({ children }: { children: React.ReactNode }) {
  const supabase = await getSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: me } = await supabase
    .from("profiles")
    .select("display_name, role")
    .eq("id", user.id)
    .single();

  if (me?.role !== "director") {
    redirect("/app"); // clients never see the director shell
  }

  const initials = (me?.display_name ?? "?").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen">
      <nav className="flex h-14 items-center gap-8 border-b bg-[var(--surface)] px-6">
        <div className="flex items-center gap-2 font-bold text-[var(--primary)]">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--primary)] text-white">
            OC
          </span>
          OC Digital
        </div>
        <div className="flex flex-1 gap-1">
          {TABS.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="rounded-md px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-gray-100"
            >
              {label}
            </Link>
          ))}
        </div>
        <Link
          href="/profile"
          title={me?.display_name ?? undefined}
          className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white"
        >
          {initials}
        </Link>
      </nav>
      <main className="mx-auto max-w-7xl p-6">{children}</main>
    </div>
  );
}

export default function DirectorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen p-6">Loading...</div>}>
      <DirectorGate>{children}</DirectorGate>
    </Suspense>
  );
}