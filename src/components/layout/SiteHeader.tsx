"use client";

import Link from "next/link";

import { useCallback, useEffect, useRef, useState } from "react";
import { SiteUtilityDock } from "@/components/site-utility-dock";
import { SiteLogo } from "@/components/site-logo";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { MainNavigation } from "@/components/layout/MainNavigation";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { PRIMARY_NAV_CTA } from "@/lib/navigation";

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
    requestAnimationFrame(() => menuButtonRef.current?.focus());
  }, []);

  useEffect(() => {
    function onEscape(e: KeyboardEvent) {
      if (e.key === "Escape" && mobileOpen) closeMobileMenu();
    }
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [mobileOpen, closeMobileMenu]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (!headerRef.current?.contains(event.target as Node)) closeMobileMenu();
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [mobileOpen, closeMobileMenu]);

  return (
    <header ref={headerRef} className="field-header relative z-50 print:hidden">
      <div className="field-wrap flex items-center justify-between gap-2">
        <Link
          href="/"
          className="field-logo"
          aria-label="Access Stamp — home"
          onClick={() => setMobileOpen(false)}
        >
          <SiteLogo priority />
        </Link>
        <MainNavigation onNavigate={closeMobileMenu} />

        <div className="hidden shrink-0 lg:block">
          <ButtonLink
            href={PRIMARY_NAV_CTA.href}
            className="font-semibold"
            onClick={closeMobileMenu}
          >
            {PRIMARY_NAV_CTA.label}
          </ButtonLink>
        </div>

        <SiteUtilityDock />
        <Button
          ref={menuButtonRef}
          type="button"
          variant="secondary"
          size="icon"
          className="lg:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="site-mobile-nav"
          onClick={() => (mobileOpen ? closeMobileMenu() : setMobileOpen(true))}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            {mobileOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </Button>
      </div>

      {mobileOpen ? <MobileNavigation onNavigate={closeMobileMenu} /> : null}
    </header>
  );
}
