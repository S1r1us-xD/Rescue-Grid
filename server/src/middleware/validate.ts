import { Request, Response, NextFunction } from "express";
import { ZodType, ZodError } from "zod";

type AnyZodObject = ZodType<any>;

/**
 * Input Validation Requirement #2: every mutating endpoint validates its
 * body/query/params against a strict Zod schema BEFORE any handler logic
 * runs. Unknown/extra fields are rejected (schemas use .strict()) to
 * prevent mass-assignment. Malformed input always gets a 400 with a
 * clear, non-leaky message -- it is never silently coerced or "fixed".
 */
export function validateBody(schema: AnyZodObject) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: "Invalid request data.",
        details: formatZodError(result.error),
      });
    }
    req.body = result.data;
    next();
  };
}

export function validateQuery(schema: AnyZodObject) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return res.status(400).json({
        error: "Invalid query parameters.",
        details: formatZodError(result.error),
      });
    }
    // Store parsed/validated query separately; req.query is read-only in Express 5.
    (req as any).validatedQuery = result.data;
    next();
  };
}

function formatZodError(err: ZodError) {
  return err.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
}
