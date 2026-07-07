"use client";

import { useState, useEffect } from "react";
import { Task, TaskStatus } from "@/lib/schemas/tasks";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MdEditor } from "@/components/shared/md-editor";
import { updateTask, deleteTask } from "@/app/actions/tasks";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { MoreHorizontal, Edit, Copy, Check, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface TaskSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
  statuses: TaskStatus[];
}

export function TaskSheet({
  open,
  onOpenChange,
  task,
  statuses,
}: TaskSheetProps) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [currentStatusId, setCurrentStatusId] = useState("");

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Reset state when opening/changing task
  useEffect(() => {
    if (open && task) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTitle(task.title);
      setContent(task.content || "");
      setCurrentStatusId(task.status_id);
      setIsEditingTitle(false);
      setIsEditingContent(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task?.id]);

  const handleUpdate = async (
    field: "title" | "content" | "status",
    value: string,
  ) => {
    if (!task) return;
    setIsSubmitting(true);
    const promise = updateTask(task.id, {
      [field === "status" ? "status_id" : field]: value,
    }).then((res) => {
      if (res?.error) throw new Error(res.error);
      if (field === "title") setIsEditingTitle(false);
      if (field === "content") setIsEditingContent(false);
      router.refresh();
      return res;
    });

    toast.promise(promise, {
      loading: "Saving changes...",
      success: "Task updated successfully",
      error: (err) => err.message || "Failed to update task",
    });

    try {
      await promise;
    } catch {
      // Erro tratado no toast
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    setIsSubmitting(true);
    const promise = deleteTask(task.id).then((res) => {
      if (res?.error) throw new Error(res.error);
      onOpenChange(false);
      router.refresh();
      return res;
    });

    toast.promise(promise, {
      loading: "Deleting task...",
      success: "Task deleted",
      error: (err) => err.message || "Failed to delete task",
    });

    try {
      await promise;
    } catch {
      // Erro tratado no toast
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyMD = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setIsCopied(true);
      toast.success("Markdown copied to clipboard");
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-[75vw] min-w-[70vw] w-[90vw] overflow-y-auto p-0 flex flex-col">
        <SheetHeader className="p-6 pb-4 border-b shrink-0">
          <SheetTitle className="text-xl">Task Details</SheetTitle>
          <SheetDescription>
            View and edit the details of this task.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 p-6 overflow-y-auto bg-background/50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
            <div className="md:col-span-2 flex flex-col gap-8">
              {/* Title Section */}
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-muted-foreground">
                  Title
                </span>

                {isEditingTitle ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="text-2xl bg-background"
                      autoFocus
                      placeholder="Task title"
                      disabled={isSubmitting}
                    />
                    <Button
                      onClick={() => handleUpdate("title", title)}
                      disabled={isSubmitting || !title.trim()}
                    >
                      Save
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setTitle(task?.title || "");
                        setIsEditingTitle(false);
                      }}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 group">
                    <Input
                      value={title}
                      disabled
                      className="text-2xl bg-muted/50 border-transparent opacity-100 disabled:cursor-default"
                    />
                    <Button
                      variant="outline"
                      onClick={() => setIsEditingTitle(true)}
                      className="shrink-0"
                    >
                      <Edit />
                    </Button>
                  </div>
                )}
              </div>

              {/* Content Section */}
              <div className="flex flex-col gap-2 flex-1">
                <span className="text-sm font-medium text-muted-foreground">
                  Description
                </span>

                {isEditingContent ? (
                  <div className="flex flex-col gap-4 flex-1">
                    <MdEditor
                      value={content}
                      onChange={setContent}
                      placeholder="Type your description here..."
                    />
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setContent(task?.content || "");
                          setIsEditingContent(false);
                        }}
                        disabled={isSubmitting}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={() => handleUpdate("content", content)}
                        disabled={isSubmitting}
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="border rounded-md overflow-hidden bg-background shadow-sm flex-1 flex flex-col">
                    <div className="flex items-center justify-between bg-muted/20 px-4 py-2 border-b">
                      <span className="text-sm font-medium text-muted-foreground">
                        Markdown Preview
                      </span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost">
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => setIsEditingContent(true)}
                          >
                            <Edit className="mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={handleCopyMD}>
                            {isCopied ? (
                              <Check className="mr-2 text-green-500" />
                            ) : (
                              <Copy className="mr-2" />
                            )}
                            Copy MD
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="p-6 prose dark:prose-invert max-w-none flex-1">
                      {content ? (
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            p: ({ ...props }) => (
                              <p className="mb-2" {...props} />
                            ),
                            ul: ({ ...props }) => (
                              <ul className="list-disc ml-6 mb-2" {...props} />
                            ),
                            ol: ({ ...props }) => (
                              <ol
                                className="list-decimal ml-6 mb-2"
                                {...props}
                              />
                            ),
                            strong: ({ ...props }) => (
                              <strong className="font-bold" {...props} />
                            ),
                            em: ({ ...props }) => (
                              <em className="italic" {...props} />
                            ),
                          }}
                        >
                          {content}
                        </ReactMarkdown>
                      ) : (
                        <span className="text-muted-foreground italic">
                          No description provided.
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column (Status) */}
            <div className="md:col-span-1 flex flex-col gap-6 border-l-0 md:border-l pl-0 md:pl-6 pt-6 md:pt-0">
              <div>
                <label className="block text-sm font-medium mb-2 text-muted-foreground">
                  Status
                </label>
                <Select
                  value={currentStatusId}
                  onValueChange={(val) => {
                    setCurrentStatusId(val);
                    handleUpdate("status", val);
                  }}
                  disabled={isSubmitting}
                >
                  <SelectTrigger className="w-full bg-background font-medium">
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="mt-auto pt-8 flex flex-col gap-2">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      className="w-full"
                      disabled={isSubmitting}
                    >
                      <Trash2 className="mr-2" />
                      Delete Task
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently
                        delete the task.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
