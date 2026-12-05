import { z } from "zod";
import { optionalSingleLine, singleLine } from "./common";

export const PROPERTY_TYPES = [
  "HOUSE",
  "APARTMENT",
  "OFFICE",
  "SHOP",
  "FACTORY",
  "PLOT",
  "OTHER",
] as const;
export const FACING_DIRECTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

export function todayInIndia(nowMs = Date.now()) {
  const date = new Date(nowMs + 5.5 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

export const astrologyDetailsSchema = z.object({
  type: z.literal("ASTROLOGY"),
  dateOfBirth: z
    .string()
    .refine(isValidIsoDate, "Enter a valid date of birth")
    .refine((value) => value >= "1900-01-01", "Enter a valid date of birth")
    .refine((value) => value <= todayInIndia(), "Date of birth cannot be in the future"),
  timeOfBirth: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter the time as HH:MM (24-hour)"),
  placeOfBirth: singleLine("Place of birth", 2, 120),
});

export const vastuDetailsSchema = z.object({
  type: z.literal("VASTU"),
  propertyType: z.enum(PROPERTY_TYPES),
  city: singleLine("City", 2, 80),
  address: optionalSingleLine("Address", 300),
  facing: z.enum(FACING_DIRECTIONS).optional(),
});

export const bookingDetailsSchema = z.discriminatedUnion("type", [
  astrologyDetailsSchema,
  vastuDetailsSchema,
]);

export type AstrologyDetails = z.output<typeof astrologyDetailsSchema>;
export type VastuDetails = z.output<typeof vastuDetailsSchema>;
export type BookingDetails = z.output<typeof bookingDetailsSchema>;
