import type { WorkEntry, WorkEntryPayload, WorkType } from "./types";

const BASE = "/api";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  listWorkTypes: () => request<WorkType[]>(`${BASE}/work-types`),

  listEntries: (params: { from?: string; to?: string; sort?: "asc" | "desc" } = {}) => {
    const qs = new URLSearchParams();
    if (params.from) qs.set("from", params.from);
    if (params.to) qs.set("to", params.to);
    if (params.sort) qs.set("sort", params.sort);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<WorkEntry[]>(`${BASE}/work-entries${suffix}`);
  },

  createEntry: (payload: WorkEntryPayload) =>
    request<WorkEntry>(`${BASE}/work-entries`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateEntry: (id: number, payload: WorkEntryPayload) =>
    request<WorkEntry>(`${BASE}/work-entries/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteEntry: (id: number) =>
    request<void>(`${BASE}/work-entries/${id}`, { method: "DELETE" }),
};
