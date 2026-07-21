"use client";

import { useEffect, useState } from "react";
import { Input } from "./ui/input";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const [localVal, setLocalVal] = useState(value);

  useEffect(() => {
    setLocalVal(value);
  }, [value]);

  useEffect(() => {
    const handler = setTimeout(() => {
      onChange(localVal);
    }, 300);

    return () => clearTimeout(handler);
  }, [localVal, onChange]);

  return (
    <div className="relative flex-1">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
      <Input
        placeholder="Search tasks by title..."
        value={localVal}
        onChange={(e) => setLocalVal(e.target.value)}
        className="pl-9 pr-9 border-zinc-200 bg-white text-zinc-900 placeholder-zinc-400 focus-visible:ring-indigo-500 focus-visible:border-indigo-500/50 dark:border-white/10 dark:bg-zinc-900/40 dark:text-white dark:placeholder-zinc-500"
      />
      {localVal && (
        <button
          onClick={() => setLocalVal("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-white transition-colors"
          type="button"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
