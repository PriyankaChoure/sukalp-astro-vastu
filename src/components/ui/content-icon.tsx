import {
  Building2,
  FileText,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Video,
} from "lucide-react";
import { type ContentIcon } from "@/config";

const icons = {
  sparkles: Sparkles,
  building: Building2,
  shop: ShoppingBag,
  video: Video,
  file: FileText,
  shield: ShieldCheck,
  message: MessageCircle,
};

export function ContentIconBadge({ name }: { name: ContentIcon }) {
  const Icon = icons[name];
  return (
    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
      <Icon className="h-6 w-6" aria-hidden="true" />
    </span>
  );
}
