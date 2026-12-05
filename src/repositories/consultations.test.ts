import { describe, expect, it } from "vitest";
import { defineConsultations } from "@/lib/validation/catalog";
import { createConfigConsultationRepository } from "./consultations";

const fixtures = defineConsultations([
  {
    id: "astro-later",
    slug: "astro-later",
    name: "Astro Later",
    kind: "ASTROLOGY",
    shortDescription: "An astrology consultation.",
    description: "A longer astrology description.",
    includes: ["One-to-one session"],
    priceInr: 1100,
    gstRatePercent: 18,
    sacCode: "000000",
    durationMinutes: 30,
    mode: "PHONE",
    sortOrder: 20,
  },
  {
    id: "astro-first",
    slug: "astro-first",
    name: "Astro First",
    kind: "ASTROLOGY",
    shortDescription: "An astrology consultation.",
    description: "A longer astrology description.",
    includes: ["One-to-one session"],
    priceInr: 1500,
    gstRatePercent: 18,
    sacCode: "000000",
    durationMinutes: 45,
    mode: "VIDEO",
    sortOrder: 10,
  },
  {
    id: "vastu",
    slug: "vastu",
    name: "Vastu",
    kind: "VASTU",
    shortDescription: "A Vastu consultation.",
    description: "A longer Vastu description.",
    includes: ["One-to-one session"],
    priceInr: 2100,
    gstRatePercent: 18,
    sacCode: "000000",
    durationMinutes: 60,
    mode: "VIDEO",
    sortOrder: 10,
  },
  {
    id: "hidden",
    slug: "hidden",
    name: "Hidden",
    kind: "VASTU",
    shortDescription: "A hidden consultation.",
    description: "A hidden consultation description.",
    includes: ["One-to-one session"],
    priceInr: 1000,
    gstRatePercent: 18,
    sacCode: "000000",
    durationMinutes: 30,
    mode: "PHONE",
    active: false,
  },
]);

describe("config consultation repository", () => {
  const repository = createConfigConsultationRepository(fixtures);

  it("hides inactive items, sorts, and converts paise", async () => {
    const listed = await repository.list();
    expect(listed.map((item) => item.slug)).toEqual(["astro-first", "vastu", "astro-later"]);
    expect(listed.find((item) => item.slug === "astro-later")).toMatchObject({
      pricePaise: 110000,
    });
  });
  it("filters kind and handles unknown lookups", async () => {
    expect((await repository.list({ kind: "ASTROLOGY" })).map((item) => item.slug)).toEqual([
      "astro-first",
      "astro-later",
    ]);
    expect(await repository.getBySlug("hidden")).toBeNull();
    expect(await repository.getById("hidden")).toBeNull();
  });
  it("orders related by same kind then other kinds", async () => {
    const consultation = await repository.getBySlug("astro-first");
    expect(consultation).not.toBeNull();
    if (consultation) {
      expect((await repository.listRelated(consultation, 3)).map((item) => item.slug)).toEqual([
        "astro-later",
        "vastu",
      ]);
    }
  });
});
