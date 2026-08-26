import { Request, Response, NextFunction } from "express";

export class AppError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  const status = err instanceof AppError ? err.status : 500;

  // Full detail server-side only. Never sent to the client (Section 73).
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.path} ->`, err);

  const clientMessage =
    status === 500 || !err.message
      ? "That didn't go through. Please try again — your report matters."
      : err.message;

  res.status(status).json({ error: clientMessage });
}

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ error: "Not found." });
}
