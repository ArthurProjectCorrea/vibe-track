"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createTask } from "@/app/actions/tasks";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { MdEditor } from "@/components/shared/md-editor";
import { DialogFooter } from "@/components/ui/dialog";

interface TaskCreateFormProps extends Omit<
  React.ComponentProps<"form">,
  "action"
> {
  onSuccess?: () => void;
  statusId: string;
}

export function TaskCreateForm({
  className,
  onSuccess,
  statusId,
  ...props
}: TaskCreateFormProps) {
  const [state, formAction, pending] = useActionState(createTask, null);
  const loadingToastId = useRef<string | number | null>(null);
  const [content, setContent] = useState("");

  const stateObj = state as {
    error?: string;
    success?: boolean;
    fieldErrors?: {
      title?: string[];
      content?: string[];
      status_id?: string[];
    };
  } | null;

  useEffect(() => {
    if (pending) {
      loadingToastId.current = toast.loading("Creating task...");
    } else {
      if (loadingToastId.current) {
        toast.dismiss(loadingToastId.current);
        loadingToastId.current = null;
      }
    }

    return () => {
      if (loadingToastId.current) {
        toast.dismiss(loadingToastId.current);
      }
    };
  }, [pending]);

  useEffect(() => {
    if (stateObj?.error) {
      toast.error(stateObj.error);
    } else if (stateObj?.success) {
      toast.success("Task created successfully!");
      onSuccess?.();
    }
  }, [stateObj, onSuccess]);

  const titleError = stateObj?.fieldErrors?.title?.[0];

  return (
    <form
      action={formAction}
      className={cn("flex flex-col flex-1 min-h-0", className)}
      {...props}
    >
      <input type="hidden" name="status_id" value={statusId} />
      <input type="hidden" name="content" value={content} />

      <FieldGroup className="flex-1 overflow-hidden p-2 gap-6">
        {/* Title Section */}
        <Field
          data-invalid={titleError ? true : undefined}
          className="shrink-0 gap-2"
        >
          <FieldLabel htmlFor="task-title" className="text-muted-foreground">
            Title
          </FieldLabel>
          <Input
            id="task-title"
            name="title"
            className="text-2xl bg-background"
            autoFocus
            placeholder="Task title"
            disabled={pending}
            aria-invalid={!!titleError}
          />
          {titleError && <FieldDescription>{titleError}</FieldDescription>}
        </Field>

        {/* Content Section */}
        <Field className="flex flex-col gap-2 flex-1 overflow-hidden">
          <FieldLabel className="text-muted-foreground">Description</FieldLabel>
          <div className="flex-1 overflow-hidden">
            <MdEditor
              value={content}
              onChange={setContent}
              placeholder="Type your description here..."
            />
          </div>
        </Field>
      </FieldGroup>

      <DialogFooter className="shrink-0 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => onSuccess?.()}
          disabled={pending}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          Save
        </Button>
      </DialogFooter>
    </form>
  );
}
