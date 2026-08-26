import { randomUUID } from "crypto";
import { db, nowISO } from "./index";

/**
 * Repository layer: the ONLY place raw SQL is written in this codebase.
 * Every single statement below uses `?` placeholders bound by
 * better-sqlite3's driver -- user-controlled values are never concatenated
 * into a SQL string. This is what makes RescueGrid immune to SQL
 * injection (Security Requirement #2): even a value like
 * `'; DROP TABLE requests; --` is bound as a literal parameter and can
 * never be interpreted as SQL syntax, regardless of its contents.
 */

// ---------- Users ----------

export interface UserRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  role: "reporter" | "volunteer" | "coordinator";
  trustLevel: "new_volunteer" | "verified";
  areasCovered: string | null;
  canHelpWith: string | null;
  hasVehicle: number;
  restricted: number;
  restrictedReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export function findUserByEmail(email: string): UserRow | undefined {
  return db.prepare(`SELECT * FROM users WHERE email = ?`).get(email) as unknown as UserRow | undefined;
}

export function findUserById(id: string): UserRow | undefined {
  return db.prepare(`SELECT * FROM users WHERE id = ?`).get(id) as unknown as UserRow | undefined;
}

export function createUser(input: {
  name: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  role: string;
  trustLevel: string;
  areasCovered: string | null;
  canHelpWith: string | null;
  hasVehicle: boolean;
}): UserRow {
  const id = randomUUID();
  const ts = nowISO();
  db.prepare(
    `INSERT INTO users (id, name, email, phone, passwordHash, role, trustLevel, areasCovered, canHelpWith, hasVehicle, restricted, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
  ).run(
    id,
    input.name,
    input.email,
    input.phone,
    input.passwordHash,
    input.role,
    input.trustLevel,
    input.areasCovered,
    input.canHelpWith,
    input.hasVehicle ? 1 : 0,
    ts,
    ts
  );
  return findUserById(id)!;
}

export function updateUser(
  id: string,
  fields: Partial<{
    name: string;
    phone: string;
    areasCovered: string;
    canHelpWith: string;
    hasVehicle: boolean;
  }>
): UserRow {
  const sets: string[] = [];
  const values: any[] = [];
  for (const [key, value] of Object.entries(fields)) {
    sets.push(`${key} = ?`);
    values.push(key === "hasVehicle" ? (value ? 1 : 0) : value);
  }
  sets.push(`updatedAt = ?`);
  values.push(nowISO());
  values.push(id);
  db.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).run(...values);
  return findUserById(id)!;
}

export function countUsersByRole(role: string): number {
  const row = db.prepare(`SELECT COUNT(*) as c FROM users WHERE role = ?`).get(role) as { c: number };
  return row.c;
}

// ---------- Requests ----------

export interface RequestRow {
  id: string;
  reporterId: string | null;
  type: string;
  urgency: string;
  description: string;
  locationText: string;
  latitude: number | null;
  longitude: number | null;
  peopleCount: number;
  contactNumber: string | null;
  status: string;
  source: string;
  sourcePlatform: string | null;
  linkedRequestId: string | null;
  isDemo: number;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

export function createRequestRow(input: {
  reporterId: string | null;
  type: string;
  urgency: string;
  description: string;
  locationText: string;
  latitude: number | null;
  longitude: number | null;
  peopleCount: number;
  contactNumber: string | null;
  source: string;
  sourcePlatform: string | null;
}): RequestRow {
  const id = randomUUID();
  const ts = nowISO();
  db.prepare(
    `INSERT INTO requests (id, reporterId, type, urgency, description, locationText, latitude, longitude, peopleCount, contactNumber, status, source, sourcePlatform, isDemo, lastActivityAt, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, 0, ?, ?, ?)`
  ).run(
    id,
    input.reporterId,
    input.type,
    input.urgency,
    input.description,
    input.locationText,
    input.latitude,
    input.longitude,
    input.peopleCount,
    input.contactNumber,
    input.source,
    input.sourcePlatform,
    ts,
    ts,
    ts
  );
  return findRequestById(id)!;
}

export function findRequestById(id: string): RequestRow | undefined {
  return db.prepare(`SELECT * FROM requests WHERE id = ?`).get(id) as unknown as RequestRow | undefined;
}

export interface RequestFilters {
  status?: string;
  statusNot?: string;
  statusIn?: string[];
  urgency?: string;
  type?: string;
  search?: string;
}

export function findManyRequests(
  filters: RequestFilters,
  opts: { orderBy?: string; limit?: number; offset?: number } = {}
): RequestRow[] {
  const { clause, params } = buildWhereClause(filters);
  const order = opts.orderBy || `
    CASE urgency WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END ASC,
    createdAt DESC
  `;
  let sql = `SELECT * FROM requests ${clause} ORDER BY ${order}`;
  if (opts.limit !== undefined) {
    sql += ` LIMIT ? OFFSET ?`;
    params.push(opts.limit, opts.offset ?? 0);
  }
  return db.prepare(sql).all(...params) as unknown as RequestRow[];
}

export function countRequests(filters: RequestFilters): number {
  const { clause, params } = buildWhereClause(filters);
  const row = db.prepare(`SELECT COUNT(*) as c FROM requests ${clause}`).get(...params) as { c: number };
  return row.c;
}

function buildWhereClause(filters: RequestFilters): { clause: string; params: any[] } {
  const conditions: string[] = [];
  const params: any[] = [];

  if (filters.status) {
    conditions.push(`status = ?`);
    params.push(filters.status);
  }
  if (filters.statusNot) {
    conditions.push(`status != ?`);
    params.push(filters.statusNot);
  }
  if (filters.statusIn && filters.statusIn.length > 0) {
    conditions.push(`status IN (${filters.statusIn.map(() => "?").join(",")})`);
    params.push(...filters.statusIn);
  }
  if (filters.urgency) {
    conditions.push(`urgency = ?`);
    params.push(filters.urgency);
  }
  if (filters.type) {
    conditions.push(`type = ?`);
    params.push(filters.type);
  }
  if (filters.search) {
    // Parameterized LIKE search -- the search term is always a bound
    // value, never interpolated into the SQL text, so a payload like
    // `' OR '1'='1` only ever matches literal text, if anything.
    conditions.push(`(locationText LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\')`);
    const like = `%${escapeLike(filters.search)}%`;
    params.push(like, like);
  }

  const clause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  return { clause, params };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export function updateRequestStatus(id: string, status: string): RequestRow {
  db.prepare(`UPDATE requests SET status = ?, lastActivityAt = ?, updatedAt = ? WHERE id = ?`).run(
    status,
    nowISO(),
    nowISO(),
    id
  );
  return findRequestById(id)!;
}

export function touchRequestActivity(id: string) {
  db.prepare(`UPDATE requests SET lastActivityAt = ? WHERE id = ?`).run(nowISO(), id);
}

export function linkAsDuplicate(duplicateId: string, primaryId: string) {
  db.prepare(`UPDATE requests SET status = 'duplicate', linkedRequestId = ?, updatedAt = ? WHERE id = ?`).run(
    primaryId,
    nowISO(),
    duplicateId
  );
}

export function findCandidateDuplicates(params: {
  excludeId: string;
  type: string;
  createdFrom: string;
  createdTo: string;
}): RequestRow[] {
  return db
    .prepare(
      `SELECT * FROM requests
       WHERE id != ?
         AND type = ?
         AND status IN ('open','claimed','en_route')
         AND createdAt >= ? AND createdAt <= ?
         AND latitude IS NOT NULL AND longitude IS NOT NULL`
    )
    .all(params.excludeId, params.type, params.createdFrom, params.createdTo) as unknown as RequestRow[];
}

export function groupRequestsByLocation(limit = 10): Array<{ area: string; count: number }> {
  const rows = db
    .prepare(
      `SELECT locationText as area, COUNT(*) as count FROM requests
       WHERE status != 'duplicate'
       GROUP BY locationText ORDER BY count DESC LIMIT ?`
    )
    .all(limit) as Array<{ area: string; count: number }>;
  return rows;
}

export function groupRequestsByType(): Array<{ type: string; count: number }> {
  return db
    .prepare(`SELECT type, COUNT(*) as count FROM requests WHERE status != 'duplicate' GROUP BY type`)
    .all() as Array<{ type: string; count: number }>;
}

export function getRequestsCreatedSince(sinceISO: string): Array<{ createdAt: string }> {
  return db.prepare(`SELECT createdAt FROM requests WHERE createdAt >= ?`).all(sinceISO) as Array<{
    createdAt: string;
  }>;
}

export function getRequestsResolvedSince(sinceISO: string): Array<{ updatedAt: string }> {
  return db
    .prepare(`SELECT updatedAt FROM requests WHERE status = 'resolved' AND updatedAt >= ?`)
    .all(sinceISO) as Array<{ updatedAt: string }>;
}

export function getFlaggedSpamCandidates(limit = 20): RequestRow[] {
  return db
    .prepare(
      `SELECT * FROM requests
       WHERE (peopleCount = 1 AND description LIKE ?) OR status = 'cannot_verify'
       ORDER BY createdAt DESC LIMIT ?`
    )
    .all("%test%", limit) as unknown as RequestRow[];
}

export function getDuplicateFlagged(limit = 20): RequestRow[] {
  return db
    .prepare(`SELECT * FROM requests WHERE status = 'duplicate' ORDER BY updatedAt DESC LIMIT ?`)
    .all(limit) as unknown as RequestRow[];
}

export function exportRequestRows(filters: RequestFilters, limit = 1000): RequestRow[] {
  const { clause, params } = buildWhereClause(filters);
  return db
    .prepare(`SELECT * FROM requests ${clause} ORDER BY createdAt DESC LIMIT ?`)
    .all(...params, limit) as unknown as RequestRow[];
}

export function countAllRequests(): number {
  const row = db.prepare(`SELECT COUNT(*) as c FROM requests`).get() as { c: number };
  return row.c;
}

export function searchRequestsLiteral(term: string, limit = 5): RequestRow[] {
  const like = `%${escapeLike(term)}%`;
  return db
    .prepare(`SELECT * FROM requests WHERE locationText LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' LIMIT ?`)
    .all(like, like, limit) as unknown as RequestRow[];
}

// ---------- Claims ----------

export interface ClaimRow {
  id: string;
  requestId: string;
  volunteerId: string;
  claimedAt: string;
  releasedAt: string | null;
}

export function createClaim(requestId: string, volunteerId: string): ClaimRow {
  const id = randomUUID();
  const ts = nowISO();
  db.prepare(`INSERT INTO claims (id, requestId, volunteerId, claimedAt, releasedAt) VALUES (?, ?, ?, ?, NULL)`).run(
    id,
    requestId,
    volunteerId,
    ts
  );
  return db.prepare(`SELECT * FROM claims WHERE id = ?`).get(id) as unknown as ClaimRow;
}

export function getActiveClaimsForRequest(requestId: string): Array<ClaimRow & { volunteerName: string }> {
  return db
    .prepare(
      `SELECT claims.*, users.name as volunteerName FROM claims
       JOIN users ON users.id = claims.volunteerId
       WHERE claims.requestId = ? AND claims.releasedAt IS NULL`
    )
    .all(requestId) as unknown as Array<ClaimRow & { volunteerName: string }>;
}

export function releaseActiveClaims(requestId: string) {
  db.prepare(`UPDATE claims SET releasedAt = ? WHERE requestId = ? AND releasedAt IS NULL`).run(nowISO(), requestId);
}

// ---------- Status logs ----------

export function createStatusLog(requestId: string, changedById: string | null, oldStatus: string, newStatus: string) {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO status_logs (id, requestId, changedById, oldStatus, newStatus, createdAt) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, requestId, changedById, oldStatus, newStatus, nowISO());
}

export function getStatusLogsForRequest(requestId: string) {
  return db
    .prepare(
      `SELECT status_logs.*, users.name as changedByName FROM status_logs
       LEFT JOIN users ON users.id = status_logs.changedById
       WHERE requestId = ? ORDER BY createdAt ASC`
    )
    .all(requestId) as Array<{
    id: string;
    requestId: string;
    changedById: string | null;
    changedByName: string | null;
    oldStatus: string;
    newStatus: string;
    createdAt: string;
  }>;
}

// ---------- Comments ----------

export function createComment(requestId: string, authorId: string, content: string) {
  const id = randomUUID();
  const ts = nowISO();
  db.prepare(`INSERT INTO comments (id, requestId, authorId, content, createdAt) VALUES (?, ?, ?, ?, ?)`).run(
    id,
    requestId,
    authorId,
    content,
    ts
  );
  const author = findUserById(authorId);
  return { id, requestId, authorId, content, createdAt: ts, authorName: author?.name ?? "Volunteer" };
}

export function getCommentsForRequest(requestId: string) {
  return db
    .prepare(
      `SELECT comments.*, users.name as authorName FROM comments
       JOIN users ON users.id = comments.authorId
       WHERE requestId = ? ORDER BY createdAt ASC`
    )
    .all(requestId) as Array<{
    id: string;
    requestId: string;
    authorId: string;
    authorName: string;
    content: string;
    createdAt: string;
  }>;
}

export function countCommentsForRequest(requestId: string): number {
  const row = db.prepare(`SELECT COUNT(*) as c FROM comments WHERE requestId = ?`).get(requestId) as { c: number };
  return row.c;
}

// ---------- Broadcasts ----------

export function createBroadcast(coordinatorId: string, message: string, areaScope: string | null) {
  const id = randomUUID();
  const ts = nowISO();
  db.prepare(`INSERT INTO broadcasts (id, coordinatorId, message, areaScope, createdAt) VALUES (?, ?, ?, ?, ?)`).run(
    id,
    coordinatorId,
    message,
    areaScope,
    ts
  );
  return { id, coordinatorId, message, areaScope, createdAt: ts };
}

// ---------- Moderation ----------

export function createModerationAction(
  requestId: string,
  coordinatorId: string,
  action: string,
  reason: string | null
) {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO moderation_actions (id, requestId, coordinatorId, action, reason, createdAt) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, requestId, coordinatorId, action, reason, nowISO());
  return { id, requestId, coordinatorId, action, reason };
}

// ---------- Export logs ----------

export function createExportLog(coordinatorId: string, filterSummary: string, format: string) {
  const id = randomUUID();
  db.prepare(`INSERT INTO export_logs (id, coordinatorId, filterSummary, format, createdAt) VALUES (?, ?, ?, ?, ?)`).run(
    id,
    coordinatorId,
    filterSummary,
    format,
    nowISO()
  );
}

// ---------- Transactions ----------

/** Wraps a synchronous function in a real DB transaction (atomic, isolated). */
export function runInTransaction<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (err) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* ignore rollback failure if transaction was never really opened */
    }
    throw err;
  }
}
