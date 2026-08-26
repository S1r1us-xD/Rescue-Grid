import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "At least 8 characters")
  .regex(/[A-Z]/, "At least one uppercase letter")
  .regex(/[a-z]/, "At least one lowercase letter")
  .regex(/[0-9]/, "At least one number");

export const registerSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(200),
    phone: z.string().trim().max(30).optional(),
    password: passwordSchema,
    confirmPassword: z.string(),
    areasCovered: z.array(z.string().max(100)).max(20).optional(),
    canHelpWith: z.array(z.enum(["rescue", "medical", "transport", "food_water", "shelter"])).max(10).optional(),
    hasVehicle: z.boolean().optional(),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z
  .object({
    email: z.string().trim().email().max(200),
    password: z.string().min(1).max(200),
  })
  .strict();

export const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    phone: z.string().trim().max(30).optional(),
    areasCovered: z.array(z.string().max(100)).max(20).optional(),
    canHelpWith: z.array(z.enum(["rescue", "medical", "transport", "food_water", "shelter"])).max(10).optional(),
    hasVehicle: z.boolean().optional(),
  })
  .strict();
