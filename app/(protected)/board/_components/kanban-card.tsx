import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Task } from "@/lib/schemas/tasks";
import { formatLongDate } from "@/lib/format";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function KanbanCard({
  task,
  onOpen,
  currentUser,
}: {
  task: Task;
  onOpen?: () => void;
  currentUser?: { name: string; avatar: string };
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="opacity-50 border-2 border-primary border-dashed rounded-xl h-[80px]"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="cursor-grab active:cursor-grabbing transition-colors"
      onClick={onOpen}
    >
      <Item
        variant="outline"
        className="hover:border-primary/50 bg-background/50"
      >
        <ItemMedia>
          <Avatar className="size-8">
            <AvatarImage
              src={
                currentUser?.avatar ||
                `https://avatar.vercel.sh/${task.created_by}.png`
              }
            />
            <AvatarFallback>
              {currentUser?.name?.substring(0, 2).toUpperCase() ||
                task.created_by.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="text-sm line-clamp-2 leading-tight">
            {task.title}
          </ItemTitle>
          <ItemDescription className="text-xs">
            {formatLongDate(task.created_at)}
          </ItemDescription>
        </ItemContent>
      </Item>
    </div>
  );
}
