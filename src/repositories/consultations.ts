import { consultations } from "@/config/consultations";
import { rupeesToPaise } from "@/lib/money";
import type { Consultation } from "@/types/catalog";
import type { ConsultationConfig } from "@/lib/validation/catalog";

export function toConsultation(item: ConsultationConfig): Consultation {
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    kind: item.kind,
    shortDescription: item.shortDescription,
    description: item.description,
    includes: item.includes,
    pricePaise: rupeesToPaise(item.priceInr),
    gstRatePercent: item.gstRatePercent,
    sacCode: item.sacCode,
    durationMinutes: item.durationMinutes,
    mode: item.mode,
    deliverables: item.deliverables,
    sortOrder: item.sortOrder,
  };
}

export interface ConsultationRepository {
  list(options?: { kind?: "ASTROLOGY" | "VASTU" }): Promise<Consultation[]>;
  getBySlug(slug: string): Promise<Consultation | null>;
  getById(id: string): Promise<Consultation | null>;
  listRelated(consultation: Consultation, limit?: number): Promise<Consultation[]>;
}

export function createConfigConsultationRepository(
  items: readonly ConsultationConfig[],
): ConsultationRepository {
  const active = items
    .filter((item) => item.active)
    .map(toConsultation)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  return {
    async list(options = {}) {
      const result = options.kind ? active.filter((item) => item.kind === options.kind) : active;
      return [...result];
    },
    async getBySlug(slug) {
      return active.find((item) => item.slug === slug) ?? null;
    },
    async getById(id) {
      return active.find((item) => item.id === id) ?? null;
    },
    async listRelated(consultation, limit = 3) {
      const others = active.filter((item) => item.id !== consultation.id);
      return [
        ...others.filter((item) => item.kind === consultation.kind),
        ...others.filter((item) => item.kind !== consultation.kind),
      ].slice(0, Math.max(0, limit));
    },
  };
}

export const consultationRepository = createConfigConsultationRepository(consultations);
