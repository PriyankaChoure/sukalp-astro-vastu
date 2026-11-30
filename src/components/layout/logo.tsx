import Image from "next/image";
import Link from "next/link";
import { routes, site } from "@/config";
import { cn } from "@/lib/cn";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href={routes.home} aria-label={`${site.name} home`} className="inline-flex items-center">
      {site.logo.imageSrc ? (
        <Image
          src={site.logo.imageSrc}
          alt={site.logo.alt}
          width={160}
          height={40}
          priority
          className="h-10 w-auto"
        />
      ) : (
        <span
          className={cn("font-heading text-xl font-bold", inverted ? "text-white" : "text-primary")}
        >
          {site.logo.text}
        </span>
      )}
    </Link>
  );
}
