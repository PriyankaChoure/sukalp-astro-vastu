import { blogContent, homeContent, routes, shopContent } from "@/config";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList } from "@/components/marketing/faq-list";
import { ContentIconBadge } from "@/components/ui/content-icon";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Section, SectionHeading } from "@/components/ui/section";
import { ProductCard } from "@/components/shop/product-card";
import { productRepository } from "@/repositories/products";
import { blogRepository } from "@/repositories/blog";
import { PostCard } from "@/components/blog/post-card";

export default async function HomePage() {
  const featured = await productRepository.list({ featuredOnly: true, limit: 4 });
  const latestPosts = await blogRepository.listLatest(3);

  return (
    <>
      <Section tone="primary">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider opacity-80">
            {homeContent.hero.eyebrow}
          </p>
          <h1 className="text-4xl md:text-6xl">{homeContent.hero.title}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg opacity-80">
            {homeContent.hero.description}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href={homeContent.hero.primaryCta.href} variant="secondary" size="lg">
              {homeContent.hero.primaryCta.label}
            </ButtonLink>
            <ButtonLink
              href={homeContent.hero.secondaryCta.href}
              variant="outline"
              size="lg"
              className="border-white text-white hover:bg-white/10"
            >
              {homeContent.hero.secondaryCta.label}
            </ButtonLink>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeading
          title={homeContent.services.title}
          description={homeContent.services.description}
          align="center"
        />
        <div className="grid gap-6 md:grid-cols-3">
          {homeContent.services.items.map((item) => (
            <Card key={item.title}>
              <CardBody>
                <ContentIconBadge name={item.icon} />
                <h3 className="mt-5 text-xl">{item.title}</h3>
                <p className="mt-3 text-muted-foreground">{item.description}</p>
                <ButtonLink href={item.href} variant="outline" size="sm" className="mt-6">
                  {item.cta}
                </ButtonLink>
              </CardBody>
            </Card>
          ))}
        </div>
      </Section>

      {featured.length > 0 ? (
        <Section tone="muted">
          <SectionHeading
            title={shopContent.featured.title}
            description={shopContent.featured.description}
            align="center"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="mt-8 text-center">
            <ButtonLink href={routes.shop} variant="outline">
              View all products
            </ButtonLink>
          </div>
        </Section>
      ) : null}

      <Section>
        <SectionHeading
          title={homeContent.steps.title}
          description={homeContent.steps.description}
          align="center"
        />
        <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {homeContent.steps.items.map((item, index) => (
            <li key={item.title}>
              <Card className="h-full">
                <CardBody>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-lg">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                </CardBody>
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="muted">
        <SectionHeading title={homeContent.highlights.title} align="center" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {homeContent.highlights.items.map((item) => (
            <div key={item.title} className="text-center">
              <div className="flex justify-center">
                <ContentIconBadge name={item.icon} />
              </div>
              <h3 className="mt-4 text-lg">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading title={homeContent.faqs.title} align="center" />
        <FaqList items={homeContent.faqs.items} />
      </Section>

      {latestPosts.length ? (
        <Section tone="muted">
          <SectionHeading
            title={blogContent.latestTitle}
            description={blogContent.latestDescription}
            align="center"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post) => (
              <PostCard key={post.id} post={post} headingLevel="h3" />
            ))}
          </div>
          <div className="mt-8 text-center">
            <ButtonLink href={routes.blog} variant="outline">
              {blogContent.title}
            </ButtonLink>
          </div>
        </Section>
      ) : null}

      <CtaBand
        title={homeContent.closingCta.title}
        description={homeContent.closingCta.description}
        cta={homeContent.closingCta.cta}
      />
    </>
  );
}
