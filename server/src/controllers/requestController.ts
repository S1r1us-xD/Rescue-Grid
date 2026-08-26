import { Request, Response } from "express";
import { sanitizePlainText } from "../utils/sanitize";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../middleware/errorHandler";
import { getIO } from "../sockets/io";
import { haversineKm } from "../utils/geo";
import { parseRelayText } from "../services/parsingService";
import { findPossibleDuplicates } from "../services/duplicateDetectionService";
import {
  createRequestRow,
  findRequestById,
  findManyRequests,
  countRequests,
  updateRequestStatus,
  touchRequestActivity,
  linkAsDuplicate,
  createClaim,
  getActiveClaimsForRequest,
  releaseActiveClaims,
  createStatusLog,
  getStatusLogsForRequest,
  createComment,
  getCommentsForRequest,
  countCommentsForRequest,
  createModerationAction,
  runInTransaction,
  RequestRow,
} from "../db/repositories";

/**
 * Shapes a Request row for a given viewer. This is the single choke
 * point that enforces the privacy rules from Sections 23 & 26:
 * contact number and precise coordinates are only revealed to the
 * claiming volunteer or a coordinator -- enforced here, server-side,
 * not just hidden in the UI (so it can't be bypassed via the API).
 */
function shapeForViewer(row: RequestRow, viewer?: { id: string; role: string }) {
  const claims = getActiveClaimsForRequest(row.id);
  const isCoordinator = viewer?.role === "coordinator";
  const isClaimingVolunteer = !!viewer && claims.some((c) => c.volunteerId === viewer.id);
  const canSeePrivate = isCoordinator || isClaimingVolunteer;

  return {
    id: row.id,
    type: row.type,
    urgency: row.urgency,
    description: row.description,
    locationText: row.locationText,
    latitude: canSeePrivate ? row.latitude : roundCoord(row.latitude),
    longitude: canSeePrivate ? row.longitude : roundCoord(row.longitude),
    peopleCount: row.peopleCount,
    contactNumber: canSeePrivate ? row.contactNumber : row.contactNumber ? "available to claimed volunteer" : null,
    status: row.status,
    source: row.source,
    sourcePlatform: row.sourcePlatform,
    linkedRequestId: row.linkedRequestId,
    isDemo: !!row.isDemo,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    lastActivityAt: row.lastActivityAt,
    claimedBy: claims.length > 0 ? (canSeePrivate ? claims[0].volunteerName : "Assigned volunteer") : null,
    commentCount: countCommentsForRequest(row.id),
  };
}

function roundCoord(v: number | null): number | null {
  if (v === null || v === undefined) return null;
  return Math.round(v * 200) / 200; // ~500m precision for non-privileged viewers
}

export const createRequest = asyncHandler(async (req: Request, res: Response) => {
  const data = req.body;

  const created = createRequestRow({
    reporterId: req.user?.id ?? null,
    type: data.type,
    urgency: data.urgency,
    description: sanitizePlainText(data.description),
    locationText: sanitizePlainText(data.locationText),
    latitude: data.latitude ?? null,
    longitude: data.longitude ?? null,
    peopleCount: data.peopleCount,
    contactNumber: data.contactNumber ? sanitizePlainText(data.contactNumber) : null,
    source: data.source ?? "direct",
    sourcePlatform: data.sourcePlatform ?? null,
  });

  const io = getIO();
  io?.emit("request:new", shapeForViewer(created));

  res.status(201).json({ request: shapeForViewer(created), message: "Your report is now live." });
});

export const listRequests = asyncHandler(async (req: Request, res: Response) => {
  const q = (req as any).validatedQuery as {
    urgency?: string;
    type?: string;
    status?: string;
    search?: string;
    lat?: number;
    lng?: number;
    radiusKm?: number;
    page: number;
    limit: number;
  };

  const filters = {
    statusNot: "duplicate",
    ...(q.urgency ? { urgency: q.urgency } : {}),
    ...(q.type ? { type: q.type } : {}),
    ...(q.status ? { status: q.status } : {}),
    ...(q.search ? { search: q.search } : {}),
  };

  const rows = findManyRequests(filters, { limit: q.limit, offset: (q.page - 1) * q.limit });
  const total = countRequests(filters);

  let shaped = rows.map((r) => shapeForViewer(r, req.user)) as any[];

  if (q.lat !== undefined && q.lng !== undefined) {
    shaped = shaped
      .map((r) => ({
        ...r,
        distanceKm: r.latitude != null && r.longitude != null ? haversineKm(q.lat!, q.lng!, r.latitude, r.longitude) : null,
      }))
      .filter((r) => (q.radiusKm ? r.distanceKm !== null && r.distanceKm <= q.radiusKm : true))
      .sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
  }

  res.json({ requests: shaped, total, page: q.page, limit: q.limit });
});

