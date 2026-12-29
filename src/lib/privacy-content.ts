import { SITE_CONFIG } from "@/lib/site-config";

export type ProcessingActivity = {
  id: string;
  title: string;
  dataCollected: string[];
  purpose: string;
  lawfulBasis: string;
  specialCategory?: string;
  recipients: string[];
  retention: string;
  internationalTransfer: string;
  deletion: string;
  legalReview?: boolean;
};

export const PRIVACY_LAST_UPDATED = "December 2026";

export const PRIVACY_PROCESSING: ProcessingActivity[] = [
  {
    id: "contact",
    title: "Contact, venue enquiries and corrections",
    dataCollected: ["Name", "Email address", "Enquiry type", "Message or venue correction details", "Correction reference when provided"],
    purpose: "Respond to your enquiry and keep a record of the request.",
    lawfulBasis: "Legitimate interests (responding to enquiries) and consent where you agree to be contacted.",
    recipients: ["Access Stamp team", "Email delivery provider (Resend) where configured"],
    retention: "Up to 24 months unless a longer period is needed to resolve the enquiry.",
    internationalTransfer: "Email processors may process data outside the UK — see processor terms.",
    deletion: `Email ${SITE_CONFIG.email} with the address you used and we will delete matching contact records where possible.`,
  },
  {
    id: "newsletter",
    title: "Newsletter subscriptions",
    dataCollected: ["Email address", "Subscription timestamp"],
    purpose: "Send occasional updates about guides, venues, and product changes.",
    lawfulBasis: "Consent.",
    recipients: ["Access Stamp team", "Email delivery provider where configured"],
    retention: "Until you unsubscribe or ask for deletion.",
    internationalTransfer: "May involve processors outside the UK — see processor terms.",
    deletion: "Use unsubscribe links in emails or contact us to delete your subscription.",
  },
  {
    id: "venue-submissions",
    title: "Venue submissions",
    dataCollected: ["Venue name and location", "Access features", "Optional contact email", "Notes and photos you upload"],
    purpose: "Review and potentially publish venue access information.",
    lawfulBasis: "Legitimate interests (building a public access information service) and consent where you provide contact details.",
    recipients: ["Access Stamp review team"],
    retention: "While the listing is active and up to 24 months after rejection or removal.",
    internationalTransfer: "Stored on UK/EU hosting where possible.",
    deletion: "Contact us to request removal of submission data or published listings.",
  },
  {
    id: "venue-photos",
    title: "Uploaded venue photographs",
    dataCollected: ["Image files you upload", "AI-generated feature suggestions derived from images"],
    purpose: "Help draft venue access feature lists for human review.",
    lawfulBasis: "Legitimate interests (processing submissions) and consent when you upload.",
    recipients: ["Access Stamp", "OpenAI API when scan feature is used"],
    retention: "Images used for scan are processed transiently; do not upload identifiable people or plates.",
    internationalTransfer: "OpenAI may process outside the UK — see OpenAI API terms.",
    deletion: "Do not upload personal images; contact us if you submitted images in error.",
  },
  {
    id: "local-planning",
    title: "Venue searches and drafts",
    dataCollected: ["Search terms, filters and the public IDs of nearby venues", "Temporary edits to help cards and messages", "Optional guide checklist progress"],
    purpose: "Find matching examples, return to a search and prepare wording.",
    lawfulBasis: "The search runs when you use the finder. You choose whether to allow device location or save checklist progress.",
    recipients: ["Access Stamp processes finder searches. A complete UK postcode entered for a location lookup is sent to OpenStreetMap Nominatim. Opening the map requests tiles for the visible area from CARTO or Mapbox. The quick message builder and help card edits run in your browser."],
    retention: "The finder can restore a search in this tab for 15 minutes after opening a result. Drafts are lost on reload. Saved checklists remain on this device until cleared.",
    internationalTransfer: "Search requests go to the hosting platform. Postcode lookups may be cached for 24 hours. Exact device coordinates are used in your browser to rank nearby venues.",
    deletion: "Close this tab to remove tab search state. Clear site data to remove local preferences. Only copy a draft if you want it on your clipboard.",
  },
  {
    id: "ai-tools",
    title: "Ask and AI tool inputs",
    dataCollected: ["Free text you enter into toolkit forms", "Tool selections and generated drafts"],
    purpose: "Generate practical drafts, checklists, and explanations.",
    lawfulBasis: "Legitimate interests (providing the tool) — avoid unnecessary personal data.",
    recipients: ["Access Stamp", "OpenAI API when AI generation is used"],
    retention: "The tool processes the request to return a result. Hosting and AI provider logs may have separate retention periods. Leave out sensitive, identifying or medical information.",
    internationalTransfer: "OpenAI API processing may occur outside the UK.",
    deletion: "Avoid entering unnecessary identifying information; contact us if you submitted sensitive data by mistake.",
  },
  {
    id: "chat",
    title: "AI assistant chat",
    dataCollected: ["Messages you send", "Page context metadata"],
    purpose: "Generate replies to your questions about access and guides.",
    lawfulBasis: "Legitimate interests (providing the assistant).",
    recipients: ["OpenAI API"],
    retention: "Not stored after the session ends unless logged for abuse prevention.",
    internationalTransfer: "OpenAI API processing may occur outside the UK.",
    deletion: "Avoid entering unnecessary personal data in chat.",
  },
  {
    id: "accessibility-prefs",
    title: "Local accessibility preferences",
    dataCollected: ["Text size, contrast, motion, and font preferences"],
    purpose: "Remember your display preferences in your browser.",
    lawfulBasis: "Legitimate interests (accessibility) / consent implied by use.",
    recipients: ["Stored locally in your browser only"],
    retention: "Until you clear browser storage.",
    internationalTransfer: "Does not leave your device.",
    deletion: "Clear site data in your browser settings.",
  },
  {
    id: "analytics",
    title: "Usage analytics and security logs",
    dataCollected: ["Aggregated request logs", "IP addresses in server logs where enabled"],
    purpose: "Security, abuse prevention, and performance monitoring.",
    lawfulBasis: "Legitimate interests (security and service operation).",
    recipients: ["Hosting provider (e.g. Vercel)"],
    retention: "Typically 30–90 days for logs unless needed for security investigation.",
    internationalTransfer: "Hosting providers may process globally — see host privacy notices.",
    deletion: "Contact us if you have concerns about logged data.",
    legalReview: true,
  },
];

export const SENSITIVE_DATA_NOTICE =
  "Don’t enter names, addresses, NHS or National Insurance numbers, medical records, or other identifying details. Your text is sent to OpenAI to generate this draft. Access Stamp tools support preparation and do not replace qualified legal, medical, benefits, employment, or safeguarding advice.";

/** Prefer this when the surface may or may not call OpenAI — pass the resolved provider label. */
export function aiInputDisclosure(providerLabel = "OpenAI"): string {
  return `Don’t enter names, addresses, NHS or National Insurance numbers, medical records, or other identifying details. Your text is sent to ${providerLabel} to generate this draft.`;
}

export const PHOTO_UPLOAD_NOTICE =
  "Do not upload photographs containing identifiable people, children, private documents, personal belongings, vehicle registration numbers, or other personal information. Remove location metadata where possible. AI suggestions are not measurements or verification and must be reviewed before publication.";
