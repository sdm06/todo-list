"use client";

import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { StatusFilter } from "@/lib/types";

interface FilterTabsProps {
  value: StatusFilter;
  onChange: (val: StatusFilter) => void;
}

export function FilterTabs({ value, onChange }: FilterTabsProps) {
  return (
    <Tabs value={value} onValueChange={(val) => onChange(val as StatusFilter)} className="w-full sm:w-auto">
      <TabsList className="grid grid-cols-3 w-full border border-white/5 bg-zinc-950 p-1 rounded-lg">
        <TabsTrigger 
          value="all" 
          className="text-zinc-400 data-[state=active]:bg-indigo-600/20 data-[state=active]:text-indigo-400 font-medium transition-all"
        >
          All
        </TabsTrigger>
        <TabsTrigger 
          value="done" 
          className="text-zinc-400 data-[state=active]:bg-indigo-600/20 data-[state=active]:text-indigo-400 font-medium transition-all"
        >
          Done
        </TabsTrigger>
        <TabsTrigger 
          value="undone" 
          className="text-zinc-400 data-[state=active]:bg-indigo-600/20 data-[state=active]:text-indigo-400 font-medium transition-all"
        >
          Undone
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
