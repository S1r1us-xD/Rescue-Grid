import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/authController";
import { validateBody } from "../middleware/validate";
import { profileUpdateSchema } from "../validators/authValidators";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/profile", requireAuth, getProfile);
router.put("/profile", requireAuth, validateBody(profileUpdateSchema), updateProfile);

export default router;
