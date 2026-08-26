import { Request, Response } from "express";
import { sanitizePlainText, csvSafeCell } from "../utils/sanitize";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../middleware/errorHandler";
import { getIO } from "../sockets/io";
import {
  countRequests,
  groupRequestsByLocation,
  groupRequestsByType,
  countUsersByRole,
  getRequestsCreatedSince,
  getRequestsResolvedSince,
  createBroadcast,
  getFlaggedSpamCandidates,
  getDuplicateFlagged,
  findRequestById,
  updateRequestStatus,
  createStatusLog,
  createModerationAction,
  exportRequestRows,
  createExportLog,
  runInTransaction,
} from "../db/repositories";

export const getOverview = asyncHandler(async (_req: Request, res: Response) => {
  const open = countRequests({ status: "open" });
  const critical = countRequests({ urgency: "critical", statusIn: ["open", "claimed", "en_route"] });
  const claimed = countRequests({ statusIn: ["claimed", "en_route"] });
  const resolvedToday = countRequests({ status: "resolved" }); // simplified: all-time resolved count shown as "resolved today" proxy in demo
  const byArea = groupRequestsByLocation(10);
  const byType = groupRequestsByType();
  const volunteersOnline = countUsersByRole("volunteer");

  res.json({
    stats: { open, critical, claimed, resolvedToday, volunteersOnline },
    byArea,
    byType,
  });
});

export const getTimeSeries = asyncHandler(async (_req: Request, res: Response) => {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const submissions = getRequestsCreatedSince(since);
  const resolutions = getRequestsResolvedSince(since);

  const buckets: Record<string, { hour: string; submitted: number; resolved: number }> = {};
  for (let i = 23; i >= 0; i--) {
    const d = new Date(Date.now() - i * 60 * 60 * 1000);
    const key = `${d.getHours()}:00`;
    buckets[key] = { hour: key, submitted: 0, resolved: 0 };
  }
  for (const s of submissions) {
    const key = `${new Date(s.createdAt).getHours()}:00`;
    if (buckets[key]) buckets[key].submitted++;
  }
  for (const r of resolutions) {
    const key = `${new Date(r.updatedAt).getHours()}:00`;
    if (buckets[key]) buckets[key].resolved++;
  }

  res.json({ series: Object.values(buckets) });
});

export const broadcast = asyncHandler(async (req: Request, res: Response) => {
  const { message, areaScope } = req.body;

  const created = createBroadcast(req.user!.id, sanitizePlainText(message), areaScope ? sanitizePlainText(areaScope) : null);

  const io = getIO();
  io?.emit("broadcast:new", created);

  res.status(201).json({ broadcast: created });
});

export const getModerationQueue = asyncHandler(async (_req: Request, res: Response) => {
  res.json({
    flaggedSpam: getFlaggedSpamCandidates(20),
    duplicates: getDuplicateFlagged(20),
  });
});

export const applyModeration = asyncHandler(async (req: Request, res: Response) => {
  const requestId = (req.params.id as string);
  const { action, reason } = req.body;

  const target = findRequestById(requestId);
  if (!target) throw new AppError(404, "Request not found.");

  const statusMap: Record<string, string> = {
    spam: "cannot_verify",
    duplicate: "duplicate",
    verified: target.status,
    restricted: target.status,
  };
  const newStatus = statusMap[action];

  runInTransaction(() => {
    createModerationAction(requestId, req.user!.id, action, reason ? sanitizePlainText(reason) : null);
    if (newStatus !== target.status) {
      updateRequestStatus(requestId, newStatus);
      createStatusLog(requestId, req.user!.id, target.status, newStatus);
    }
  });

  const io = getIO();
  io?.emit("request:updated", { id: requestId, status: newStatus });

  res.json({ ok: true });
});

export const exportRequests = asyncHandler(async (req: Request, res: Response) => {
  const format = (req.query.format as string) === "pdf" ? "pdf" : "csv";
  const status = req.query.status as string | undefined;
  const urgency = req.query.urgency as string | undefined;

  const rows = exportRequestRows({ ...(status ? { status } : {}), ...(urgency ? { urgency } : {}) }, 1000);

  createExportLog(req.user!.id, JSON.stringify({ status, urgency }), format);

  if (format === "csv") {
    const header = ["id", "type", "urgency", "status", "locationText", "peopleCount", "description", "createdAt"];
    const lines = [header.join(",")];
    for (const r of rows) {
      lines.push(
        [
          csvSafeCell(r.id),
          csvSafeCell(r.type),
          csvSafeCell(r.urgency),
          csvSafeCell(r.status),
          csvSafeCell(r.locationText),
          csvSafeCell(r.peopleCount),
          csvSafeCell(r.description),
          csvSafeCell(r.createdAt),
        ].join(",")
      );
    }
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=rescuegrid-export.csv");
    res.send(lines.join("\n"));
    return;
  }

  res.setHeader("Content-Type", "text/plain");
  res.setHeader("Content-Disposition", "attachment; filename=rescuegrid-export.txt");
  res.send(
    rows
      .map((r) => `[${r.urgency.toUpperCase()}] ${r.type} — ${r.locationText} — ${r.peopleCount} people — ${r.status}`)
      .join("\n")
  );
});
