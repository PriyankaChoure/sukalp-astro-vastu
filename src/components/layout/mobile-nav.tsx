"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { NavLink } from "./nav-link";
import { ButtonLink } from "@/components/ui/button";

export function MobileNav({
  items,
  cta,
}: {
  items: readonly { label: string; href: string }[];
  cta: { label: string; href: string };
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>
      {open ? (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-header z-40 overflow-y-auto border-t border-border bg-background p-4"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {items.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                className="py-3 text-base"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <ButtonLink href={cta.href} fullWidth className="mt-4" onClick={() => setOpen(false)}>
              {cta.label}
            </ButtonLink>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
