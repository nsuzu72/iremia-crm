import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase/server";
import ProjectCard from "./project-card";
import NewProjectForm from "./new-project-form";

export default async function ProjectsPage() {
  await connection();
  const supabase = await getSupabase();
  const { data: projects } = await supabase
    .from("projects")
    .select("id, client_name, client_email, scope, notes, status_color, hours_saved, hours_saved_note")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Projects</h1>
        <NewProjectForm />
      </div>
      {projects && projects.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          No projects yet. Click "+ New Project" to onboard your first client.
        </p>
      )}
    </div>
  );
}