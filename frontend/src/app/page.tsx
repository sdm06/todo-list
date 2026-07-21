"use client";

import { useEffect, useState, useCallback } from "react";
import { AddTaskForm } from "@/components/add-task-form";
import { SearchBar } from "@/components/search-bar";
import { FilterTabs } from "@/components/filter-tabs";
import { SortControls } from "@/components/sort-controls";
import { TaskList } from "@/components/task-list";
import { ThemeToggle } from "@/components/theme-toggle";
import { fetchTasks } from "@/lib/api";
import { Task, StatusFilter, SortOrder } from "@/lib/types";
import { Loader2, AlertCircle, CheckCircle2, Circle, Activity } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      const data = await fetchTasks({
        status,
        search,
        sort_by: "priority",
        order: sortOrder,
      });
      setTasks(data);
      setError("");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to load tasks from server.");
      }
    } finally {
      loadTasksSilently();
    }
  }, [status, search, sortOrder]);

  const loadTasksSilently = async () => {
    setLoading(true);
    try {
      const data = await fetchTasks({
        status,
        search,
        sort_by: "priority",
        order: sortOrder,
      });
      setTasks(data);
      setError("");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasksSilently();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, search, sortOrder]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.done).length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <main className="relative flex-1 py-12 px-4 md:px-6 overflow-hidden bg-background text-foreground transition-colors duration-300">
      {/* Decorative Blur Blobs */}
      <div className="absolute top-[-10%] left-[20%] w-[300px] h-[300px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[20%] w-[350px] h-[350px] rounded-full bg-purple-500/10 blur-[140px] pointer-events-none" />

      <div className="max-w-2xl mx-auto space-y-8 relative z-10">
        
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col items-start justify-center text-left space-y-2">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 dark:from-indigo-200 dark:via-indigo-400 dark:to-purple-400">
              TODO App
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md">
              Add, search, filter, sort, and manage your tasks.
            </p>
          </div>
          <ThemeToggle />
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="border border-zinc-200 dark:border-white/5 bg-zinc-100/50 dark:bg-zinc-900/10 backdrop-blur-sm">
            <CardContent className="p-3 flex flex-col items-center text-center">
              <Activity className="h-4 w-4 text-zinc-500 mb-1" />
              <span className="text-xs text-zinc-500">Tasks</span>
              <span className="text-lg font-bold text-zinc-900 dark:text-white mt-0.5">{totalTasks}</span>
            </CardContent>
          </Card>
          <Card className="border border-zinc-200 dark:border-white/5 bg-zinc-100/50 dark:bg-zinc-900/10 backdrop-blur-sm">
            <CardContent className="p-3 flex flex-col items-center text-center">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 mb-1" />
              <span className="text-xs text-zinc-500">Done</span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{completedTasks}</span>
            </CardContent>
          </Card>
          <Card className="border border-zinc-200 dark:border-white/5 bg-zinc-100/50 dark:bg-zinc-900/10 backdrop-blur-sm">
            <CardContent className="p-3 flex flex-col items-center text-center">
              <Circle className="h-4 w-4 text-indigo-500 mb-1" />
              <span className="text-xs text-zinc-500">Progress</span>
              <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">{completionPercentage}%</span>
            </CardContent>
          </Card>
        </div>

        {/* Form to Add Task */}
        <AddTaskForm onTaskCreated={loadTasks} />

        {/* Filters and Controls */}
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
            <SearchBar value={search} onChange={setSearch} />
            <SortControls value={sortOrder} onChange={setSortOrder} />
          </div>

          <div className="flex justify-between items-center border-b border-zinc-200 dark:border-white/5 pb-2">
            <FilterTabs value={status} onChange={setStatus} />
            {loading && <Loader2 className="h-4 w-4 animate-spin text-indigo-500 dark:text-indigo-400" />}
          </div>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400 text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Task List */}
        <TaskList 
          tasks={tasks} 
          onTaskUpdated={loadTasks} 
          onTaskDeleted={loadTasks} 
        />

      </div>
    </main>
  );
}
