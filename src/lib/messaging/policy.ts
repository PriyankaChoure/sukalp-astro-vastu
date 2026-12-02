import type { MessageEvent } from "@/config/messaging";
import { messagingPolicy } from "@/config/messaging";

export function shouldAttemptWhatsApp(input: {
  whatsappConsent: boolean;
  numberIsValid: boolean;
}): boolean {
  return input.whatsappConsent && input.numberIsValid;
}

export function shouldSendEmail(input: {
  event: MessageEvent;
  attemptedWhatsApp: boolean;
  whatsappSucceeded: boolean;
  alwaysEmail?: readonly MessageEvent[];
}): boolean {
  const alwaysEmail = input.alwaysEmail ?? messagingPolicy.alwaysEmail;
  return alwaysEmail.includes(input.event) || !input.attemptedWhatsApp || !input.whatsappSucceeded;
}
