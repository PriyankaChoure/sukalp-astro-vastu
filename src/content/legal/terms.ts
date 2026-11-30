import { business, legalSettings, shipping, site } from "@/config";
import { formatInr, rupeesToPaise } from "@/lib/money";
import { type LegalDocument } from "@/types/legal";

export function getTerms(): LegalDocument {
  const priceTaxText = business.gst.pricesIncludeGst
    ? "Displayed prices include applicable GST unless a listing says otherwise."
    : "Applicable GST, if any, will be shown separately at checkout.";
  const shippingPrice = formatInr(rupeesToPaise(shipping.flatRateInr));
  const freeShippingText =
    shipping.freeShippingAboveInr > 0
      ? `Eligible orders above ${formatInr(rupeesToPaise(shipping.freeShippingAboveInr))} qualify for free shipping.`
      : "";

  return {
    title: "Terms & Conditions",
    description: `Terms for using ${site.name}'s website, consultations, and products.`,
    intro: `These terms apply when you use ${site.name}'s website or services. The services are operated by ${business.legalName}.`,
    sections: [
      {
        heading: "About these terms",
        paragraphs: [
          "By using this website, placing an order, or booking a consultation, you agree to these terms and the applicable policies linked on this site. Please do not use the site if you do not agree.",
        ],
      },
      {
        heading: "Our services",
        paragraphs: [
          "Consultations and related materials draw on traditional astrology and Vastu principles. They are provided for general guidance and discussion; no specific outcome is promised or guaranteed. They are not a substitute for professional medical, legal, financial, or other specialist advice.",
        ],
      },
      {
        heading: "Eligibility",
        paragraphs: [
          `You must be at least ${legalSettings.minimumAge} years old to use the services or place an order. By proceeding, you confirm that you meet this requirement.`,
        ],
      },
      {
        heading: "Booking a consultation",
        paragraphs: [
          "Submit the booking form with accurate contact and consultation details. A booking is received after successful payment. We will then contact you to fix a session time and share the details through WhatsApp and email. Please ensure the information you provide is accurate and let us know if it changes.",
        ],
      },
      {
        heading: "Prices and payment",
        paragraphs: [
          `Prices are stated in INR. ${priceTaxText}`,
          "Payment is processed securely through Razorpay. We do not receive or store your full card, UPI, or bank credentials.",
          "If a listing or checkout contains an obvious pricing error, we may contact you before fulfilling the order or booking. If payment has already been taken and we cannot fulfil at the corrected price, we will arrange a refund.",
        ],
      },
      {
        heading: "Orders and delivery",
        paragraphs: [
          `Physical orders are delivered within India. The standard shipping charge is ${shippingPrice}. ${freeShippingText}`,
          `We aim to dispatch eligible orders within ${legalSettings.dispatchWithinDays} days. Estimated delivery is ${shipping.estimatedDeliveryDays.min} to ${shipping.estimatedDeliveryDays.max} days after dispatch and may vary by location or courier.`,
          "Please provide a complete and accurate delivery address. Further details are in our Shipping Policy.",
        ],
      },
      {
        heading: "Cancellations and refunds",
        paragraphs: [
          `Consultations may be cancelled or rescheduled without charge until ${legalSettings.consultation.freeCancelBeforeHours} hours before the scheduled session. Product and payment remedies depend on the circumstances and are described in our Refund & Cancellation Policy.`,
        ],
      },
      {
        heading: "Recordings and reports",
        paragraphs: [
          "A consultation may be recorded and a written report may be provided. These materials are for your personal use only. Do not publish, resell, distribute, or use them to misrepresent the consultant or our services.",
        ],
      },
      {
        heading: "Intellectual property",
        paragraphs: [
          "Website text, branding, designs, recordings, reports, and other materials belong to us or their respective rights holders. You may use materials delivered to you for personal purposes, subject to these terms.",
        ],
      },
      {
        heading: "Acceptable use",
        paragraphs: [
          "Do not misuse the website, interfere with its operation, attempt unauthorized access, submit unlawful or misleading information, or infringe another person's rights.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: [
          "To the extent permitted by law, we are not liable for indirect or consequential loss arising from use of the website or general guidance. Nothing in these terms excludes liability that cannot lawfully be excluded or limits your statutory rights.",
        ],
      },
      {
        heading: "Changes to these terms",
        paragraphs: [
          "We may update these terms by posting a revised version on this page. The version in effect when you place an order or booking will apply to that transaction, subject to applicable law.",
        ],
      },
      {
        heading: "Governing law",
        paragraphs: [
          `These terms are governed by the laws of India. Subject to applicable law, courts in ${legalSettings.governingLawCity} will have jurisdiction.`,
        ],
      },
      {
        heading: "Contact us",
        paragraphs: [
          `For questions about these terms, contact ${site.name} at ${site.contact.email} or ${site.contact.phone}.`,
        ],
      },
    ],
  };
}
