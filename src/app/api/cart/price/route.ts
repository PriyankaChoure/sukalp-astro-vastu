import { z } from "zod";
import { cartSettings } from "@/config/shop";
import { apiOk, getClientIp, rateLimitedResponse, readJsonBody } from "@/lib/api";
import { cartItemSchema, normalizeCartItems } from "@/lib/validation/cart";
import { isValidStateCode } from "@/lib/india-states";
import { checkRateLimit } from "@/lib/rate-limit";
import { buildCartQuote } from "@/services/cart-quote";

export const dynamic = "force-dynamic";

const schema = z.object({
  items: z.array(cartItemSchema).max(cartSettings.maxLines),
  shippingStateCode: z.string().optional(),
});

export async function POST(request: Request) {
  const limit = await checkRateLimit("cartQuote", getClientIp(request.headers));
  if (!limit.ok) return rateLimitedResponse(limit.retryAfterSeconds);
  const body = await readJsonBody(request, schema);
  if (!body.ok) return body.response;
  const stateCode = isValidStateCode(body.data.shippingStateCode)
    ? body.data.shippingStateCode
    : null;
  const quote = await buildCartQuote(normalizeCartItems(body.data.items), stateCode);
  return apiOk(quote);
}
