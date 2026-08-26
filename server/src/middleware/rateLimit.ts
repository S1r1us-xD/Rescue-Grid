import rateLimit from "express-rate-limit";

/**
 * Auth Requirement #3: rate limiting is applied per-endpoint-category
 * rather than globally, because a login brute-force attempt and a flood
 * of duplicate emergency reports need different thresholds.
 *
 * All limiters key on IP by default (express-rate-limit's default
 * keyGenerator). Per-account limiting is layered on top in the report
 * controller for authenticated users (see requestController.ts).
 */

export const reportSubmissionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 6, // generous enough for a genuine person, tight enough to block scripted spam
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many reports submitted. Please wait a moment before submitting again." },
});

export const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please wait a few minutes and try again." },
});

export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many registration attempts from this network. Please try again later." },
});

export const commentLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "You're posting too quickly. Please slow down." },
});

export const relayParseLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many parse requests. Please wait a moment." },
});

export const generalApiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please slow down." },
});
