/** Site-wide premium design tokens — warm ivory, accessible rust actions, olive accents */

export const SITE_COLORS = {
  ink: "#092e28",
  textMid: "#092e28",
  muted: "#435e54",
  /** Functional text/fills — WCAG AA on white / white text on fill */
  primary: "#B83A12",
  primaryHover: "#9A2F0E",
  /** Decorative accent only (underlines, large graphics) — not for small text */
  primaryAccent: "#07483c",
  secondary: "#07483c",
  secondaryHover: "#07483c",
  page: "#f1f7f3",
  pageAlt: "#e2f1e9",
  section: "#FFF0E4",
  border: "#9abab0",
  borderMid: "#627d71",
  white: "#FFFFFF",
} as const;

export const SITE_FOCUS =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-4";

export const SITE_BTN_PRIMARY = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-6 text-sm font-semibold text-white shadow-sm shadow-[var(--color-primary)]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-lg hover:shadow-[var(--color-primary)]/25 ${SITE_FOCUS}`;

export const SITE_BTN_SECONDARY = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#627d71] bg-white px-6 text-sm font-semibold text-[#092e28] transition-all duration-200 hover:border-[var(--color-primary)]/40 hover:bg-[#e2f1e9] hover:text-[#092e28] ${SITE_FOCUS}`;

export const SITE_CARD =
  "rounded-lg border border-[#9abab0] bg-white/95 shadow-lg shadow-[var(--color-primary)]/[0.05] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#627d71] hover:shadow-xl hover:shadow-[var(--color-primary)]/10";

export const SITE_PANEL =
  "rounded-lg border border-[#9abab0]/80 bg-white/95 shadow-xl shadow-[var(--color-primary)]/8 backdrop-blur-xl";

export const SITE_SECTION = "border-t border-[#9abab0]";

export const SITE_SECTION_ALT = `${SITE_SECTION} bg-[#e2f1e9]`;

export const SITE_SECTION_PANEL = `${SITE_SECTION} bg-[#FFF0E4]`;

export const SITE_PAGE_BG = "bg-[#f1f7f3] text-[#092e28]";

export const SITE_HERO_GRADIENT = "bg-gradient-to-b from-[#e2f1e9] via-[#f1f7f3] to-[#e2f1e9]";
