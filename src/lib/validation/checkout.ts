import { z } from "zod";
import { cartItemsSchema } from "./cart";
import { customerContactSchema, shippingAddressSchema, consentSchema } from "./contact";
import { honeypotSchema, multiLine } from "./common";

export const checkoutInputSchema = z.object({
  items: cartItemsSchema,
  contact: customerContactSchema,
  shipping: shippingAddressSchema,
  customerNote: z
    .string()
    .optional()
    .default("")
    .pipe(multiLine("Note", 0, 300)),
  consent: consentSchema,
  turnstileToken: z.string().max(2048).optional(),
  website: honeypotSchema,
});

export type CheckoutInput = z.output<typeof checkoutInputSchema>;
