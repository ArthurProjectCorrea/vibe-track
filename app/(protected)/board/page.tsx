import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { KanbanBoard } from "./_components/kanban-board";
import { PageHeader } from "@/components/shared/page-header";

export default async function BoardPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: statuses } = await supabase
    .from("task_statuses")
    .select("*")
    .order("order", { ascending: true });

  const { data: tasks } = await supabase
    .from("tasks")
    .select("*")
    .eq("created_by", user?.id)
    .order("order", { ascending: true });

  const currentUser = {
    id: user?.id || "anon",
    name:
      user?.user_metadata?.name ||
      user?.user_metadata?.full_name ||
      user?.email?.split("@")[0] ||
      "User",
    avatar: user?.user_metadata?.avatar_url || "",
  };

  return (
    <>
      <PageHeader items={[{ label: "Board" }]} />
      <div className="flex flex-col flex-1 min-h-0 px-2 pb-2 md:px-4 md:pb-4">
        <KanbanBoard
          initialStatuses={statuses || []}
          initialTasks={tasks || []}
          currentUser={currentUser}
        />
      </div>
    </>
  );
}
