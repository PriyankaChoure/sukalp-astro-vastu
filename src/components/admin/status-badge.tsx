import { Badge } from "@/components/ui/badge";
export function StatusBadge({ status }: { status: string }) {
  const tone = ["PAID", "CAPTURED", "DELIVERED", "COMPLETED", "SENT", "DELIVERED"].includes(status)
    ? "success"
    : ["CANCELLED", "FAILED", "REFUNDED"].includes(status)
      ? "danger"
      : [
            "PENDING_PAYMENT",
            "SCHEDULED",
            "SHIPPED",
            "QUEUED",
            "AUTHORIZED",
            "CREATED",
            "PARTIALLY_REFUNDED",
          ].includes(status)
        ? "warning"
        : "neutral";
  return <Badge tone={tone}>{status.replaceAll("_", " ")}</Badge>;
}
