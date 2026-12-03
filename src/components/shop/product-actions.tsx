import { MessageCircle } from "lucide-react";
import { site } from "@/config";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { buildWhatsAppLink, isValidWhatsAppNumber } from "@/lib/whatsapp-link";
import type { Product } from "@/types/catalog";

export function ProductActions({ product }: { product: Product }) {
  const whatsappNumber = site.contact.whatsappNumber;

  return (
    <div className="space-y-3">
      {product.inStock ? (
        // Module 9 replaces this disabled placeholder with cart behavior.
        <Button size="lg" fullWidth disabled>
          Add to cart
        </Button>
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
