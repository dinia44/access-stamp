import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import { ChatProvider } from "@/components/chat/provider";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteChrome } from "@/components/site-chrome";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { buildOrganizationJsonLd } from "@/lib/seo/organization-jsonld";
import { getSiteUrl, shouldNoIndexDeployment } from "@/lib/seo/site-url";
import { defaultOgImageUrl } from "@/lib/seo/default-images";
import { SITE_LOGO_ICON } from "@/lib/site";

const previewNoIndex = shouldNoIndexDeployment();

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  icons: {
    icon: [{ url: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
    apple: [{ url: SITE_LOGO_ICON, sizes: "512x512", type: "image/png" }],
  },
  title: {
    default: "Access Stamp",
    template: "%s · Access Stamp",
  },
  description:
    "A UK-focused accessibility platform for practical advice, source-backed help cards, and venue access details.",
  robots: previewNoIndex ? { index: false, follow: false } : undefined,
  openGraph: {
    title: "Access Stamp",
    description:
      "Explore sample venue access reports, write a question and use UK disability guides. Our first local pilot is in Uckfield.",
    type: "website",
    url: getSiteUrl(),
    images: [{ url: defaultOgImageUrl(), alt: "Access Stamp" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Access Stamp",
    description:
      "Explore sample venue access reports, write a question and use UK disability guides. Our first local pilot is in Uckfield.",
    images: [defaultOgImageUrl()],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB" className="h-full">
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {/* Restore the five display choices before any visible content mounts, even if the panel stays closed. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
          const p=JSON.parse(localStorage.getItem("access-stamp-a11y")||"{}");
          const d=document.body.dataset;
          if(p.textScale==="large") d.textScale="large";
          if(p.lineSpacing==="wide") d.lineSpacing="wide";
          for(const key of ["highContrast","reduceMotion","dyslexiaFont"]) if(p[key]===true)d[key]="on";
        } catch {}`,
          }}
        />
        <JsonLdScript data={buildOrganizationJsonLd()} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-[var(--radius-ui)] focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-heading"
        >
          Skip to main content
        </a>
        <ChatProvider>
          <SiteChrome>
            <main id="main-content" className="flex-1">
              {children}
            </main>
          </SiteChrome>
          <SiteFooter />
        </ChatProvider>
      </body>
    </html>
  );
}
