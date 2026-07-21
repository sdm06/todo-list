export interface Task {
  id: string;
  title: string;
  priority: number;  // 1–10
  done: boolean;
  createdAt: string;
  updatedAt: string;
}

export type StatusFilter = "all" | "done" | "undone";
export type SortOrder = "asc" | "desc";
