import type { Config } from "tailwindcss";
import { theme } from "./src/config/theme";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: theme.colors,
      borderRadius: theme.radius,
      boxShadow: { card: theme.shadow.card },
      backgroundImage: { hero: theme.gradients.hero },
      spacing: { header: theme.layout.headerHeight, section: theme.layout.sectionSpacing },
      maxWidth: { container: theme.layout.containerMaxWidth },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        heading: ["var(--font-heading)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
