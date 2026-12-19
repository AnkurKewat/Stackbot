import type {
  CreateStackRequest,
  RecommendRequest,
  RecommendResponse,
  SavedStack,
  SyncToolsResponse,
  Task,
  Tool,
  ToolFilters,
  ToolStatus,
} from "@/types/stackatlas";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const isAbortError = (err: unknown) => err instanceof DOMException && err.name === "AbortError";
export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong.");

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      // Only send headers when needed (avoids needless CORS preflights on plain GETs).
      headers: Array.from(headers.keys()).length > 0 ? headers : undefined,
    });
  } catch (err) {
    if (isAbortError(err)) throw err;
    throw new ApiError(`Cannot reach the StackAtlas API at ${BASE_URL}. Is the backend running?`, 0);
  }

  if (!res.ok) {
    let message = `Request failed (${res.status}).`;
    try {
      const body = await res.json();
      if (typeof body?.error === "string") message = body.error;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(message, res.status);
  }
  return (await res.json()) as T;
}

export function getTasks(signal?: AbortSignal) {
  return request<Task[]>("/api/tasks", { signal });
}

export function getTools(filters: ToolFilters = {}, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (filters.task) params.set("task", filters.task);
  if (filters.pricing && filters.pricing !== "all") params.set("pricing", filters.pricing);
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  const qs = params.toString();
  return request<Tool[]>(`/api/tools${qs ? `?${qs}` : ""}`, { signal });
}

export function compareTools(ids: number[], signal?: AbortSignal) {
  return request<Tool[]>(`/api/tools/compare?ids=${ids.join(",")}`, { signal });
}

export function recommendStack(body: RecommendRequest, signal?: AbortSignal) {
  return request<RecommendResponse>("/api/recommend", { method: "POST", body: JSON.stringify(body), signal });
}

export function getStacks(signal?: AbortSignal) {
  return request<SavedStack[]>("/api/stacks", { signal });
}

export function createStack(body: CreateStackRequest) {
  return request<SavedStack>("/api/stacks", { method: "POST", body: JSON.stringify(body) });
}

export function deleteStack(id: number) {
  return request<{ id: number; deleted: boolean }>(`/api/stacks/${id}`, { method: "DELETE" });
}

export function getAdminTools(
  adminKey: string,
  status: "all" | ToolStatus = "pending_review",
  signal?: AbortSignal
) {
  return request<Tool[]>(`/api/admin/tools?status=${status}`, {
    headers: { "x-admin-key": adminKey },
    signal,
  });
}

export function syncAdminTools(adminKey: string, body?: { auto_publish?: boolean }, signal?: AbortSignal) {
  return request<SyncToolsResponse>("/api/admin/sync-tools", {
    method: "POST",
    headers: { "x-admin-key": adminKey },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
}

export function updateAdminToolStatus(adminKey: string, id: number, status: ToolStatus) {
  return request<Tool>(`/api/admin/tools/${id}/status`, {
    method: "PATCH",
    headers: { "x-admin-key": adminKey },
    body: JSON.stringify({ status }),
  });
}
