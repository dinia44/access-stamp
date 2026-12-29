import Link from "next/link";
import { Container } from "@/components/container";
import { SiteLogo } from "@/components/site-logo";
import { NewsletterBlock } from "@/components/layout/NewsletterBlock";

import { SITE_CONFIG } from "@/lib/site-config";
import {
  FOOTER_ACCESS_STAMP_LINKS,
  FOOTER_EXPLORE_LINKS,
  FOOTER_LEGAL_LINKS,
  FOOTER_RESOURCE_LINKS,
} from "@/lib/navigation";

export function Footer() {
  const main = [
    ...FOOTER_EXPLORE_LINKS,
    ...FOOTER_ACCESS_STAMP_LINKS,
    ...FOOTER_RESOURCE_LINKS,
  ];
  return (
    <footer className="footer-brand compact-footer text-white print:hidden">
      <Container className="py-8">
        <div className="footer-line">
          <Link
            href="/"
            className="field-logo"
            aria-label="Access Stamp — home"
          >
            <SiteLogo reversed />
          </Link>
          <a className="footer-link" href={`mailto:${SITE_CONFIG.email}`}>
            {SITE_CONFIG.email}
          </a>
        </div>
        <nav aria-label="Footer" className="footer-index">
          {main.map((l) => (
            <Link className="footer-link" key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <details>
          <summary>Get email updates about venues and guides</summary>
          <div className="text-heading">
            <NewsletterBlock />
          </div>
        </details>
        <div className="footer-line">
          <span>
            © {new Date().getFullYear()} Access Stamp Ltd ·{" "}
            {SITE_CONFIG.location}
          </span>
          <nav aria-label="Policies and feedback">
            {FOOTER_LEGAL_LINKS.map((l) => (
              <Link key={l.href} className="footer-link" href={l.href}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="text-sm">
          For practical planning. Check details with the venue before travelling
          and seek qualified advice for medical, legal or financial decisions.
        </p>
      </Container>
    </footer>
  );
}
