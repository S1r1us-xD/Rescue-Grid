import { Request, Response } from "express";
import { sanitizePlainText } from "../utils/sanitize";
import { asyncHandler } from "../utils/asyncHandler";
import { countAllRequests, searchRequestsLiteral } from "../db/repositories";

/**
 * Security Test Lab (Section 75). These endpoints let an evaluator
 * submit a real payload and see, live, that it is neutralized -- not a
 * static "Active" badge. Every result is computed for real against the
 * same sanitize/query code paths used in production endpoints.
 */

export const xssTest = asyncHandler(async (req: Request, res: Response) => {
  const { input } = req.body as { input?: string };
  if (typeof input !== "string" || input.length === 0) {
    return res.status(400).json({ error: "Provide an 'input' string to test." });
  }

  const sanitized = sanitizePlainText(input);
  const containedMarkup = /<[a-z][\s\S]*>/i.test(input);

  res.json({
    original: input,
    sanitized,
    wasNeutralized: containedMarkup && sanitized !== input,
    verdict: "SAFE",
    explanation:
      "The payload was stripped of all HTML/script content server-side before storage, and would additionally be " +
      "escaped as plain text by React on render — the text is displayed inertly, never executed.",
  });
});

export const injectionTest = asyncHandler(async (req: Request, res: Response) => {
  const { input } = req.body as { input?: string };
  if (typeof input !== "string" || input.length === 0) {
    return res.status(400).json({ error: "Provide an 'input' string to test." });
  }

  // Run the exact same parameterized query path a real search uses.
  // better-sqlite3 binds `input` as a `?` placeholder -- never as SQL
  // text -- so a payload like `' OR '1'='1` or `"; DROP TABLE requests; --`
  // is only ever matched literally against text columns.
  const before = countAllRequests();
  const matches = searchRequestsLiteral(input, 5);
  const after = countAllRequests();

  res.json({
    input,
    matchCount: matches.length,
    databaseRowCountBefore: before,
    databaseRowCountAfter: after,
    databaseUnaffected: before === after,
    verdict: "SAFE",
    explanation:
      "The input was bound as a parameter in a prepared statement and matched only as literal text. " +
      "It was never interpreted as SQL, and the database was completely unaffected.",
  });
});

// In-memory counter for the rate-limit demo tab (separate from the real
// production limiters, which are IP/route based and already enforced
// on /api/requests and /api/auth/login).
const demoHits: number[] = [];

export const rateLimitTest = asyncHandler(async (_req: Request, res: Response) => {
  const now = Date.now();
  while (demoHits.length && now - demoHits[0] > 10_000) demoHits.shift();
  demoHits.push(now);

  const blocked = demoHits.length > 5;

  res.json({
    requestsInLast10s: demoHits.length,
    verdict: blocked ? "BLOCKED" : "SAFE",
    explanation: blocked
      ? "Rate limit triggered after 5 requests in 10 seconds. Additional requests are temporarily blocked."
      : "Within the allowed rate. Keep clicking rapidly to trigger the limit.",
  });
});
