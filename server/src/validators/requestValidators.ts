import { z } from "zod";

// Reused everywhere a location string is accepted. No HTML is ever
// permitted -- it is stripped again server-side regardless (defense in
// depth) but the length/character bound blocks pathological input early.
const locationText = z.string().trim().min(1).max(200);
const description = z.string().trim().min(1).max(500);
const contactNumber = z
  .string()
  .trim()
  .regex(/^[0-9+\-() ]{6,20}$/, "Enter a valid phone number")
  .optional()
  .or(z.literal("").transform(() => undefined));

export const requestTypeEnum = z.enum(["rescue", "medical", "food", "water", "shelter", "other"]);
export const urgencyEnum = z.enum(["low", "medium", "high", "critical"]);
export const statusEnum = z.enum(["open", "claimed", "en_route", "resolved", "duplicate", "cannot_verify"]);

export const createRequestSchema = z
  .object({
    type: requestTypeEnum,
    urgency: urgencyEnum,
    description,
    locationText,
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    peopleCount: z.number().int().min(1).max(500),
    contactNumber,
    source: z.enum(["direct", "social_relay"]).optional(),
    sourcePlatform: z.enum(["twitter", "facebook", "whatsapp", "instagram", "other"]).optional(),
  })
  .strict();

export const updateStatusSchema = z
  .object({
    status: statusEnum,
  })
  .strict();

export const commentSchema = z
  .object({
    content: z.string().trim().min(1).max(500),
  })
  .strict();

export const parseRelaySchema = z
  .object({
    rawText: z.string().trim().min(1).max(2000),
  })
  .strict();

export const requestQuerySchema = z
  .object({
    urgency: urgencyEnum.optional(),
    type: requestTypeEnum.optional(),
    status: statusEnum.optional(),
    search: z.string().trim().max(200).optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    radiusKm: z.coerce.number().min(0.1).max(500).optional(),
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  })
  .strict();

export const mergeRequestSchema = z
  .object({
    duplicateId: z.string().min(1).max(100),
  })
  .strict();

export const moderationActionSchema = z
  .object({
    action: z.enum(["spam", "duplicate", "verified", "restricted"]),
    reason: z.string().trim().max(300).optional(),
  })
  .strict();

export const broadcastSchema = z
  .object({
    message: z.string().trim().min(1).max(500),
    areaScope: z.string().trim().max(100).optional(),
  })
  .strict();
