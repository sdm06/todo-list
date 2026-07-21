"use client";

import { Button } from "./ui/button";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { SortOrder } from "@/lib/types";

interface SortControlsProps {
  value: SortOrder;
  onChange: (val: SortOrder) => void;
}

export function SortControls({ value, onChange }: SortControlsProps) {
  const toggleOrder = () => {
    onChange(value === "asc" ? "desc" : "asc");
  };

  return (
    <Button
      onClick={toggleOrder}
      variant="outline"
      className="border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900/40 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white transition-all active:scale-95 flex items-center gap-2"
    >
      <ArrowUpDown className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
      <span>Sort by Priority</span>
      {value === "asc" ? (
        <ArrowUp className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
      ) : (
        <ArrowDown className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
      )}
    </Button>
  );
}
