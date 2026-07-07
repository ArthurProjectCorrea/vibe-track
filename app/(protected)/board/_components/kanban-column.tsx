import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Task, TaskStatus } from "@/lib/schemas/tasks";
import { KanbanCard } from "./kanban-card";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

export function KanbanColumn({
  status,
  tasks,
  onAddTask,
  onOpenTask,
  currentUser,
}: {
  status: TaskStatus;
  tasks: Task[];
  onAddTask?: () => void;
  onOpenTask?: (task: Task) => void;
  currentUser?: { name: string; avatar: string };
}) {
  const { setNodeRef } = useDroppable({
    id: status.id,
    data: {
      type: "Column",
      status,
    },
  });

  return (
    <div className="flex flex-col bg-muted/30 rounded-xl group/column w-full h-full">
      <div className="p-2.5 flex items-center justify-between shrink-0">
        <h3 className="font-semibold text-sm pl-1">{status.name}</h3>
        <div className="flex items-center justify-center px-2 py-0.5 rounded-full bg-background border text-[10px] font-medium text-muted-foreground shadow-sm">
          {tasks.length}
        </div>
      </div>

      <div
        ref={setNodeRef}
        className="flex flex-col gap-2 p-2.5 pt-0 flex-1 overflow-y-auto overflow-x-hidden"
      >
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <KanbanCard
              key={task.id}
              task={task}
              onOpen={() => onOpenTask?.(task)}
              currentUser={currentUser}
            />
          ))}
        </SortableContext>

        <div className="pt-1 opacity-0 group-hover/column:opacity-100 transition-opacity">
          <Button
            variant="outline"
            className="w-full text-muted-foreground hover:text-foreground justify-center"
            onClick={onAddTask}
          >
            <PlusIcon className="mr-2" />
            Add Task
          </Button>
        </div>
      </div>
    </div>
  );
}
