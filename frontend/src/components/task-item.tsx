"use client";

import { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { Task } from "@/lib/types";
import { updateTask, deleteTask } from "@/lib/api";
import { cn } from "@/lib/utils";

interface TaskItemProps {
  task: Task;
  onUpdate: () => void;
  onDelete: () => void;
}

export function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleToggle = async (checked: boolean) => {
    setUpdating(true);
    try {
      await updateTask(task.id, { done: checked });
      onUpdate();
    } catch (err) {
      console.error("Failed to toggle task done state:", err);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    setDeleting(true);
    try {
      await deleteTask(task.id);
      onDelete();
    } catch (err) {
      console.error("Failed to delete task:", err);
      setDeleting(false);
    }
  };

  const getPriorityBadgeStyles = (priority: number) => {
    if (priority <= 3) {
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    }
    if (priority <= 6) {
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
    }
    return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20";
  };

  return (
    <Card className={cn(
      "border border-zinc-200 dark:border-white/5 bg-white/60 dark:bg-zinc-900/20 backdrop-blur-md shadow-lg transition-all duration-300 hover:border-zinc-300 dark:hover:border-white/10 hover:bg-zinc-50 dark:hover:bg-zinc-900/40 group overflow-hidden",
      task.done && "opacity-60 hover:opacity-80"
    )}>
      <CardContent className="flex items-center justify-between p-4 gap-4">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {updating ? (
            <Loader2 className="h-5 w-5 animate-spin text-indigo-500 dark:text-indigo-400 shrink-0" />
          ) : (
            <Checkbox
              checked={task.done}
              onCheckedChange={handleToggle}
              className="border-zinc-300 bg-white data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 dark:border-white/20 dark:bg-zinc-950/50 h-5 w-5 rounded"
            />
          )}

          <span className={cn(
            "text-zinc-900 dark:text-white font-medium truncate select-none transition-all duration-300",
            task.done && "line-through text-zinc-400 dark:text-zinc-500 italic decoration-indigo-500/50 decoration-2"
          )}>
            {task.title}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Badge variant="outline" className={cn("px-2 py-0.5 text-xs font-semibold rounded-md border", getPriorityBadgeStyles(task.priority))}>
            Priority {task.priority}
          </Badge>

          <Button
            onClick={handleDelete}
            disabled={deleting}
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 dark:hover:bg-rose-500/10 rounded-md transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
          >
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin text-rose-500 dark:text-rose-400" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
