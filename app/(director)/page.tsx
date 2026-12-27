import Link from "next/link";
import { getSupabase } from "@/lib/supabase/server";
import { connection } from "next/server";
export default async function Dashboard() {
    await connection();
    const supabase = await getSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    const { data: me } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user!.id)
        .single();
    const [leads, projects, meetings, vas] = await Promise.all([
        supabase.from("leads").select("id", { count: "exact", head: true })
            .eq("status", "pending"),
        supabase.from("projects").select("id", { count: "exact", head: true }),
        supabase.from("meetings").select("id", { count: "exact", head: true })
            .gte("starts_at", new Date().toISOString()),
        supabase.from("vas").select("id", { count: "exact", head: true }),
    ]);
    const cards = [
        ["Upcoming meetings", meetings.count, "/calendar"],
        ["Active projects", projects.count, "/projects"],
        ["Pending outreach", leads.count, "/outreach"],
        ["VAs on roster", vas.count, "/vaqa"],
    ] as const;
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Hello, {me?.display_name}</h1>
                <p className="text-sm text-[var(--muted)]">
                    {new Date().toLocaleDateString("en-US",
                        {
                            timeZone: "America/New_York", weekday: "long",
                            month: "long", day: "numeric"
                        })}
                </p>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {cards.map(([label, count, href]) => (
                    <Link key={href} href={href}
                        className="rounded-xl border bg-[var(--surface)] p-5
 shadow-sm transition hover:-translate-y-0.5
 hover:border-[var(--primary)]">
                        <p className="text-xs font-semibold uppercase
 tracking-wide text-[var(--muted)]">{label}</p>
                        <p className="mt-1 text-3xl font-bold">{count}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
}