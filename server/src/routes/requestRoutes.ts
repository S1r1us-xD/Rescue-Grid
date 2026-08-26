import { Router } from "express";
import {
  createRequest,
  listRequests,
  getRequestById,
  claimRequest,
  updateStatus,
  addComment,
  parseRelay,
  getDuplicates,
  mergeRequests,
} from "../controllers/requestController";
import { validateBody, validateQuery } from "../middleware/validate";
import {
  createRequestSchema,
  updateStatusSchema,
  commentSchema,
  parseRelaySchema,
  requestQuerySchema,
  mergeRequestSchema,
} from "../validators/requestValidators";
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth";
import { reportSubmissionLimiter, commentLimiter, relayParseLimiter } from "../middleware/rateLimit";
import { botCheck } from "../middleware/botCheck";

const router = Router();

// Public, lightly-authenticated, tightly rate-limited submission path.
router.post(
  "/",
  reportSubmissionLimiter,
  optionalAuth,
  botCheck,
  validateBody(createRequestSchema),
  createRequest
);

router.get("/", optionalAuth, validateQuery(requestQuerySchema), listRequests);
router.get("/:id", optionalAuth, getRequestById);

router.put("/:id/claim", requireAuth, requireRole("volunteer", "coordinator"), claimRequest);
router.put(
  "/:id/status",
  requireAuth,
  requireRole("volunteer", "coordinator"),
  validateBody(updateStatusSchema),
  updateStatus
);
router.post(
  "/:id/comments",
  requireAuth,
  requireRole("volunteer", "coordinator"),
  commentLimiter,
  validateBody(commentSchema),
  addComment
);

router.post(
  "/parse",
  requireAuth,
  requireRole("volunteer", "coordinator"),
  relayParseLimiter,
  validateBody(parseRelaySchema),
  parseRelay
);

router.get("/:id/duplicates", requireAuth, requireRole("coordinator"), getDuplicates);
router.put(
  "/:id/merge",
  requireAuth,
  requireRole("coordinator"),
  validateBody(mergeRequestSchema),
  mergeRequests
);

export default router;
