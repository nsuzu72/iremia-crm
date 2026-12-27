import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase/server";
import ProfileForm from "./profile-form";

export default async function ProfilePage() {
  await connection();
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase
    .from("profiles")
    .select("display_name, role, company, phone, working_hours, oa_match")
    .eq("id", user!.id)
    .single();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Profile</h1>
      <ProfileForm profile={me} />
    </div>
  );
}