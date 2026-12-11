# Changelog

Notable changes to the frontend. Full context and rationale for each entry lives in the backend's `ROADMAP.md` (shared source of truth across both repos); this file is a scannable index.

## Unreleased (2026-12-11) — WhatsApp chats from numbers not in the CRM

Pending PR #9 (`fix/whatsapp-unlinked-chats`, `ed596fc`), open. Needs backend PR #10 merged first.

- **New**: "Not in the CRM" list under the WhatsApp inbox, for chats from numbers that aren't enquiries yet.
- **New**: opening one shows the messages, WhatsApp's reason when a message couldn't be shown, a call button, and a reply box (within 24 hours of their last message).
- **Fixed**: notifications for these chats open the chat directly.
- Tests: 5 new. 89/89.

## 2026-12-09 — phone notifications for new WhatsApp messages

Merged and live 2026-12-09 (PR #8, `feat/push-notifications`, `main` `caa7d99`).

- **New**: "Get notified of new messages" in the WhatsApp inbox header. After allowing notifications, staff get a phone or browser alert for every new message or reply; tapping it opens that chat. "Send a test" and "Turn off" buttons.
- **New**: the CRM desk can be added to the Home screen. iPhone needs this for notifications (iOS 16.4 or later); the button explains it, and explains what to do if notifications are blocked.
- Tests: 5 new. 84/84.

## 2026-12-09 — website WhatsApp goes to the desk

Merged and live 2026-12-09 (PR #7, `fix/website-whatsapp-to-desk`, `main` `94bb5bc`).

- **Changed**: every WhatsApp button on the site now opens the CRM desk number (WhatsApp Cloud API) instead of a personal number, so website chats reach the desk. Call buttons are unchanged.
- **New**: a "Continue on WhatsApp" button on the thank-you screen of all 10 public forms. It opens WhatsApp to the desk with a pre-typed message; once the lead sends it, staff can reply freely for 24 hours.
- **Changed**: the chat view says "Waiting for <first name> to message you on WhatsApp…" when the lead has never written, and "window is closed" only when their last message is over 24 hours old.
- **Fix**: the template form only offers templates that fit the lead's source. Website leads no longer get the "via Justdial" templates.
- Tests: 7 new (`continue-on-whatsapp.test.tsx` 3, `whatsapp-chat.test.tsx` 4). Full suite passes.

## 2026-12-08 — AI Desk and response analytics (M4)

Merged 2026-12-08 (PR #6, `303ce0c`).

- **New**: `/admin/ai` ("AI Desk" in the sidebar): AI on/off switch, monthly ₹ limit with a spend bar, FAQ answers (add and delete), free demo slots in India time with who booked.
- **New**: in the WhatsApp chat, an amber banner when the AI handed the chat to a person, with the reason and a "Hand back to AI" button (admins and the owning counsellor).
- **New**: "Response & WhatsApp" section on `/admin/analytics`: median first-reply time by source (red over 1 minute), reply rates, demos, admissions, AI cost against the limit, messages by Meta category, 7/30/90-day picker.
- Tests: 4 new. 72/72.

## 2026-12-03 — Fees and claims off the public site

- **Wording (owner, same day)**: "100% job assistance". Founding year removed from the About page.

- Owner's rule: no fees, EMI, salaries, placement promises, percentages, internship offers or false urgency on public pages. The counsellor confirms fees; every page points to a free demo (Saturday and Sunday all day, weekdays by appointment).
- Price sections on the Data Analytics ads page and the MERN page became "How to join" and "What's included". `Offer` structured data removed. Stale "Next batch" and "12 seats" text removed.
- "Placement assistance" is now "job assistance": LinkedIn and GitHub profile help, and mock interviews on selected courses.
- Location pages updated: every course online and classroom, Excel 2 months, Spring Boot and Flask/Django only in the full-stack versions.
- New curriculum PDFs for Data Analytics and MERN, without fees or claims.
- Salary packages removed from testimonials, in the page and in its source.
- `no-fees-no-claims.test.ts` fails if any of this comes back. 68/68.

## 2026-12-03 — WhatsApp chat attachments

- The paperclip opens a menu: Photo, Camera, PDF / Document, Video, Link. Link checks the address and adds it to the message.
- **New**: paperclip in the WhatsApp reply box: photo (or camera on a phone), PDF, Office file, text or MP4, with an optional caption. Photos that are large or not JPG/PNG are redrawn as a smaller JPG first (`lib/whatsappAttachment.ts`).
- Photos, voice notes and files show in the chat, and http(s) links are clickable.
- Drag and drop a file anywhere on an open chat. Limits are now WhatsApp's own (video 16 MB, documents 100 MB), with an upload percentage.
- Tests: 67/67.

## 2026-12-02 — WhatsApp admissions desk, M2

- **New**: `whatsapp` enquiry source (label "WhatsApp") in `types/crm.ts`. The backend now auto-creates enquiries for people who message the WhatsApp number first; without the label their cards and detail modal would show a blank source.
- The "add enquiry" form still offers only the four manual sources (`MANUAL_ENQUIRY_SOURCES`): WhatsApp is only ever set automatically. Editing an existing WhatsApp enquiry keeps its source selected instead of silently switching it on save. The pipeline's source filter lists all five.
- **New: WhatsApp chat view** at `/admin/crm/whatsapp` and `/counsellor/whatsapp` (`components/crm/WhatsAppChatView.tsx`), built mobile-first:
  - a list of chats with unread badges, search and an Unread filter
  - one thread at a time on a phone (`?id=`, so the back button returns to the list)
  - newest messages first, with the reply box above them
  - free-text replies inside the 24-hour window; a pre-filled template form with a live preview outside it; no composer for DND chats
  - Meta's sent/delivered/read ticks, and failed sends with their error
  - template messages shown with their full text
  - a "Take over from AI" switch
- Unread badge in the sidebar and top bar (`useWhatsAppUnread`; the sidebar is hidden on phones). The enquiry detail modal has a chat button, and pipeline cards show an unread chip.
- The page is wrapped in `<Suspense>` because it reads `useSearchParams` (required for a Next 16 production build).
- Polling: thread 10s, list 20s, badge 30s; paused in background tabs. The backend gives these GETs their own per-session rate limit (the general 100 per 15 minutes per IP locked the whole app within minutes in a browser check).
- Tests: `whatsapp-chat.test.tsx` (7). 60/60. `next build --webpack` passes with a local backend running, including both new pages.

## 2026-10-08

- **New**: admin UI to pause/resume a student's account, from both `/admin/students` (list + grid) and the student detail page. New `components/admin/PauseAccountModal.tsx` — admin enters a reason, a live-updating email preview (subject + body) is generated from it and is fully editable before sending, confirmed with the admin's password (same `/auth/verify-password` gate `ConfirmDeleteModal` uses). Paused students get a red "Paused" badge plus a banner with the reason on the detail page.
- Paused students can still log in. New `components/shared/AccountPausedModal.tsx`, shown from `dashboard/layout.tsx` on every dashboard load while `user.isPaused` is true — reason plus call/email buttons (`siteConfig.contact`), re-armed on each fetch of `/auth/me` so it reappears after a refresh, not just right after login.
- `ResumeAccountModal` takes the **amount received** for a fee pause (alongside method + transaction ID) and shows the student's pending balance, rejecting an amount above it. The payment is recorded for real, so it lands in the student's payments tab, receipt and Paid/Pending figures. A "payment already recorded / waiving it" toggle lifts the pause without recording a second row.
- Backend: `PATCH /api/students/:id/pause` / `/resume`; `isPaused`/`pauseReason` now flow through `useAuth`'s `User` type from `/auth/login` and `/auth/me`.

## 2026-09-15

- **Bug fix**: `InquiryPopup`, `StickyCallbackCTA`, and `CourseDetailContent`'s enroll form all showed "Thank You" and reset silently on any failed `/api/leads` submission (no `res.ok` check, empty `catch`) — a 429/500/validation error was indistinguishable from success. Now checks `res.ok`, shows the backend's message for a 4xx, a phone-number fallback for a 5xx/network failure, matching the pattern already used by the `lp/*/submitLead.ts` helpers.
- See `ROADMAP.md` "Enquiry Pipeline never received website leads" for full detail — this was a collateral bug found while investigating why website enquiries weren't reaching the admin CRM pipeline.

## 2026-08-31

- **New**: full bespoke redesign of `/mern-course-gurugram` (premium dark developer-bootcamp landing page). Own component folder under `src/app/(public)/mern-course-gurugram/` (16 new files); no longer renders the shared `location-pages/CourseLocationPage.tsx` template — the other 11 `*-course-gurugram` pages are untouched. Stays in `(public)` (keeps navbar/footer/canonical/sitemap/reciprocal link).
- Interactive, MERN-specific sections: clickable React/Express/Node/MongoDB architecture diagram, expandable 16-module curriculum, project cards as tabbed spec sheets (Features / Mongoose schema / REST routes), an "API request → DB → UI" flow where each hop reveals its code, count-up trust stats, code-snippet copy buttons, scroll-reveal + stagger animations (all `prefers-reduced-motion` aware).
- Conversion mechanics reused from the DA `/lp` page, not duplicated: one `POST /api/leads` (`source: "course_page"`), the same Google Ads "Contact" conversion action, GA4 via the root layout. Lead-gated `CurriculumDownload` modal in the hero / curriculum / bottom CTA; hero form auto-downloads the PDF on success. `public/downloads/mern-stack-curriculum.pdf` is the owner's real brochure.
- All copy sourced from `courseData["mern-stack-development"]` / `config/site.ts` / the owner's PDF — ₹30,000 → ₹19,999 (owner-confirmed), "placement assistance" never "guaranteed", stats asterisked, nothing invented. Testimonials section renders only if real MERN reviews exist in the DB (none today → hidden).
- Copy rewritten by hand for plain human cadence (em-dashes ~40→~5, rule-of-three lists broken up, filler cut); verified no invisible Unicode / homoglyphs. Not claimed detector-proof.
- **SEO**: `<title>` trimmed 82→~50 chars, meta description ~145, primary keyword now leads the hero body, FAQ questions in `<h3>`, `twitter:card` → `summary_large_image`. `StackDiagram` and `ProjectShowcase` panels all render in the DOM (`hidden` toggle, no `AnimatePresence`) so the code samples / schemas / routes are in the server-rendered HTML.
- **Bug fixes** (this page): `CountUp` counter froze because `value.match()` was an unstable `useEffect` dep restarting the rAF every frame; React duplicate-key crash in the project API tab (`PUT` + `DELETE` both on `/api/students/:id`, keyed by `path`); the sticky enrol bar was translucent so trust numbers ghosted through it half-clipped (that bar was later removed at the user's request); `StickyCallbackCTA` now hides on this route only via a `usePathname` guard.
- **Edits**: `src/data/locationPages.ts` (MERN entry meta/H1 copy only), `src/app/globals.css` (namespaced `.mern-lp` token/keyframe block, additive), `src/components/layout/StickyCallbackCTA.tsx` (`HIDDEN_ON` pathname guard).
- Verified: `tsc` + `eslint` + `next build` compile clean; walked in headless Chrome, no console errors. Not verified: live `/api/leads` POST and GA/Ads firing (needs a Vercel preview; no local backend). See `ROADMAP.md` "MERN Stack course page — full premium redesign".

## 2026-08-19

- **New**: Data Analytics paid-ads landing page at `/lp/data-analytics-course` (outside the `(public)` route group — no site nav/footer, `noindex`), live at `webigeeks.in` via host-based routing in `proxy.ts`. Two lead-capture forms (hero qualifying form + curriculum-download modal), both posting to the real `/api/leads`. Curriculum content and the downloadable PDF match the business owner's actual official curriculum deck.
- **Bug fix**: white-on-white text in the ads page's form inputs (`<input>` never set an explicit text color, inherited white from the page's dark theme).
- **Data fix**: replaced fabricated testimonials/salary-range/placement-guarantee claims from an AI-generated content brief with real data (real alumni testimonials, real ₹3.5-10 LPA salary range, no more unsubstantiated "guaranteed" placement claims). Ads-page testimonials now fetch live from the `Testimonial` collection instead of a hardcoded array.
- See `ROADMAP.md` "Data Analytics ads landing page + webigeeks.in launch" for full detail, plus an important note on `~/Desktop/webigeeks` and `~/dev/webigeeks` checkout health.

## 2026-07-29

- **Layout fix**: the admin/dashboard/counsellor sidebars and their sticky top headers scrolled away with the page instead of staying pinned. Cause was `body { overflow-x: hidden }` in `globals.css`, which makes the body a scroll container so every `position: sticky` descendant resolves against the body's (never-scrolling) scrollport rather than the viewport. Changed to `overflow-x: clip`, which clips identically without creating a scroll container. `html`'s own `overflow-x: hidden` is unchanged — it propagates to the viewport and was never the problem. Verified in real headless Chrome against the running app, including a control run that re-injected the old rule and reproduced the bug.

## 2026-07-25

- Wired the public `/testimonials`, `/gallery`, `/blog`, and `/blog/[slug]` pages to real backend data (previously hardcoded placeholder arrays) via `lib/{testimonials,gallery,blog}.ts`, following the existing `lib/courses.ts` server-fetch + ISR pattern. Added empty states.
- Built out the admin `/admin/testimonials`, `/admin/gallery`, `/admin/blogs` CRUD UIs (previously non-functional static stubs) — list, create, edit, delete, following the existing `admin/courses` conventions.
- Added `images.remotePatterns` for `res.cloudinary.com` in `next.config.ts` to enable `next/image` for uploaded content.
- Added a Vitest + React Testing Library suite covering the new CMS pages' loading/empty/error/populated states.
- **Known pre-existing issue, not addressed here**: `npm run lint` has ~55 pre-existing errors app-wide (confirmed present before this session's changes) — mostly `no-explicit-any` in `catch` blocks and a stricter `react-hooks` ruleset flagging the app's established `useEffect`-based data-fetching pattern used throughout `useAuth.ts` and every dashboard/admin page. Flagged as a Phase 10/11 cleanup item rather than risked as an unscoped refactor of auth-critical code.
