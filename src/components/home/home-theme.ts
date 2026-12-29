/** Shared warm homepage palette — charcoal text, burnt orange CTAs, olive accents */

export const HOME_COLORS = {
  pageBase: "#f1f7f3",
  pageAlt: "#e2f1e9",
  pageSection: "#FFF0E4",
  heroTop: "#e2f1e9",
  heroMid: "#f1f7f3",
  heroBottom: "#e2f1e9",
  primary: "#B83A12",
  primaryHover: "#9A2F0E",
  primaryAccent: "#07483c",
  secondary: "#07483c",
  secondaryHover: "#07483c",
  textPrimary: "#092e28",
  textSecondary: "#092e28",
  textMuted: "#435e54",
  borderLight: "#9abab0",
  borderMid: "#627d71",
  success: "#2F7D32",
} as const;

export const HOME_PAGE_SHELL = "min-h-screen bg-[#f1f7f3] text-[#092e28]";

export const HOME_SECTION = "border-t border-[#9abab0] py-16";

export const HOME_SECTION_ALT = "border-t border-[#9abab0] bg-[#e2f1e9] py-16";

export const HOME_SECTION_PANEL = "border-t border-[#9abab0] bg-[#FFF0E4] py-16";

export const HOME_PANEL =
  "rounded-lg border border-[#9abab0] bg-white shadow-lg shadow-[#07483c]/[0.05]";

export const HOME_GLASS_PANEL =
  "rounded-lg border border-[#9abab0]/80 bg-white/95 shadow-xl shadow-[#07483c]/8 backdrop-blur-xl";

export const HOME_FOCUS =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-4";

export const HOME_INPUT = `h-14 min-h-[44px] w-full rounded-lg border border-[#627d71] bg-white px-4 text-base text-[#092e28] placeholder:text-[#435e54]/80 transition-all duration-200 focus:border-[var(--color-primary)] focus:outline-none focus:ring-4 focus:ring-[var(--color-primary)]/15 ${HOME_FOCUS}`;

export const HOME_BTN_PRIMARY = `inline-flex min-h-[44px] h-14 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-6 text-base font-semibold text-white shadow-[0_8px_24px_-8px_rgba(184,58,18,0.4)] transition-all duration-200 hover:bg-[var(--color-primary-hover)] ${HOME_FOCUS}`;

export const HOME_BTN_SECONDARY = `inline-flex min-h-[44px] h-14 items-center justify-center gap-2 rounded-lg bg-[#07483c] px-6 text-base font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#07483c] hover:shadow-lg hover:shadow-[#07483c]/20 ${HOME_FOCUS}`;

export const HOME_BTN_GHOST = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#627d71] bg-white px-5 text-base font-semibold text-[#092e28] transition-all duration-200 hover:border-[var(--color-primary)]/40 hover:bg-[#e2f1e9] hover:text-[#092e28] ${HOME_FOCUS}`;

export function homeChipClass(active: boolean) {
  const base = `inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-all duration-200 ${HOME_FOCUS}`;
  return active
    ? `${base} border-[var(--color-primary)] bg-[#cff6e1] text-[#092e28] shadow-sm shadow-[var(--color-primary)]/10`
    : `${base} border-[#9abab0] bg-white text-[#092e28] hover:border-[#627d71] hover:bg-[#e2f1e9] hover:text-[#092e28]`;
}

export function homeTabClass(active: boolean) {
  const base = `inline-flex min-h-[44px] shrink-0 items-center justify-center border-b-2 px-2 pb-3 pt-1 text-sm font-semibold transition-all duration-200 sm:px-3 ${HOME_FOCUS}`;
  return active
    ? `${base} border-[var(--color-primary)] text-[var(--color-primary)]`
    : `${base} border-transparent text-[#435e54] hover:text-[#092e28]`;
}
