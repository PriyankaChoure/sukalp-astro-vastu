import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { business, navigation, site } from "@/config";
import { Container } from "@/components/ui/container";
import { Logo } from "./logo";

export function Footer() {
  const address = [
    business.address.line1,
    business.address.line2,
    business.address.city,
    business.address.state,
    business.address.postalCode,
    business.address.country,
  ]
    .filter(Boolean)
    .join(", ");
  const phoneLink = site.contact.phone.replace(/\s/g, "");
  const year = new Date().getFullYear();
  const socialNames = ["instagram", "facebook", "youtube"] as const;

  return (
    <footer className="bg-foreground text-white/80">
      <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo inverted />
          <p className="mt-4 max-w-xs text-sm">{site.tagline}</p>
          <div className="mt-4 flex gap-4">
            {socialNames.map((name) =>
              site.social[name] ? (
                <a
                  key={name}
                  href={site.social[name]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm capitalize hover:text-white"
                >
                  {name}
                </a>
              ) : null,
            )}
          </div>
        </div>
        {navigation.footer.map((group) => (
          <div key={group.title}>
            <h2 className="text-base text-white">{group.title}</h2>
            <ul className="mt-4 space-y-2">
              {group.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm hover:text-white">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="text-base text-white">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a href={`mailto:${site.contact.email}`} className="flex gap-2 hover:text-white">
                <Mail className="h-4 w-4" />
                {site.contact.email}
              </a>
            </li>
            <li>
              <a href={`tel:${phoneLink}`} className="flex gap-2 hover:text-white">
                <Phone className="h-4 w-4" />
                {site.contact.phone}
              </a>
            </li>
            <li className="flex gap-2">
              <Clock className="h-4 w-4 shrink-0" />
              {site.contact.hours}
            </li>
            <li className="flex gap-2">
              <MapPin className="h-4 w-4 shrink-0" />
              {address}
            </li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="py-5 text-xs">
          <p>{site.disclaimer}</p>
          <p className="mt-2">
            © {year} {business.tradeName}. All rights reserved.
            {business.gst.pricesIncludeGst ? " Prices are in INR and include GST." : ""}
          </p>
        </Container>
      </div>
    </footer>
  );
}
