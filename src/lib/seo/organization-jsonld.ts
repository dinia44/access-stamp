import { SITE_LOGO_ICON } from "@/lib/site";
import { absoluteUrl } from "@/lib/seo/site-url";

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Access Stamp",
    url: absoluteUrl("/"),
    logo: absoluteUrl(SITE_LOGO_ICON),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "hello@accessstamp.co.uk",
      areaServed: "GB",
      availableLanguage: "English",
    },
  };
}
