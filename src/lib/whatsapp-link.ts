export function isValidWhatsAppNumber(n: string) {
  return /^\d{8,15}$/.test(n);
}

export function buildWhatsAppLink(number: string, message?: string) {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
