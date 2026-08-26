import { Router } from "express";
import {
  getOverview,
  getTimeSeries,
  broadcast,
  getModerationQueue,
  applyModeration,
  exportRequests,
} from "../controllers/coordinatorController";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { broadcastSchema, moderationActionSchema } from "../validators/requestValidators";

const router = Router();
router.use(requireAuth, requireRole("coordinator"));

router.get("/overview", getOverview);
router.get("/timeseries", getTimeSeries);
router.post("/broadcast", validateBody(broadcastSchema), broadcast);
router.get("/moderation-queue", getModerationQueue);
router.put("/moderation/:id", validateBody(moderationActionSchema), applyModeration);
router.get("/export", exportRequests);

export default router;
