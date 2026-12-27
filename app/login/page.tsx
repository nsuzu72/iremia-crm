"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
        const { error } = await supabase.auth.signInWithPassword(
            { email, password },
        );
        // after successful sign-in, before router.push("/") or redirect:
        const { data: { user } } = await supabase.auth.getUser();
        const { data: profile } = await supabase
            .from("profiles").select("role").eq("id", user!.id).single();
        router.push(profile?.role === "client" ? "/app" : "/");
        if (error) { setError(error.message); return; }
        router.push("/");
        router.refresh();
    }
    return (
        <form onSubmit={signIn} className="mx-auto mt-40 max-w-sm space-y-4 p-6">
            <h1 className="text-xl font-bold">OC Digital Portal</h1>
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <input type="email" required placeholder="Email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded border p-2" />
            <input type="password" required placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded border p-2" />
            <button className="w-full rounded bg-[#0f4c81] p-2 text-white">
                Sign in
            </button>
        </form>
    );
}