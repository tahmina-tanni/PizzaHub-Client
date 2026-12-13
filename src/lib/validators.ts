import { z } from "zod";
import { SELF_SERVICE_ROLES } from "./constants";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(80, "Name must be at most 80 characters."),
    email: z.email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password must be at most 128 characters."),
    role: z.enum(SELF_SERVICE_ROLES),
    businessName: z
      .string()
      .trim()
      .max(120, "Business name must be at most 120 characters.")
      .optional(),
    location: z
      .string()
      .trim()
      .max(120, "Location must be at most 120 characters.")
      .optional(),
  })
  .superRefine((value, context) => {
    if (value.role !== "vendor") return;

    if (!value.businessName) {
      context.addIssue({
        code: "custom",
        path: ["businessName"],
        message: "A business name is required for vendor accounts.",
      });
    }

    if (!value.location) {
      context.addIssue({
        code: "custom",
        path: ["location"],
        message: "A location is required for vendor accounts.",
      });
    }
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
