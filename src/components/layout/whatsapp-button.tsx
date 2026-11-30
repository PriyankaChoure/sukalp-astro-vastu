import { MessageCircle } from "lucide-react";
import { site } from "@/config";
import { buildWhatsAppLink, isValidWhatsAppNumber } from "@/lib/whatsapp-link";

export function WhatsAppButton() {
  const number = site.contact.whatsappNumber;
  if (!isValidWhatsAppNumber(number)) return null;
  return (
    <a
      href={buildWhatsAppLink(number, site.contact.whatsappDefaultMessage)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center gap-2 rounded-full bg-whatsapp text-white shadow-card hover:bg-whatsapp-hover sm:w-auto sm:px-5"
    >
      <MessageCircle className="h-6 w-6" />
      <span className="hidden text-sm font-semibold sm:inline">Chat on WhatsApp</span>
    </a>
  );
}
