import { api } from "./api";

export async function fetchOverview() {
  const { data } = await api.get("/coordinator/overview");
  return data as {
    stats: { open: number; critical: number; claimed: number; resolvedToday: number; volunteersOnline: number };
    byArea: Array<{ area: string; count: number }>;
    byType: Array<{ type: string; count: number }>;
  };
}

export async function fetchTimeSeries() {
  const { data } = await api.get("/coordinator/timeseries");
  return data.series as Array<{ hour: string; submitted: number; resolved: number }>;
}

export async function sendBroadcast(message: string, areaScope?: string) {
  const { data } = await api.post("/coordinator/broadcast", { message, areaScope });
  return data.broadcast;
}

export async function fetchModerationQueue() {
  const { data } = await api.get("/coordinator/moderation-queue");
  return data as { flaggedSpam: any[]; duplicates: any[] };
}

export async function applyModerationAction(id: string, action: string, reason?: string) {
  const { data } = await api.put(`/coordinator/moderation/${id}`, { action, reason });
  return data;
}

export function exportUrl(format: "csv" | "pdf", filters: { status?: string; urgency?: string } = {}) {
  const params = new URLSearchParams({ format, ...filters } as any);
  return `${api.defaults.baseURL}/coordinator/export?${params.toString()}`;
}
