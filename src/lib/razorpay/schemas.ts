import { z } from "zod";

export const razorpayOrderSchema = z.object({
  id: z.string(),
  amount: z.number(),
  currency: z.string(),
  status: z.string(),
});

export const razorpayPaymentSchema = z.object({
  id: z.string(),
  order_id: z.string().nullish(),
  amount: z.number(),
  currency: z.string(),
  status: z.string(),
  method: z.string().nullish(),
});

const webhookPaymentEntitySchema = z.object({
  id: z.string(),
  order_id: z.string().nullish(),
  amount: z.number(),
  currency: z.string().optional(),
  status: z.string().optional(),
  method: z.string().nullish(),
  error_code: z.string().nullish(),
  error_description: z.string().nullish(),
  error_reason: z.string().nullish(),
});

const webhookRefundEntitySchema = z.object({
  id: z.string(),
  payment_id: z.string().nullish(),
  amount: z.number(),
});

export const webhookEventSchema = z.object({
  event: z.string(),
  payload: z
    .object({
      payment: z.object({ entity: webhookPaymentEntitySchema }).optional(),
      refund: z.object({ entity: webhookRefundEntitySchema }).optional(),
    })
    .default({}),
});

export type RazorpayWebhookEvent = z.output<typeof webhookEventSchema>;
