import { legalSettings, site } from "@/config";
import { type LegalDocument } from "@/types/legal";

export function getRefundPolicy(): LegalDocument {
  const { consultation, products, refundProcessingDays } = legalSettings;
  const changeOfMindText = products.acceptsChangeOfMindReturns
    ? `Change-of-mind returns are accepted within ${products.changeOfMindReturnDays} days of delivery, provided the item is unused and in its original condition.`
    : "We do not accept returns or refunds for a change of mind.";

  return {
    title: "Refund & Cancellation Policy",
    description: `Cancellation, rescheduling, and refund information for ${site.name}.`,
    intro: "Please review the relevant section below before making a booking or order.",
    sections: [
      {
        heading: "Consultations",
        paragraphs: [
          "If we have not fixed a session time, you may request a full refund.",
          `You may cancel or reschedule without charge until ${consultation.freeCancelBeforeHours} hours before the scheduled session. A cancellation request made inside that window, or a missed session without notice, is not eligible for a refund.`,
          "If we cancel a session, you may choose a full reschedule or a full refund.",
          "A consultation is not refundable after its recording and report have been delivered.",
        ],
      },
      {
        heading: "Products",
        paragraphs: [
          `If an item is damaged, defective, or incorrect, report it within ${products.reportIssueWithinDays} days of delivery and include clear photographs of the item and packaging. After review, we will arrange a replacement or refund as appropriate.`,
          changeOfMindText,
        ],
      },
      {
        heading: "Failed or duplicate payments",
        paragraphs: [
          "A failed payment is usually reversed automatically by the payment provider within a few working days. If you see a duplicate charge or an amount that has not been reversed, contact us with the payment reference so we can investigate.",
        ],
      },
      {
        heading: "How refunds are paid",
        paragraphs: [
          `Approved refunds are issued to the original payment method within ${refundProcessingDays}. The time taken for the amount to appear may also depend on your bank or payment provider.`,
        ],
      },
      {
        heading: "How to make a request",
        paragraphs: [
          `Contact us at ${site.contact.email} or ${site.contact.phone}. Include your name, booking or order reference, the reason for the request, and any supporting photos or payment reference. We may ask for additional information to review the request.`,
        ],
      },
    ],
  };
}
