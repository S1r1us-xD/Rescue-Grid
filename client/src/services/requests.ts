import { api } from "./api";
import { RescueRequest, Comment, ActivityLogEntry } from "../types";

export interface RequestFilters {
  urgency?: string;
  type?: string;
  status?: string;
  search?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  page?: number;
  limit?: number;
}

export async function fetchRequests(filters: RequestFilters = {}) {
  const { data } = await api.get("/requests", { params: filters });
  return data as { requests: RescueRequest[]; total: number; page: number; limit: number };
}

export async function fetchRequestDetail(id: string) {
  const { data } = await api.get(`/requests/${id}`);
  return data as { request: RescueRequest; activity: ActivityLogEntry[]; comments: Comment[] };
}

export async function submitReport(payload: {
  type: string;
  urgency: string;
  description: string;
  locationText: string;
  latitude?: number;
  longitude?: number;
  peopleCount: number;
  contactNumber?: string;
  source?: string;
  sourcePlatform?: string;
  website?: string; // honeypot
  formRenderedAt?: number;
}) {
  const { data } = await api.post("/requests", payload);
  return data as { request: RescueRequest; message: string };
}

export async function claimRequest(id: string) {
  const { data } = await api.put(`/requests/${id}/claim`);
  return data.request as { id: string; status: string };
}

export async function updateRequestStatus(id: string, status: string) {
  const { data } = await api.put(`/requests/${id}/status`, { status });
  return data.request as { id: string; status: string };
}

export async function postComment(id: string, content: string) {
  const { data } = await api.post(`/requests/${id}/comments`, { content });
  return data.comment as Comment;
}

export async function parseRelayText(rawText: string) {
  const { data } = await api.post("/requests/parse", { rawText });
  return data.draft;
}

export async function fetchDuplicates(id: string) {
  const { data } = await api.get(`/requests/${id}/duplicates`);
  return data.duplicates;
}

export async function mergeRequests(id: string, duplicateId: string) {
  const { data } = await api.put(`/requests/${id}/merge`, { duplicateId });
  return data;
}
