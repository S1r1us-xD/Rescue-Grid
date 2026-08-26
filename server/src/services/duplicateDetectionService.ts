import { findRequestById, findCandidateDuplicates } from "../db/repositories";
import { haversineKm } from "../utils/geo";

const DISTANCE_THRESHOLD_KM = 0.15; // 150 meters
const TIME_WINDOW_MS = 30 * 60 * 1000; // 30 minutes

/**
 * Section 25: Duplicate Detection & Merge Logic.
 *
 * Heuristic only -- surfaced to coordinators for human review, never
 * auto-merged. Two open requests within ~150m and ~30 minutes of the
 * same type/urgency are flagged as a possible duplicate. Text similarity
 * (simple token overlap) strengthens but never solely triggers the flag,
 * since genuinely different emergencies can occur close together during
 * a widespread flood.
 */
export function findPossibleDuplicates(requestId: string) {
  const target = findRequestById(requestId);
  if (!target || target.latitude == null || target.longitude == null) return [];

  const created = new Date(target.createdAt).getTime();
  const windowStart = new Date(created - TIME_WINDOW_MS).toISOString();
  const windowEnd = new Date(created + TIME_WINDOW_MS).toISOString();

  const candidates = findCandidateDuplicates({
    excludeId: target.id,
    type: target.type,
    createdFrom: windowStart,
    createdTo: windowEnd,
  });

  return candidates
    .map((c) => ({
      request: c,
      distanceKm: haversineKm(target.latitude!, target.longitude!, c.latitude!, c.longitude!),
      textSimilarity: tokenOverlap(target.description, c.description),
    }))
    .filter((c) => c.distanceKm <= DISTANCE_THRESHOLD_KM)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

function tokenOverlap(a: string, b: string): number {
  const setA = new Set(a.toLowerCase().split(/\W+/).filter(Boolean));
  const setB = new Set(b.toLowerCase().split(/\W+/).filter(Boolean));
  if (setA.size === 0 || setB.size === 0) return 0;
  let shared = 0;
  for (const tok of setA) if (setB.has(tok)) shared++;
  return shared / Math.min(setA.size, setB.size);
}
