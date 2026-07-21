"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Card, CardContent } from "./ui/card";
import { Plus, Loader2 } from "lucide-react";
import { createTask } from "@/lib/api";

interface AddTaskFormProps {
  onTaskCreated: () => void;
}

export function AddTaskForm({ onTaskCreated }: AddTaskFormProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("5");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Task title is required");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await createTask({ title: title.trim(), priority: parseInt(priority, 10) });
      setTitle("");
      setPriority("5");
      onTaskCreated();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to create task");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-black/40 backdrop-blur-xl shadow-2xl overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-transparent to-purple-500/5 pointer-events-none" />
      <CardContent className="pt-6 relative z-10">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">New Task Title</label>
            <Input
              placeholder="e.g. Design app homepage..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError("");
              }}
              className="border-zinc-200 bg-white text-zinc-900 placeholder-zinc-400 focus-visible:ring-indigo-500 focus-visible:border-indigo-500/50 dark:border-white/10 dark:bg-zinc-900/50 dark:text-white dark:placeholder-zinc-500"
              disabled={loading}
            />
          </div>

          <div className="w-full sm:w-[120px] space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Priority</label>
            <Select value={priority} onValueChange={(val) => setPriority(val || "5")} disabled={loading}>
              <SelectTrigger className="border-zinc-200 bg-white text-zinc-900 focus:ring-indigo-500 dark:border-white/10 dark:bg-zinc-900/50 dark:text-white">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent className="border-zinc-200 bg-white text-zinc-900 dark:border-white/10 dark:bg-zinc-950 dark:text-white">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((val) => (
                  <SelectItem key={val} value={val.toString()} className="focus:bg-indigo-600/30">
                    {val}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/20 active:scale-95 transition-all duration-150 flex items-center justify-center gap-2 font-medium"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Add Task
          </Button>
        </form>
        {error && <p className="mt-2 text-xs text-rose-500 dark:text-rose-400 font-medium">{error}</p>}
      </CardContent>
    </Card>
  );
}
