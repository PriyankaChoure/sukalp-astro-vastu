export const theme = {
  colors: {
    primary: { DEFAULT: "#6D28D9", hover: "#5B21B6", foreground: "#FFFFFF", soft: "#F3EEFF" },
    secondary: { DEFAULT: "#F59E0B", hover: "#D98706", foreground: "#1F1235", soft: "#FEF3C7" },
    accent: { DEFAULT: "#C2410C", foreground: "#FFFFFF", soft: "#FFEDD5" },
    background: "#FDFBFF",
    surface: "#FFFFFF",
    foreground: "#1F1235",
    muted: { DEFAULT: "#F3EEFB", foreground: "#5B5470" },
    border: "#E5DDF3",
    success: { DEFAULT: "#276749", soft: "#E6F4EC" },
    warning: { DEFAULT: "#92610A", soft: "#FBF1DC" },
    danger: { DEFAULT: "#C53030", soft: "#FBE9E9" },
    whatsapp: { DEFAULT: "#15803D", hover: "#166534" },
  },
  gradients: { hero: "linear-gradient(135deg, #6D28D9 0%, #C026D3 100%)" },
  radius: {
    sm: "0.375rem",
    md: "0.625rem",
    lg: "1rem",
    full: "9999px",
  },
  layout: {
    containerMaxWidth: "72rem",
    headerHeight: "4.5rem",
    sectionSpacing: "5rem",
  },
  shadow: {
    card: "0 1px 3px rgba(31, 18, 53, 0.08), 0 8px 24px rgba(31, 18, 53, 0.06)",
  },
  fontVariables: {
    heading: "--font-heading",
    body: "--font-body",
  },
} as const;

export type Theme = typeof theme;
