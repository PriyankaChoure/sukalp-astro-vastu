import { z } from "zod";
import { isValidStateCode } from "@/lib/india-states";
import { bookingDetailsSchema } from "./booking-details";
import { consentSchema, customerContactSchema } from "./contact";
import { honeypotSchema, questionSchema } from "./common";

export const bookingInputSchema = z.object({
  consultationId: z.string().min(1).max(100),
  contact: customerContactSchema,
  details: bookingDetailsSchema,
  question: questionSchema,
  billingStateCode: z
    .string()
    .optional()
    .refine(
      (value) => value === undefined || value === "" || isValidStateCode(value),
      "Select a valid state",
    ),
  consent: consentSchema,
  turnstileToken: z.string().max(2048).optional(),
  website: honeypotSchema,
});

export type BookingInput = z.output<typeof bookingInputSchema>;
