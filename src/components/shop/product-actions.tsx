import { MessageCircle } from "lucide-react";
import { site } from "@/config";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { buildWhatsAppLink, isValidWhatsAppNumber } from "@/lib/whatsapp-link";
import type { Product } from "@/types/catalog";

export function ProductActions({ product }: { product: Product }) {
  const whatsappNumber = site.contact.whatsappNumber;

  return (
    <div className="space-y-3">
      {product.inStock ? (
        <AddToCartButton productId={product.id} />
      ) : (
        <Badge tone="danger">Out of stock</Badge>
      )}
      {isValidWhatsAppNumber(whatsappNumber) ? (
        <ButtonLink
          href={buildWhatsAppLink(
            whatsappNumber,
            `Hello, I would like to know more about ${product.name}.`,
          )}
          variant="outline"
          size="lg"
          fullWidth
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle aria-hidden="true" size={18} />
          Ask about this on WhatsApp
        </ButtonLink>
      ) : null}
    </div>
  );
}
