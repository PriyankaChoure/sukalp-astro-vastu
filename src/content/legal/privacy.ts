import { business, legalSettings, site } from "@/config";
import { type LegalDocument } from "@/types/legal";

export function getPrivacyPolicy(): LegalDocument {
  const { grievanceOfficer } = legalSettings;
  return {
    title: "Privacy Policy",
    description: `How ${site.name} collects, uses, and protects personal information.`,
    intro: `This policy explains how ${business.legalName} ("we", "us", or "our") handles information when you use our website, consultations, or products.`,
    sections: [
      {
        heading: "Information we collect",
        paragraphs: ["Depending on how you use our services, we may collect:"],
        bullets: [
          "Contact details such as your name, email address, phone number, and WhatsApp number.",
          "For astrology consultations, your birth date, birth time, birth place, and the question you choose to share.",
          "For Vastu consultations, property details, an optional floor plan, and your question.",
          "For physical orders, your delivery address and delivery contact details.",
          "Payment status and transaction references. Payments are processed by Razorpay; we do not store your card, UPI, or bank details.",
          "Technical information such as browser, device, and basic usage data.",
          "Messages and support records exchanged with us.",
        ],
      },
      {
        heading: "How we use your information",
        paragraphs: [
          "We use information to respond to enquiries, arrange and deliver consultations, process orders, send booking and delivery updates, provide recordings or reports, handle support and refunds, improve our services, prevent misuse, and meet legal and accounting obligations.",
        ],
      },
      {
        heading: "Consent and WhatsApp messages",
        paragraphs: [
          `We use WhatsApp as our first contact channel for service-related updates and use email as a backup. We do not send unrelated marketing messages without separate consent. You may withdraw consent for optional communications by contacting us at ${site.contact.email}; this does not affect processing needed to fulfil a service or meet legal obligations.`,
        ],
      },
      {
        heading: "Who we share information with",
        paragraphs: [
          "We share only what is needed with service providers that help us operate, including Razorpay, email and WhatsApp providers, hosting, database and storage providers, and couriers. We may also disclose information to authorities where required by law. We do not sell personal information.",
        ],
      },
      {
        heading: "Recordings and reports",
        paragraphs: [
          "Consultation recordings and reports are private and are provided through a secure link that expires. Please do not share the link with anyone you do not want to access the material.",
        ],
      },
      {
        heading: "Retention",
        paragraphs: [
          `We keep service-related personal information for up to ${legalSettings.dataRetentionYears} years after the relevant interaction, unless a longer period is needed for a legal, accounting, or dispute-resolution purpose. Invoices and transaction records are retained for as long as applicable law requires.`,
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          `Subject to applicable law, including the Digital Personal Data Protection Act, 2023, you may ask to access or correct your personal information, request deletion, or withdraw consent where processing is based on consent. Contact us using the details below. Our grievance officer aims to respond within ${grievanceOfficer.responseDays} days.`,
        ],
      },
      {
        heading: "Security",
        paragraphs: [
          "We use reasonable administrative and technical safeguards designed to protect information. No online transmission or storage method can be guaranteed completely secure.",
        ],
      },
      {
        heading: "Cookies and analytics",
        paragraphs: [
          "Our website may use essential cookies or similar technologies for core functionality and may use analytics to understand site usage. You can manage cookies through your browser settings; disabling them may affect some features.",
        ],
      },
      {
        heading: "Children",
        paragraphs: [
          `Our services are intended for people aged ${legalSettings.minimumAge} or older. We do not knowingly collect personal information from children below this age without appropriate authorization.`,
        ],
      },
      {
        heading: "Changes to this policy",
        paragraphs: [
          "We may update this policy from time to time. The latest version and its update date will be posted on this page.",
        ],
      },
      {
        heading: "Grievance officer",
        paragraphs: [
          `${grievanceOfficer.name} is our grievance officer. You may contact them at ${grievanceOfficer.email} or ${grievanceOfficer.phone}.`,
        ],
      },
    ],
  };
}
