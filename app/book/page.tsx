import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import BookingForm from "./booking-form";

export const metadata = { title: "Book a call — OC Digital" };

async function getPublicDirectors() {
  "use cache";
  cacheLife("hours");

  // public_directors is the one RLS-exempt view — the anon key is enough.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  const { data: directors } = await supabase
    .from("public_directors")
    .select("id, display_name, oa_match");

  return directors ?? [];
}

export default async function BookPage() {
  const directors = await getPublicDirectors();

  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <h1 className="text-2xl font-bold">Book an intro call</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Pick a director, a day, and a time that works. No account needed.
      </p>
      <BookingForm directors={directors} />
    </main>
  );
}