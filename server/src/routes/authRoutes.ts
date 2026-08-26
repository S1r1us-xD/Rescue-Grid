import { Router } from "express";
import { register, login, logout } from "../controllers/authController";
import { validateBody } from "../middleware/validate";
import { registerSchema, loginSchema } from "../validators/authValidators";
import { loginLimiter, registerLimiter } from "../middleware/rateLimit";

const router = Router();

router.post("/register", registerLimiter, validateBody(registerSchema), register);
router.post("/login", loginLimiter, validateBody(loginSchema), login);
router.post("/logout", logout);

export default router;
