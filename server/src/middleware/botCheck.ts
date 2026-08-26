import { Request, Response, NextFunction } from "express";

/**
 * Auth/Rate-Limiting Requirement #3: a lightweight bot-check for the
 * public, unauthenticated report form. Deliberately NOT a CAPTCHA --
 * a person in distress, typing on a cracked phone screen with shaking
 * hands, should never be slowed down by a puzzle. Instead we use two
 * invisible, zero-friction signals:
 *
 *  1. Honeypot field ("website"): real users never see or fill it
 *     (hidden via CSS), so a filled honeypot is a strong bot signal.
 *  2. Timing: forms submitted in under ~1.2s of the client rendering
 *     them are almost certainly scripted, not a human filling a form.
 */
export function botCheck(req: Request, res: Response, next: NextFunction) {
  const { website, formRenderedAt } = req.body || {};

  if (typeof website === "string" && website.trim().length > 0) {
    // Silently accept-looking response to avoid tipping off the bot,
    // but do not actually persist anything.
    return res.status(201).json({ ok: true, id: "queued" });
  }

  if (formRenderedAt) {
    const elapsed = Date.now() - Number(formRenderedAt);
    if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < 1200) {
      return res.status(400).json({ error: "Please try submitting again." });
    }
  }

  // Strip bot-check-only fields before they reach validation.
  delete req.body.website;
  delete req.body.formRenderedAt;
  next();
}
