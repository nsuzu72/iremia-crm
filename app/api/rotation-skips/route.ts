import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const rotationId = req.nextUrl.searchParams.get("rotation_id");
  if (!rotationId) return NextResponse.json({ skips: [] });

  const supabase = await getSupabase();
  const { data: skips } = await supabase
    .from("rotation_skips")
    .select("id, skip_date, reason")
    .eq("rotation_id", rotationId)
    .order("skip_date", { ascending: false });

  return NextResponse.json({ skips: skips ?? [] });
}