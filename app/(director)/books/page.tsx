
import { connection } from "next/server";
import { Suspense } from "react";
import { getSupabase } from "@/lib/supabase/server";
import DictionaryPanel from "./dictionary-panel";
import PapersPanel from "./papers-panel";

async function BooksContent() {
  await connection();

  const supabase = await getSupabase();

  const [{ data: entries }, { data: papers }, { data: projects }] =
    await Promise.all([
      supabase.from("dictionary_entries").select("*").order("category"),
      supabase.from("papers").select("*").order("created_at", { ascending: false }),
      supabase.from("projects").select("id, client_name").order("client_name"),
    ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Books</h1>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DictionaryPanel entries={entries ?? []} />
        <PapersPanel papers={papers ?? []} projects={projects ?? []} />
      </div>
    </div>
  );
}

export default function BooksPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading books...</div>}>
      <BooksContent />
    </Suspense>
  );
}
