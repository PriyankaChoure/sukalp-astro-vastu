import { describe, expect, it } from "vitest";
import { defineProducts } from "@/lib/validation/catalog";
import { createConfigProductRepository } from "./products";

const fixtures = defineProducts([
  {
    id: "pyramid-later",
    slug: "copper-pyramid",
    name: "Copper Pyramid",
    shortDescription: "A copper pyramid for display at home.",
    description: "A decorative pyramid.",
    category: "pyramids",
    type: "PHYSICAL",
    priceInr: 899.5,
    mrpInr: 1199,
    gstRatePercent: 18,
    hsnCode: "123456",
    images: ["/images/copper-pyramid.jpg", "/images/copper-pyramid-side.jpg"],
    featured: true,
    sortOrder: 20,
  },
  {
    id: "yantra-first",
    slug: "brass-yantra",
    name: "Brass Yantra",
    shortDescription: "A brass yantra for decorative display.",
    description: "A decorative brass yantra.",
    category: "yantras",
    type: "PHYSICAL",
    priceInr: 1000,
    gstRatePercent: 18,
    hsnCode: "123456",
    images: ["/images/brass-yantra.jpg"],
    sortOrder: 10,
  },
  {
    id: "pyramid-first",
    slug: "stone-pyramid",
    name: "Stone Pyramid",
    shortDescription: "A stone pyramid for decorative display.",
    description: "A decorative stone pyramid.",
    category: "pyramids",
    type: "PHYSICAL",
    priceInr: 500,
    gstRatePercent: 18,
    hsnCode: "123456",
    images: ["/images/stone-pyramid.jpg"],
    sortOrder: 10,
  },
  {
    id: "yantra-inactive",
    slug: "inactive-yantra",
    name: "Inactive Yantra",
    shortDescription: "A yantra that is not available for sale.",
    description: "An inactive product for repository testing.",
    category: "yantras",
    type: "PHYSICAL",
    priceInr: 750,
    gstRatePercent: 18,
    hsnCode: "123456",
    images: ["/images/inactive-yantra.jpg"],
    active: false,
    sortOrder: 5,
  },
]);

describe("config product repository", () => {
  const repository = createConfigProductRepository(fixtures);

  it("hides inactive products and sorts by sort order then name", async () => {
    const listed = await repository.list();
    expect(listed.map((product) => product.slug)).toEqual([
      "brass-yantra",
      "stone-pyramid",
      "copper-pyramid",
    ]);
    expect(listed.some((product) => product.slug === "inactive-yantra")).toBe(false);
  });

  it("filters by category, featured status, and limit", async () => {
    expect(
      (await repository.list({ category: "pyramids" })).map((product) => product.slug),
    ).toEqual(["stone-pyramid", "copper-pyramid"]);
    expect((await repository.list({ featuredOnly: true })).map((product) => product.slug)).toEqual([
      "copper-pyramid",
    ]);
    expect((await repository.list({ limit: 1 })).map((product) => product.slug)).toEqual([
      "brass-yantra",
    ]);
  });

  it("converts prices to paise and selects the first image", async () => {
    const product = await repository.getBySlug("copper-pyramid");
    expect(product).toMatchObject({
      pricePaise: 89950,
      mrpPaise: 119900,
      image: "/images/copper-pyramid.jpg",
      weightGrams: null,
    });
  });

  it("returns null for inactive or unknown slugs", async () => {
    await expect(repository.getBySlug("inactive-yantra")).resolves.toBeNull();
    await expect(repository.getBySlug("missing")).resolves.toBeNull();
  });

  it("preserves requested ID order and skips missing or inactive IDs", async () => {
    const products = await repository.getByIds([
      "pyramid-later",
      "missing",
      "yantra-inactive",
      "yantra-first",
    ]);
    expect(products.map((product) => product.id)).toEqual(["pyramid-later", "yantra-first"]);
  });

  it("counts active categories and sorts them by label", async () => {
    await expect(repository.listCategories()).resolves.toEqual([
      { slug: "pyramids", label: "Pyramids", count: 2 },
      { slug: "yantras", label: "Yantras", count: 1 },
    ]);
  });

  it("returns same-category products before other categories", async () => {
    const product = await repository.getBySlug("copper-pyramid");
    if (!product) {
      throw new Error("Expected fixture product to exist.");
    }
    const related = await repository.listRelated(product);
    expect(related.map((item) => item.slug)).toEqual(["stone-pyramid", "brass-yantra"]);
  });
});
