import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { config } from "./config";
import { generalApiLimiter } from "./middleware/rateLimit";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import requestRoutes from "./routes/requestRoutes";
import coordinatorRoutes from "./routes/coordinatorRoutes";
import securityRoutes from "./routes/securityRoutes";

export function createApp() {
  const app = express();

  // Security headers (Section 52). CSP is intentionally permissive
  // toward the map tile provider, Google Fonts, and the self-hosted
  // Socket.IO connection; see SECURITY.md for the exact allowances and
  // why each is needed.
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https://*.tile.openstreetmap.org", "https://unpkg.com"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          scriptSrc: ["'self'"],
          connectSrc: ["'self'", config.frontendUrl, "https://*.tile.openstreetmap.org", "ws:", "wss:"],
          frameAncestors: ["'none'"],
        },
      },
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  // CORS (Section 53): never '*' — restricted to the configured
  // frontend origin, credentials allowed only because auth uses a
  // same-site cookie flow in addition to bearer tokens.
  app.use(
    cors({
      origin: config.frontendUrl,
      credentials: true,
    })
  );

  app.use(express.json({ limit: "200kb" }));
  app.use(cookieParser());
  app.use(generalApiLimiter);

  app.get("/api/health", (_req, res) => res.json({ ok: true, service: "rescuegrid-api" }));

  app.use("/api/auth", authRoutes);
  app.use("/api/user", userRoutes);
  app.use("/api/requests", requestRoutes);
  app.use("/api/coordinator", coordinatorRoutes);
  app.use("/api/security", securityRoutes);

  // Serve the built frontend (single-service deploy: Express serves both
  // the API and the static React build from one origin, so only one
  // platform/URL is needed in production).
  const clientDistPath = path.join(__dirname, "..", "..", "client", "dist");
  app.use(express.static(clientDistPath));
  app.get(/^(?!\/api|\/socket\.io).*/, (_req, res) => {
    res.sendFile(path.join(clientDistPath, "index.html"));
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}