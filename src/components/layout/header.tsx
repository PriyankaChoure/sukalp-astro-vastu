import { navigation } from "@/config";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NavLink } from "./nav-link";
import { CartLink } from "@/components/cart/cart-link";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <Container className="flex h-header items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {navigation.header.map((item) => (
            <NavLink key={item.href} href={item.href}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <CartLink />
          <ButtonLink href={navigation.headerCta.href} size="sm" className="hidden sm:inline-flex">
            {navigation.headerCta.label}
          </ButtonLink>
          <MobileNav items={navigation.header} cta={navigation.headerCta} />
        </div>
      </Container>
    </header>
  );
}
