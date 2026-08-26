import { Router } from "express";
import { xssTest, injectionTest, rateLimitTest } from "../controllers/securityController";

const router = Router();

// These are intentionally public/unauthenticated so an evaluator can
// demonstrate them live without needing to log in first.
router.post("/xss-test", xssTest);
router.post("/injection-test", injectionTest);
router.post("/rate-limit-test", rateLimitTest);

export default router;
