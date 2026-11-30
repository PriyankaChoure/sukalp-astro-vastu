import { legalSettings, shipping, site } from "@/config";
import { formatInr, rupeesToPaise } from "@/lib/money";
import { type LegalDocument } from "@/types/legal";

export function getShippingPolicy(): LegalDocument {
  const freeShippingText =
    shipping.freeShippingAboveInr > 0
      ? `Orders above ${formatInr(rupeesToPaise(shipping.freeShippingAboveInr))} qualify for free shipping.`
      : "";
  const shippingChargeText =
    `The standard shipping charge is ${formatInr(rupeesToPaise(shipping.flatRateInr))}. ${freeShippingText}`.trim();
  const codText = shipping.codAvailable
    ? "Payment on delivery is available for eligible addresses and orders; availability is shown at checkout."
    : "Payment on delivery is not available. Please pay online at checkout.";

  return {
    title: "Shipping Policy",
    description: `Dispatch, delivery, and digital delivery information for ${site.name}.`,
    sections: [
      {
        heading: "Where we deliver",
        paragraphs: ["Physical products are currently delivered within India only."],
      },
      {
        heading: "Dispatch and delivery time",
        paragraphs: [
          `We aim to dispatch physical orders within ${legalSettings.dispatchWithinDays} days after payment and order confirmation. Estimated delivery is ${shipping.estimatedDeliveryDays.min} to ${shipping.estimatedDeliveryDays.max} days after dispatch. Delivery times are estimates and may vary by location, courier operations, weather, or other circumstances outside our control.`,
        ],
      },
      {
        heading: "Shipping charges",
        paragraphs: [shippingChargeText],
      },
      {
        heading: "Payment on delivery",
        paragraphs: [codText],
      },
      {
        heading: "Tracking",
        paragraphs: [
          "Where tracking is available, we will share the tracking details by WhatsApp and email after dispatch.",
        ],
      },
      {
        heading: "Address accuracy",
        paragraphs: [
          "Please check that your delivery address and contact details are complete and accurate before placing an order. Delays or failed delivery caused by incorrect or incomplete details may require a new delivery arrangement.",
        ],
      },
      {
        heading: "Consultation recordings and reports",
        paragraphs: [
          `Consultation recordings and reports are delivered digitally through a secure link. The link expires after ${shipping.digitalDelivery.linkExpiryDays} days and allows up to ${shipping.digitalDelivery.maxDownloadsPerLink} downloads. Contact us if you have trouble accessing a file before the link expires.`,
        ],
      },
      {
        heading: "Questions",
        paragraphs: [
          `For a delivery or digital-access question, contact us at ${site.contact.email} or ${site.contact.phone}.`,
        ],
      },
    ],
  };
}
