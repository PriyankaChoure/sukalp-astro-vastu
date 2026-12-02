export function normalizeWhatsAppNumber(input: string): string | null {
  const trimmed = input.trim();
  const international = trimmed.startsWith("+") || trimmed.startsWith("00");
  let digits = trimmed.replace(/[\s().-]/g, "");
  if (trimmed.startsWith("+")) digits = digits.slice(1);
  else if (trimmed.startsWith("00")) digits = digits.slice(2);
  else digits = digits.replace(/\D/g, "");

  if (!/^\d+$/.test(digits)) return null;

  if (international) {
    if (digits.startsWith("0")) return null;
    if (digits.startsWith("91")) {
      return /^91[6-9]\d{9}$/.test(digits) ? digits : null;
    }
    return /^\d{8,15}$/.test(digits) ? digits : null;
  }

  const noSeparators = trimmed.replace(/[ ()-]/g, "");
  if (/^[6-9]\d{9}$/.test(noSeparators)) return `91${noSeparators}`;
  if (/^0[6-9]\d{9}$/.test(noSeparators)) return `91${noSeparators.slice(1)}`;
  if (/^91[6-9]\d{9}$/.test(noSeparators)) return noSeparators;
  return null;
}

export function formatWhatsAppForDisplay(digits: string): string {
  if (/^91[6-9]\d{9}$/.test(digits)) {
    const subscriber = digits.slice(2);
    return `+91 ${subscriber.slice(0, 5)} ${subscriber.slice(5)}`;
  }
  return `+${digits}`;
}
