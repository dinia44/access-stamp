# Access Stamp · Door to Table

29 December 2026 · implementation record

The Uckfield pilot has **zero verified local listings**. The 17 example reports are for trying the interface. The storefront drawing and two editorial photographs are the selected design assets. They do not document a venue inspection.

## Audit register

| Area | Changes in this branch | Remaining work |
| --- | --- | --- |
| 01 · First visit | The homepage identifies the pilot, shows one worked example and links to the finder, chair comparison and free submission. | Replace the sample only when a real venue approves its evidence. |
| 02 · Filters | Seating, turning space, route, parking, drop-off, hearing and staff support use separate evidence. Missing information stays unknown. | Obtain direct evidence for real venues. |
| 03 · Location and sharing | Share links contain the public venue path. Return state uses this tab and a 15-minute restoration window. Proximity searches send matching public venue IDs. | Review hosting, postcode lookup and tile provider arrangements. Old inbound query URLs may already have reached server logs. |
| 04 · Guide references | Replaced failed NHS destinations, added reading links and checked for HTTPS links on each of 111 guide pages. | Link presence cannot prove a claim. Assign reviewers, check jurisdiction, claims and link currency before sign-off. |
| 05 · Urgent support | Withdrew the transfer walkthrough and added urgent routes with Relay UK, 999 BSL and nation-specific mental health links before normal guide choices. | Keep the withdrawal in place pending qualified clinical review. |
| 06 · Territory | Explicit scope for named schemes. Unconfirmed coverage is excluded from nation-filtered answers and search. Added a scope warning to the PA text pack. | Check the rest of the local procedures and downloadable resources with reviewers for each nation. |
| 07 · Guide search | EHC, EHCP and common benefit terms have normalised spellings. Empty results point to relevant alternatives for schooling and Scottish disability support. | Test additional language with families. |
| 08 · Ask | A venue request can return a usable question before retrieval. Low-relevance results are suppressed. | Review missed queries using consented examples. |
| 09 · Tool routes | One public planning tools index. Standalone Ask has its own entry copy. Existing fit links lead to reports. The experimental tribunal helper stays out of search and the public index. | Keep that helper experimental pending specialist review. |
| 10 · Doorways | Named route openings and separate front and toilet widths. Caption numbers remain notes outside comparisons. | Field-test multiple entrances, tight turns and inconsistent measurements. |
| 11 · Practical guides | Short answers for the 111 guide topics. Optional preparation, more targeted next steps and device-only checklist saving with explicit choice. | Complete bespoke worksheets, examples and specialist edits in the original audit. |
| 12 · Help cards | Put editable wording, source, scope, review date and caveat together. Copy and reset work locally. | Downloads use the approved original wording. Check physical print quality. |
| 13 · Accessibility controls | Header control replaces the overlapping floating trigger. Larger close button, Escape and focus restoration checks. | Confirm with physical switch and mobile assistive technology users. |
| 14 · Venue recruitment | Free pilot and paid routes are separate. Comparison stacks on small screens. A skipped email is reported as unavailable. | Test the real inbox and submission webhook with the owner before launch. |
| 15 · Search indexing | Custom canonical domain, trust routes, demo noindex, redirects removed from sitemap and no invented sitemap revision dates. | Check production configuration and indexing after deployment. |
| 16 · Testing | Contrast checks enabled, including venue submission. Reflow tests at 320, 390, 768 and 1440 pixels. | Manual record below. |
| 17 · Navigation | List and grid keep widths and unknown details. Related short guides link to named sections of the longer workflows. | Existing guide URLs are retained. Review differences and attached downloads before permanently redirecting duplicates. |
| 18 · Photography | Editorial photography is labelled and separate from listing evidence. Gallery opens at the entrance. Unavailable image fallback. | Collect an original approved portrait, a signed account of a visit and consented route photography. |
| 19 · Corrections | Dated correction form with a reference after mail provider acceptance, a manual email fallback, dispute warning, field withdrawal and expiry checks. | Team must investigate, mark fields disputed and publish the verified correction. No public ticket tracker or automatic edits. |
| 20 · Pilot inventory | Local recruitment, requests and coarse decision feedback are available. | Complete an outing with a disabled visitor. Test the route from arrival to table and toilet. The optional analytics hook does not install an external provider. |
| 21 · Contrast | New pine, mint and paper colours, defined field edges and two-colour focus treatment. | Inspect forced colours and zoom on devices. |
| 22 · Measurements | Decimal chair input, labelled results and explicit outer width in centimetres for chat. | Planning allowance is an estimate. Do not infer turning or whole-route access. |
| 23 · Privacy | Named providers, retention context, reduced form inputs and a local message option. Removed message previews from the email delivery fallback. | Confirm actual processors, lawful bases, special-category safeguards, international transfers, retention and deletion with the owner and privacy adviser. |
| 24 · Letters | Template uses the recipient and a short action subject. Empty evidence is omitted. | Test real user wording without personal data. |
| 25 · Performance | Bounded page results, daily venue index, local proximity calculation, on-demand map and limited photos per result. | This remains an in-memory pilot dataset. A large inventory needs a spatial index, image budgets and field performance measurements. |
| 26 · Content consistency | Shared CMS snapshot, publication filtering, short failure retry, server alarm and controlled page revalidation. | Exercise outages against the actual CMS and monitor the alarm. |
| 27 · Copy and icons | Shorter titles and more precise labels, counts and icons. | Check interpretation in usability testing. |
| 28 · Generated responses | Ask validates exact source extracts. Toolkit response shapes, links and sensitive claim patterns are checked before fallback. | The general toolkit checks do not establish every claim. Test adversarial examples and review high-stakes outputs before wider use. |
| 29 · Motion | Removed the old hero path and scroll-based form fades. Map transitions honour reduced motion. | Include reduced motion in device checks. |
| 30 · Expansion | Kept the release focused on the Uckfield pilot. | Review evidence of demand before national sales, predictive matching or further voice features. |

## Verification record

The automated suite runs against a production build. The review enquiry and correction browser tests intercept the requests locally. They test payloads, failure handling and receipts without delivering messages. No customer or venue was contacted. A separate local pass checked all 182 audited URLs with a 320-pixel viewport and found no horizontal page overflow.

| Manual check | Status for this revision |
| --- | --- |
| Desktop keyboard, reverse tab order, dialogs and visible focus at 200% and 400% | Pending human testing. Browser keyboard automation covers selected paths. |
| VoiceOver with Safari on macOS and iOS | Pending |
| NVDA with a desktop browser | Pending |
| TalkBack with Android Chrome, touch gestures and physical switch control | Pending |
| Printed cards, photo permissions and on-site measurements | Pending |

The published June manual review is historical. There is no new conformance claim.

## Reproduction

Use Node 24 and the locked dependencies. Run `npm ci`, `npm run validate:venues`, `npm run test:unit`, `npm run test:audit`, `npm run lint` and `npm run build`. With Chromium available to Playwright, start the production server on port 3000 and run `npm run test:smoke:fetch` and `npm run test:e2e`. The repository CI workflow installs the browser.
