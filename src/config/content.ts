import { routes } from "./routes";

export type ContentIcon =
  "sparkles" | "building" | "shop" | "video" | "file" | "shield" | "message";

interface ContentLink {
  label: string;
  href: string;
}

interface ContentItem {
  title: string;
  description: string;
}

interface IconContentItem extends ContentItem {
  icon: ContentIcon;
}

export interface HomeContent {
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: ContentLink;
    secondaryCta: ContentLink;
  };
  services: {
    title: string;
    description: string;
    items: (IconContentItem & { href: string; cta: string })[];
  };
  steps: {
    title: string;
    description: string;
    items: ContentItem[];
  };
  highlights: {
    title: string;
    items: IconContentItem[];
  };
  faqs: {
    title: string;
    items: { question: string; answer: string }[];
  };
  closingCta: {
    title: string;
    description: string;
    cta: ContentLink;
  };
}

export interface AboutContent {
  title: string;
  intro: string;
  image: { src: string; alt: string };
  story: { title: string; paragraphs: string[] };
  values: { title: string; items: ContentItem[] };
  credentials: { title: string; items: string[] };
  closingCta: { title: string; description: string; cta: ContentLink };
}

export interface ContactContent {
  title: string;
  intro: string;
  replyNote: string;
  whatToShare: string[];
}

export const homeContent: HomeContent = {
  hero: {
    eyebrow: "Astrology and Vastu guidance",
    title: "Thoughtful guidance for your questions and spaces",
    description:
      "Explore one-to-one consultations and selected Vastu products, with clear information about each step.",
    primaryCta: { label: "Book a Consultation", href: routes.consultations },
    secondaryCta: { label: "Shop Vastu Products", href: routes.shop },
  },
  services: {
    title: "Ways to explore",
    description: "Choose the service or product that best fits what you are looking for.",
    items: [
      {
        icon: "sparkles",
        title: "Astrology consultations",
        description:
          "Discuss your questions in a one-to-one session informed by traditional astrology.",
        href: routes.consultations,
        cta: "Explore consultations",
      },
      {
        icon: "building",
        title: "Vastu consultations",
        description: "Review a home or work-space layout and discuss practical observations.",
        href: routes.consultations,
        cta: "Explore consultations",
      },
      {
        icon: "shop",
        title: "Vastu products",
        description: "Browse a considered selection of products for your home and space.",
        href: routes.shop,
        cta: "Browse products",
      },
    ],
  },
  steps: {
    title: "How it works",
    description: "A clear process from choosing a service to receiving your session details.",
    items: [
      {
        title: "Choose a consultation",
        description:
          "Review the available consultation options and select one that suits your needs.",
      },
      {
        title: "Share your details",
        description: "Provide the information needed to prepare for your consultation.",
      },
      {
        title: "Pay securely",
        description: "Complete payment through the secure Razorpay checkout.",
      },
      {
        title: "Get your session",
        description: "We will contact you to fix a time and share the session details.",
      },
    ],
  },
  highlights: {
    title: "What to expect",
    items: [
      {
        icon: "video",
        title: "One-to-one sessions",
        description: "Time to discuss your questions directly with the consultant.",
      },
      {
        icon: "file",
        title: "Recording and summary",
        description: "A session recording and PDF summary shared by secure link.",
      },
      {
        icon: "shield",
        title: "Secure payments",
        description: "Payments are processed through Razorpay.",
      },
      {
        icon: "message",
        title: "WhatsApp updates",
        description: "Booking updates are shared on WhatsApp, with email as a backup.",
      },
    ],
  },
  faqs: {
    title: "Frequently asked questions",
    items: [
      {
        question: "Do I need an account to book?",
        answer: "No. You can book a consultation without creating an account.",
      },
      {
        question: "How will I know my booking is confirmed?",
        answer:
          "We will send a booking confirmation by email and WhatsApp, then contact you to fix a time.",
      },
      {
        question: "Will I receive a recording?",
        answer: "Yes. A recording and PDF summary will be shared through a secure link.",
      },
      {
        question: "Can you guarantee an outcome?",
        answer:
          "No. Guidance is based on traditional principles and is not a substitute for professional medical, legal or financial advice.",
      },
      {
        question: "How do you use my personal data?",
        answer:
          "We use the details you provide to arrange and deliver your service, handle payment and support requests, and meet legal obligations. See our Privacy Policy for details.",
      },
      {
        question: "What if my payment fails?",
        answer:
          "A failed payment is usually reversed in a few working days. If it is not, contact us with the payment reference.",
      },
    ],
  },
  closingCta: {
    title: "Have a question to discuss?",
    description: "Explore the consultation options and choose what feels relevant to you.",
    cta: { label: "Book a Consultation", href: routes.consultations },
  },
};

export const aboutContent: AboutContent = {
  title: "About Us",
  intro: "REPLACE_ME: Write a concise introduction to the business and the guidance it offers.",
  image: {
    src: "/images/placeholder.svg",
    alt: "REPLACE_ME: Describe the business-related image shown here.",
  },
  story: {
    title: "Our story",
    paragraphs: [
      "REPLACE_ME: Describe how the business began and what led to its focus on astrology and Vastu.",
      "REPLACE_ME: Explain the approach to consultations and how clients can expect to work with the team.",
    ],
  },
  values: {
    title: "Our values",
    items: [
      {
        title: "Honest guidance",
        description:
          "We explain what a service includes and set clear expectations about its limits.",
      },
      {
        title: "Practical advice",
        description: "We aim to share observations in a clear, considerate, and useful way.",
      },
      {
        title: "Privacy and respect",
        description: "We treat personal details and questions with care and respect.",
      },
    ],
  },
  credentials: {
    title: "Experience and credentials",
    items: ["REPLACE_ME: Add verified qualifications, memberships, and relevant experience."],
  },
  closingCta: {
    title: "Explore our services",
    description: "Find a consultation or product that suits what you are looking for.",
    cta: { label: "View consultations", href: routes.consultations },
  },
};

export const contactContent: ContactContent = {
  title: "Contact Us",
  intro:
    "Get in touch with a question about a consultation, an order, or the information on this site.",
  replyNote: "We reply on WhatsApp first, and by email if we cannot reach you there.",
  whatToShare: [
    "Your name and the best way to reach you.",
    "Whether your question is about a consultation, an order, or something else.",
    "For an existing booking or order, its reference number if you have it.",
  ],
};
