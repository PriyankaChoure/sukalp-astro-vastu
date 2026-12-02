export function pickCustomerMatch<T extends { id: string }>(
  byEmail: T | null,
  byWhatsapp: T | null,
): { customer: T | null; matchedBy: "email" | "whatsapp" | "both" | null; conflict: boolean } {
  if (byEmail && byWhatsapp) {
    if (byEmail.id === byWhatsapp.id) {
      return { customer: byEmail, matchedBy: "both", conflict: false };
    }
    return { customer: byEmail, matchedBy: "email", conflict: true };
  }
  if (byEmail) return { customer: byEmail, matchedBy: "email", conflict: false };
  if (byWhatsapp) return { customer: byWhatsapp, matchedBy: "whatsapp", conflict: false };
  return { customer: null, matchedBy: null, conflict: false };
}
