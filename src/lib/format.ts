import { site } from "@/config/site";

export function formatDateTimeIst(date: Date): string {
  const formatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: site.timezone,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return `${formatted} IST`;
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}
