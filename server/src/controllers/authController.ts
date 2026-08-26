import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { sanitizePlainText } from "../utils/sanitize";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../middleware/errorHandler";
import { findUserByEmail, createUser, findUserById, updateUser, UserRow } from "../db/repositories";

const ACCESS_TOKEN_TTL = "2h";
const COOKIE_MAX_AGE_MS = 2 * 60 * 60 * 1000;

function issueToken(user: { id: string; role: string; trustLevel: string }) {
  return jwt.sign(
    { id: user.id, role: user.role, trustLevel: user.trustLevel },
    config.jwtSecret,
    { expiresIn: ACCESS_TOKEN_TTL }
  );
}

function setAuthCookie(res: Response, token: string) {
  res.cookie("rg_token", token, {
    httpOnly: true,
    secure: config.isProd,
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE_MS,
  });
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, phone, password, areasCovered, canHelpWith, hasVehicle } = req.body;

  const existing = findUserByEmail(email.toLowerCase());
  if (existing) {
    throw new AppError(400, "An account with this email already exists.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = createUser({
    name: sanitizePlainText(name),
    email: email.toLowerCase(),
    phone: phone ? sanitizePlainText(phone) : null,
    passwordHash,
    role: "volunteer",
    trustLevel: "new_volunteer",
    areasCovered: areasCovered?.join(",") || null,
    canHelpWith: canHelpWith?.join(",") || null,
    hasVehicle: !!hasVehicle,
  });

  const token = issueToken(user);
  setAuthCookie(res, token);

  res.status(201).json({ token, user: publicUser(user) });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = findUserByEmail(email.toLowerCase());
  const genericError = "Invalid email or password.";
  if (!user) throw new AppError(401, genericError);

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError(401, genericError);

  if (user.restricted) {
    throw new AppError(403, "This account has been restricted. Contact a coordinator.");
  }

  const token = issueToken(user);
  setAuthCookie(res, token);

  res.json({ token, user: publicUser(user) });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie("rg_token");
  res.json({ ok: true });
});

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = findUserById(req.user!.id);
  if (!user) throw new AppError(404, "User not found.");
  res.json({ user: publicUser(user) });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const { name, phone, areasCovered, canHelpWith, hasVehicle } = req.body;

  const user = updateUser(req.user!.id, {
    ...(name !== undefined ? { name: sanitizePlainText(name) } : {}),
    ...(phone !== undefined ? { phone: sanitizePlainText(phone) } : {}),
    ...(areasCovered !== undefined ? { areasCovered: areasCovered.join(",") } : {}),
    ...(canHelpWith !== undefined ? { canHelpWith: canHelpWith.join(",") } : {}),
    ...(hasVehicle !== undefined ? { hasVehicle } : {}),
  });

  res.json({ user: publicUser(user) });
});

function publicUser(user: UserRow) {
  const { passwordHash, ...rest } = user;
  return {
    ...rest,
    hasVehicle: !!rest.hasVehicle,
    restricted: !!rest.restricted,
    areasCovered: rest.areasCovered ? rest.areasCovered.split(",") : [],
    canHelpWith: rest.canHelpWith ? rest.canHelpWith.split(",") : [],
  };
}