export const getRequestById = asyncHandler(async (req: Request, res: Response) => {
  const found = findRequestById((req.params.id as string));
  if (!found) throw new AppError(404, "Request not found.");

  res.json({
    request: shapeForViewer(found, req.user),
    activity: getStatusLogsForRequest(found.id).map((l) => ({
      id: l.id,
      oldStatus: l.oldStatus,
      newStatus: l.newStatus,
      changedBy: l.changedByName ?? "System",
      createdAt: l.createdAt,
    })),
    comments: getCommentsForRequest(found.id).map((c) => ({
      id: c.id,
      content: c.content,
      author: c.authorName,
      createdAt: c.createdAt,
    })),
  });
});

export const claimRequest = asyncHandler(async (req: Request, res: Response) => {
  const requestId = (req.params.id as string);

  // Race-condition safety: the check-then-write happens inside a single
  // better-sqlite3 transaction, which SQLite executes with an exclusive
  // write lock -- so of two near-simultaneous claims, exactly one
  // succeeds and the other sees status !== 'open' and is rejected
  // (Section 24).
  let result: RequestRow;
  try {
    result = runInTransaction(() => {
      const target = findRequestById(requestId);
      if (!target) throw new AppError(404, "Request not found.");
      if (target.status !== "open") {
        throw new AppError(409, "This request has already been claimed.");
      }
      const updated = updateRequestStatus(requestId, "claimed");
      createClaim(requestId, req.user!.id);
      createStatusLog(requestId, req.user!.id, target.status, "claimed");
      return updated;
    });
  } catch (err) {
    throw err;
  }

  const io = getIO();
  io?.emit("request:claimed", { id: result.id, status: result.status });

  res.json({ request: { id: result.id, status: result.status } });
});

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  claimed: ["en_route", "resolved", "open"],
  en_route: ["resolved", "claimed"],
  open: [],
  resolved: [],
  duplicate: [],
  cannot_verify: [],
};

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const requestId = (req.params.id as string);
  const { status: newStatus } = req.body;

  const target = findRequestById(requestId);
  if (!target) throw new AppError(404, "Request not found.");

  const activeClaims = getActiveClaimsForRequest(requestId);
  const isCoordinator = req.user!.role === "coordinator";
  const isClaimant = activeClaims.some((c) => c.volunteerId === req.user!.id);

  if (!isCoordinator && !isClaimant) {
    throw new AppError(403, "Only the assigned volunteer or a coordinator can update this request.");
  }
  if (!isCoordinator && !ALLOWED_TRANSITIONS[target.status]?.includes(newStatus)) {
    throw new AppError(400, `Cannot change status from ${target.status} to ${newStatus}.`);
  }

  const updated = runInTransaction(() => {
    const u = updateRequestStatus(requestId, newStatus);
    createStatusLog(requestId, req.user!.id, target.status, newStatus);
    if (newStatus === "resolved") {
      releaseActiveClaims(requestId);
    }
    return u;
  });

  const io = getIO();
  io?.emit("request:updated", { id: updated.id, status: updated.status });

  res.json({ request: { id: updated.id, status: updated.status } });
});

export const addComment = asyncHandler(async (req: Request, res: Response) => {
  const requestId = (req.params.id as string);
  const target = findRequestById(requestId);
  if (!target) throw new AppError(404, "Request not found.");

  const comment = createComment(requestId, req.user!.id, sanitizePlainText(req.body.content));
  touchRequestActivity(requestId);

  const io = getIO();
  io?.emit("request:comment", {
    requestId,
    comment: { id: comment.id, content: comment.content, author: comment.authorName, createdAt: comment.createdAt },
  });

  res.status(201).json({
    comment: { id: comment.id, content: comment.content, author: comment.authorName, createdAt: comment.createdAt },
  });
});

export const parseRelay = asyncHandler(async (req: Request, res: Response) => {
  const draft = parseRelayText(req.body.rawText);
  res.json({
    draft: {
      ...draft,
      locationText: sanitizePlainText(draft.locationText),
      description: sanitizePlainText(draft.description),
    },
  });
});

export const getDuplicates = asyncHandler(async (req: Request, res: Response) => {
  const matches = findPossibleDuplicates((req.params.id as string));
  res.json({
    duplicates: matches.map((m) => ({
      request: shapeForViewer(m.request, req.user),
      distanceKm: Math.round(m.distanceKm * 1000) / 1000,
      textSimilarity: Math.round(m.textSimilarity * 100) / 100,
    })),
  });
});

export const mergeRequests = asyncHandler(async (req: Request, res: Response) => {
  const primaryId = (req.params.id as string);
  const { duplicateId } = req.body;

  if (primaryId === duplicateId) {
    throw new AppError(400, "A request cannot be merged with itself.");
  }

  const primary = findRequestById(primaryId);
  const duplicate = findRequestById(duplicateId);
  if (!primary || !duplicate) throw new AppError(404, "Request not found.");

  // Never hard-delete -- link and mark, preserving both original
  // submissions in the audit trail (Section 25).
  runInTransaction(() => {
    linkAsDuplicate(duplicateId, primaryId);
    createStatusLog(duplicateId, req.user!.id, duplicate.status, "duplicate");
    createModerationAction(duplicateId, req.user!.id, "duplicate", `Merged into ${primaryId}`);
  });

  const io = getIO();
  io?.emit("request:updated", { id: duplicateId, status: "duplicate" });

  res.json({ ok: true });
});
