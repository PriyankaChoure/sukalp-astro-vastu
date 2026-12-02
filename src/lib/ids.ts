import "server-only";
import { randomInt } from "node:crypto";

export const REF_PREFIXES = { booking: "BK", order: "OD" } as const;
export const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export type RefKind = keyof typeof REF_PREFIXES;

export function generateRef(kind: RefKind): string {
  let chars = "";
  for (let i = 0; i < 8; i += 1) chars += ALPHABET.charAt(randomInt(ALPHABET.length));
  return `${REF_PREFIXES[kind]}-${chars.slice(0, 4)}-${chars.slice(4)}`;
}

export function isValidRef(kind: RefKind, value: string): boolean {
  const prefix = REF_PREFIXES[kind];
  return new RegExp(`^${prefix}-[${ALPHABET}]{4}-[${ALPHABET}]{4}$`).test(value);
}

export function normalizeRef(kind: RefKind, input: string): string | null {
  const prefix = REF_PREFIXES[kind];
  const compact = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!compact.startsWith(prefix) || compact.length !== prefix.length + 8) return null;
  const chars = compact.slice(prefix.length);
  if (![...chars].every((char) => ALPHABET.includes(char))) return null;
  return `${prefix}-${chars.slice(0, 4)}-${chars.slice(4)}`;
}
