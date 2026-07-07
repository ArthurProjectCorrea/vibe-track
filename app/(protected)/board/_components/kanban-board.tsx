"use client";

import { useState, useEffect } from "react";
import { Task, TaskStatus } from "@/lib/schemas/tasks";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { KanbanColumn } from "./kanban-column";
import { KanbanCard } from "./kanban-card";
import { updateTask } from "@/app/actions/tasks";
import { TaskSheet } from "./task-sheet";
import { TaskCreateDialog } from "./task-create-dialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PlusIcon, Columns2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function KanbanBoard({
  initialStatuses,
  initialTasks,
  currentUser,
}: {
  initialStatuses: TaskStatus[];
  initialTasks: Task[];
  currentUser: { id: string; name: string; avatar: string };
}) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  // Sincroniza o estado local quando os dados do servidor mudarem (via router.refresh)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTasks(initialTasks);
  }, [initialTasks]);

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [activeStatusId, setActiveStatusId] = useState<string>("");
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set());
  const storageKey = `vibe-track-hidden-cols-${currentUser.id}`;

  useEffect(() => {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setHiddenColumns(new Set(JSON.parse(stored)));
      } catch {}
    }
  }, [storageKey]);

  const editingTask = tasks.find((t) => t.id === editingTaskId) || null;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === "Task";
    const isOverTask = over.data.current?.type === "Task";
    const isOverColumn = over.data.current?.type === "Column";

    if (!isActiveTask) return;

    // Dropping a task over another task
    if (isActiveTask && isOverTask) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const overIndex = tasks.findIndex((t) => t.id === overId);

        if (tasks[activeIndex].status_id !== tasks[overIndex].status_id) {
          const newTasks = [...tasks];
          newTasks[activeIndex].status_id = tasks[overIndex].status_id;
          return arrayMove(newTasks, activeIndex, overIndex);
        }

        return arrayMove(tasks, activeIndex, overIndex);
      });
    }

    // Dropping a task over an empty column
    if (isActiveTask && isOverColumn) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const newTasks = [...tasks];
        newTasks[activeIndex].status_id = overId as string;
        return arrayMove(newTasks, activeIndex, activeIndex); // trigger re-render
      });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const activeIndex = tasks.findIndex((t) => t.id === activeId);
    const updatedTask = tasks[activeIndex];

    // Here we optimistically updated state in handleDragOver.
    // Now we must persist the new order/status to the database.
    // In a production app with many items, you'd calculate a fractional order value.
    // For simplicity, we just save the new status.
    try {
      const res = await updateTask(updatedTask.id, {
        status_id: updatedTask.status_id,
        order: activeIndex, // Using index as order for now
      });
      if (res?.error) {
        toast.error("Failed to move task");
        // Optionally revert state here if needed
      }
    } catch {
      toast.error("Unexpected error moving task");
    }
  };

  const openTask = (task: Task) => {
    setEditingTaskId(task.id);
    setIsSheetOpen(true);
  };

  const openNewTask = (status_id: string) => {
    setActiveStatusId(status_id);
    setIsCreateOpen(true);
  };

  const visibleStatuses = initialStatuses.filter(
    (s) => !hiddenColumns.has(s.id),
  );

  const toggleColumnVisibility = (statusId: string) => {
    setHiddenColumns((prev) => {
      const next = new Set(prev);
      if (next.has(statusId)) {
        next.delete(statusId);
      } else {
        next.add(statusId);
      }
      localStorage.setItem(storageKey, JSON.stringify(Array.from(next)));
      return next;
    });
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex items-center justify-end py-4 shrink-0 gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Columns2 />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {initialStatuses.map((status) => (
              <DropdownMenuCheckboxItem
                key={status.id}
                checked={!hiddenColumns.has(status.id)}
                onCheckedChange={() => toggleColumnVisibility(status.id)}
              >
                {status.name}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="default"
          onClick={() =>
            openNewTask(initialStatuses.length > 0 ? initialStatuses[0].id : "")
          }
        >
          <PlusIcon />
          Create Task
        </Button>
      </div>

      <div
        className="grid h-full w-full gap-3 pb-2"
        style={{
          gridTemplateColumns: `repeat(${visibleStatuses.length}, minmax(0, 1fr))`,
        }}
      >
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          {visibleStatuses.map((status) => {
            const columnTasks = tasks.filter((t) => t.status_id === status.id);
            return (
              <KanbanColumn
                key={status.id}
                status={status}
                tasks={columnTasks}
                onAddTask={() => openNewTask(status.id)}
                onOpenTask={openTask}
                currentUser={currentUser}
              />
            );
          })}

          <DragOverlay>
            {activeTask ? (
              <KanbanCard task={activeTask} currentUser={currentUser} />
            ) : null}
          </DragOverlay>
        </DndContext>

        <TaskSheet
          open={isSheetOpen}
          onOpenChange={setIsSheetOpen}
          task={editingTask}
          statuses={initialStatuses}
        />

        <TaskCreateDialog
          open={isCreateOpen}
          onOpenChange={setIsCreateOpen}
          statusId={activeStatusId}
          statuses={initialStatuses}
        />
      </div>
    </div>
  );
}
