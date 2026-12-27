import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase/server";
import { markTodoDone } from "./actions";
import TodoItem from "./todo-item";

const KIND_LABEL: Record<string, string> = {
  paperwork: "Paperwork — upload or download",
  text_form: "Information request",
  next_meeting: "Next meeting",
};

export const instant = false; // allow blocking render — this layout reads the session

export default async function ClientTodo() {
  await connection();
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: project } = await supabase
    .from("projects").select("id")
    .eq("client_profile_id", user!.id).single();

  const { data: todos } = await supabase
    .from("todos").select("*")
    .eq("project_id", project?.id ?? "00000000-0000-0000-0000-000000000000")
    .eq("done", false)
    .order("created_at");

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Your To-Do list</h1>
      {todos && todos.length > 0 ? todos.map((t) => (
        <TodoItem key={t.id} todo={t} onDone={markTodoDone} />
      )) : (
        <p className="text-sm text-gray-500">Nothing pending. You're all caught up.</p>
      )}
    </div>
  );
}