import { Task } from "./types";

const configuredApiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const normalizedApiBase = configuredApiBase.replace(/\/$/, "");
const API_BASE = normalizedApiBase.endsWith("/api")
  ? normalizedApiBase
  : `${normalizedApiBase}/api`;

async function parseErrorMessage(response: Response, fallbackMessage: string): Promise<string> {
  try {
    const payload = (await response.json()) as { message?: string | string[] };

    if (Array.isArray(payload.message)) {
      return payload.message.join(", ");
    }

    if (typeof payload.message === "string" && payload.message.length > 0) {
      return payload.message;
    }
  } catch {
    // Ignore parse error and fall back to the default message.
  }

  return fallbackMessage;
}

export async function fetchTasks(params: {
  status?: string;
  search?: string;
  sort_by?: string;
  order?: string;
}): Promise<Task[]> {
  const query = new URLSearchParams();
  if (params.status) query.append("status", params.status);
  if (params.search) query.append("search", params.search);
  if (params.sort_by) query.append("sort_by", params.sort_by);
  if (params.order) query.append("order", params.order);

  const res = await fetch(`${API_BASE}/tasks?${query.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to fetch tasks"));
  }
  return res.json();
}

export async function createTask(data: { title: string; priority: number }): Promise<Task> {
  const res = await fetch(`${API_BASE}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to create task"));
  }
  return res.json();
}

export async function updateTask(
  id: string,
  data: Partial<Pick<Task, "title" | "priority" | "done">>,
): Promise<Task> {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to update task"));
  }
  return res.json();
}

export async function deleteTask(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to delete task"));
  }
}
