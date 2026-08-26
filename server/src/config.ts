import dotenv from "dotenv";
dotenv.config();

function required(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (!v) {
    // Never crash silently on a missing secret in production-like use;
    // fail loudly at boot instead of at first request.
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return v;
}

export const config = {
  port: Number(process.env.PORT || 4000),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  jwtSecret: required("JWT_SECRET", "dev-insecure-secret-change-me"),
  jwtRefreshSecret: required(
    "JWT_REFRESH_SECRET",
    "dev-insecure-refresh-secret-change-me"
  ),
  isProd: process.env.NODE_ENV === "production",
};
