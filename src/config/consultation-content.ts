export const consultationContent = {
  list: {
    title: "Consultations",
    description: "Choose an astrology or Vastu consultation.",
  },
  kinds: {
    ASTROLOGY: {
      title: "Astrology consultations",
      description: "One-to-one guidance based on your birth details.",
    },
    VASTU: {
      title: "Vastu consultations",
      description: "Practical guidance for homes and work spaces.",
    },
  },
  modeLabels: { PHONE: "Phone call", VIDEO: "Video call" },
  kindBadges: { ASTROLOGY: "Astrology", VASTU: "Vastu" },
  whatHappensNext: {
    title: "What happens next",
    steps: [
      "Pay securely and receive a confirmation by email and WhatsApp.",
      "We contact you to fix a convenient time.",
      "Your session takes place by phone or video.",
      "You receive the recording and a written PDF summary through a secure link.",
    ],
  },
  form: {
    title: "Book this consultation",
    astrologyHint:
      "Please enter your birth details as accurately as you can. If you are not sure of the exact time, give your best estimate and mention it in your question.",
    vastuHint: "Share the property details below so we can prepare for the discussion.",
    questionLabels: {
      ASTROLOGY: "What would you like to know?",
      VASTU: "What would you like help with?",
    },
    questionPlaceholder: "Tell us briefly about your question or concern.",
    stateHint: "Used for the tax details on your invoice.",
    consentText:
      "I agree to the Terms & Conditions and Privacy Policy, and I consent to my birth/property details and contact details being used to prepare and deliver my consultation.",
    whatsappConsentText:
      "Send me booking updates on WhatsApp (recommended). Without this we use email only.",
  },
  propertyTypeLabels: {
    HOUSE: "House",
    APARTMENT: "Apartment / Flat",
    OFFICE: "Office",
    SHOP: "Shop",
    FACTORY: "Factory",
    PLOT: "Plot / Land",
    OTHER: "Other",
  },
  facingLabels: {
    N: "North",
    NE: "North-East",
    E: "East",
    SE: "South-East",
    S: "South",
    SW: "South-West",
    W: "West",
    NW: "North-West",
  },
} as const;
