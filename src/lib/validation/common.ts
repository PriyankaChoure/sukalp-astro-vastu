import { z } from "zod";
import { normalizeWhatsAppNumber } from "../phone";

export function cleanText(value: string, options: { multiline?: boolean } = {}): string {
  // eslint-disable-next-line no-control-regex
  let cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  cleaned = cleaned.replace(/\r\n?/g, "\n");
  if (options.multiline) {
    cleaned = cleaned
      .replace(/[ \t]+/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n+[ \t]+/g, (match) => match.replace(/[ \t]/g, ""))
      .replace(/\n{3,}/g, "\n\n");
  } else {
    cleaned = cleaned.replace(/\s+/g, " ");
  }
  return cleaned.trim();
}

export function singleLine(label: string, min: number, max: number) {
  return z
    .string()
    .transform((value) => cleanText(value))
    .pipe(
      z
        .string()
        .min(1, `${label} is required`)
        .superRefine((value, context) => {
          if (min > 1 && value.length < min) {
            context.addIssue({
              code: "custom",
              message: `${label} must be at least ${min} characters`,
            });
          }
          if (value.length > max) {
            context.addIssue({
              code: "custom",
              message: `${label} must be at most ${max} characters`,
            });
          }
        }),
    );
}

export function multiLine(label: string, min: number, max: number) {
  return z
    .string()
    .transform((value) => cleanText(value, { multiline: true }))
    .pipe(
      z.string().superRefine((value, context) => {
        if (!value && min > 0) {
          context.addIssue({ code: "custom", message: `${label} is required` });
        }
        if (value.length > 0 && value.length < min) {
          context.addIssue({
            code: "custom",
            message: `${label} must be at least ${min} characters`,
          });
        }
        if (value.length > max) {
          context.addIssue({
            code: "custom",
            message: `${label} must be at most ${max} characters`,
          });
        }
      }),
    );
}

export function optionalSingleLine(label: string, max: number) {
  return z
    .string()
    .optional()
    .transform((value) => cleanText(value ?? ""))
    .transform((value) => (value === "" ? undefined : value))
    .refine(
      (value) => value === undefined || value.length <= max,
      `${label} must be at most ${max} characters`,
    );
}

export const personNameSchema = singleLine("Name", 2, 80).pipe(
  z
    .string()
    .regex(/^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u, "Name can only contain letters, spaces and . ' -"),
);

export const emailSchema = z
  .string()
  .transform((value) => value.trim().toLowerCase())
  .pipe(z.string().min(1, "Email is required").email("Enter a valid email address").max(254));

export const whatsappNumberSchema = z
  .string()
  .transform((value) => normalizeWhatsAppNumber(value) ?? "")
  .pipe(z.string().min(1, "Enter a valid WhatsApp number with country code"));

export const questionSchema = multiLine("Question", 10, 1500);

export function mustAccept(message: string) {
  return z.boolean().refine((value) => value === true, message);
}

export const honeypotSchema = z.string().optional();

export function isHoneypotTripped(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}
