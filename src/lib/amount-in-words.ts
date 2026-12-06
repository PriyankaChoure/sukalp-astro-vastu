const ones = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function underHundred(value: number): string {
  if (value < 20) return ones[value] ?? "";
  const remainder = value % 10;
  return `${tens[Math.floor(value / 10)]}${remainder ? `-${ones[remainder]}` : ""}`;
}

function underThousand(value: number): string {
  const hundred = Math.floor(value / 100);
  const rest = value % 100;
  const parts: string[] = [];
  if (hundred) parts.push(`${ones[hundred]} Hundred`);
  if (rest) parts.push(underHundred(rest));
  return parts.join(" ");
}

function indianWords(value: number): string {
  if (value === 0) return "Zero";
  const groups: { place: number; label: string }[] = [
    { place: 10000000, label: "Crore" },
    { place: 100000, label: "Lakh" },
    { place: 1000, label: "Thousand" },
  ];
  const parts: string[] = [];
  let rest = value;
  for (const group of groups) {
    const count = Math.floor(rest / group.place);
    if (count) parts.push(`${underThousand(count)} ${group.label}`);
    rest %= group.place;
  }
  if (rest) parts.push(underThousand(rest));
  return parts.join(" ");
}

export function amountInWords(paise: number): string {
  if (!Number.isInteger(paise) || paise < 0)
    throw new Error("Amount must be a non-negative integer");
  const rupees = Math.floor(paise / 100);
  const fractionalPaise = paise % 100;
  const rupeeWords = indianWords(rupees);
  if (fractionalPaise === 0) return `Indian Rupees ${rupeeWords} Only`;
  const paiseWords =
    fractionalPaise < 100 ? underHundred(fractionalPaise) : indianWords(fractionalPaise);
  return `Indian Rupees ${rupeeWords} and ${paiseWords} Paise Only`;
}
