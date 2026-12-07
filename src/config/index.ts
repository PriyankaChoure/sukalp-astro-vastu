// Owners may add shared site configuration exports here; product catalogs stay private to repositories.
export { routes } from "./routes";
export { adminRoutes } from "./routes";
export { site } from "./site";
export { theme, type Theme } from "./theme";
export { navigation } from "./navigation";
export { business } from "./business";
export { shipping } from "./shipping";
export { homeContent, aboutContent, contactContent, type ContentIcon } from "./content";
export { legalSettings } from "./legal";
export {
  messagingChannels,
  whatsappTemplates,
  emailSubjects,
  type MessageEvent,
  type WhatsAppTemplate,
  whatsappApi,
  messagingPolicy,
} from "./messaging";
export { security } from "./security";
export { shopContent, cartSettings } from "./shop";
export { consultationContent } from "./consultation-content";
export { blogContent, blogSettings } from "./blog";
export { adminSettings } from "./admin";

// Product and consultation catalogs are excluded to enforce repository access; fonts load separately.
