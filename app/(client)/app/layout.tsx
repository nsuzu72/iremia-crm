import Link from "next/link";
import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase/server";
import SwRegister from "./sw-register";

export const instant = false; // allow blocking render — this layout reads the session

export default async function ClientLayout(
  { children }: { children: React.ReactNode },
) {
  await connection();
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: project } = await supabase
    .from("projects")
    .select("id, client_name, status_color")
    .eq("client_profile_id", user!.id)
    .single();

  const { count: todoCount } = await supabase
    .from("todos")
    .select("id", { count: "exact", head: true })
    .eq("project_id", project?.id ?? "00000000-0000-0000-0000-000000000000")
    .eq("done", false);

  const tabs = [
    ["To-Do", "/app", todoCount ?? 0],
    ["Analytics", "/app/analytics", null],
    ["Contact", "/app/contact", null],
    ["Settings", "/app/settings", null],
  ] as const;

  return (
    <div className="mx-auto max-w-md md:max-w-2xl">
      <nav className="flex items-center gap-2 border-b p-3">
        <span className="font-bold text-[var(--primary)]">OC Digital</span>
        <span className="ml-auto flex gap-1">
          {tabs.map(([label, href, badge]) => (
            <Link key={href} href={href}
              className="relative rounded-md px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-gray-100">
              {label}
              {badge != null && badge > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center
                                 rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {badge}
                </span>
              )}
            </Link>
          ))}
        </span>
      </nav>
      <main className="p-4">{children}</main>
      <SwRegister />
    </div>
  );
}