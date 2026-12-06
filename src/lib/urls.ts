import "server-only";
import { routes } from "@/config/routes";
import { env } from "@/lib/env";
import { createAccessToken } from "@/lib/tokens";

export function absoluteUrl(path: string): string {
  return `${env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

export function bookingPageUrl(ref: string): string {
  const token = createAccessToken("booking", ref);
  return absoluteUrl(`${routes.bookingStatus(ref)}?t=${encodeURIComponent(token)}`);
}

export function orderPageUrl(ref: string): string {
  const token = createAccessToken("order", ref);
  return absoluteUrl(`${routes.orderStatus(ref)}?t=${encodeURIComponent(token)}`);
}

export function bookingInvoiceUrl(ref: string): string {
  const token = createAccessToken("booking", ref);
  return absoluteUrl(`${routes.bookingInvoice(ref)}?t=${encodeURIComponent(token)}`);
}

export function orderInvoiceUrl(ref: string): string {
  const token = createAccessToken("order", ref);
  return absoluteUrl(`${routes.orderInvoice(ref)}?t=${encodeURIComponent(token)}`);
}
