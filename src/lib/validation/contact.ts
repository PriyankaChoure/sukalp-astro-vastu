import { z } from "zod";
import { isValidStateCode } from "../india-states";
import {
  emailSchema,
  mustAccept,
  personNameSchema,
  singleLine,
  optionalSingleLine,
  whatsappNumberSchema,
} from "./common";

export const customerContactSchema = z.object({
  name: personNameSchema,
  email: emailSchema,
  whatsappNumber: whatsappNumberSchema,
});

export const consentSchema = z.object({
  acceptPolicies: mustAccept("Please accept the Terms and Privacy Policy to continue"),
  whatsappConsent: z.boolean().default(false),
});

export const shippingAddressSchema = z.object({
  name: personNameSchema,
  line1: singleLine("Address line 1", 5, 120),
  line2: optionalSingleLine("Address line 2", 120),
  city: singleLine("City", 2, 60),
  stateCode: z.string().refine(isValidStateCode, "Select your state"),
  postalCode: z
    .string()
    .transform((value) => value.replace(/\s/g, ""))
    .pipe(z.string().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code")),
});

export type CustomerContactInput = z.input<typeof customerContactSchema>;
export type CustomerContact = z.output<typeof customerContactSchema>;
export type ShippingAddress = z.output<typeof shippingAddressSchema>;
