export function financialYearFor(date: Date): { label: string; short: string } {
  const ist = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth() + 1;
  const start = month >= 4 ? year : year - 1;
  const end = start + 1;
  return {
    label: `${start}-${String(end).slice(-2)}`,
    short: `${String(start).slice(-2)}-${String(end).slice(-2)}`,
  };
}

export function formatInvoiceNumber(input: {
  prefix: string;
  short: string;
  sequence: number;
  padding: number;
}): string {
  const number = `${input.prefix}/${input.short}/${String(input.sequence).padStart(input.padding, "0")}`;
  if (number.length > 16) throw new Error("Invoice number must be at most 16 characters");
  return number;
}
