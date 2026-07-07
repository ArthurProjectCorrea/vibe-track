"use client";

import { TaskStatus } from "@/lib/schemas/tasks";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { TaskCreateForm } from "./task-create-form";

interface TaskCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  statusId?: string;
  statuses: TaskStatus[];
}

export function TaskCreateDialog({
  open,
  onOpenChange,
  statusId,
  statuses,
}: TaskCreateDialogProps) {
  const currentStatusId =
    statusId || (statuses.length > 0 ? statuses[0].id : "");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl flex flex-col h-[90vh] max-h-[90vh] overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle>Create Task</DialogTitle>
          <DialogDescription>
            Add a new task to your board. Fill out the title and description
            below.
          </DialogDescription>
        </DialogHeader>

        <TaskCreateForm
          statusId={currentStatusId}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
