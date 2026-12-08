# Aletheia AI website: design and conversion audit

Date: 2026-12-06 · Branch `design/services-page` · Checked at desktop (1440px) and mobile (390px)

**The question:** does a founder, clinic owner or operations lead who lands here understand quickly what we do, believe we can do it, and find it easy to get in touch?

## Scorecard (before the fixes)

| Area | Score | Why |
|---|---|---|
| Visual design | 8/10 | The calm SaaS style is consistent and pages don't overflow on mobile. |
| Clarity (what, for whom) | 6/10 | The services are clear. The hero headline is generic and could belong to any agency. |
| Trust and proof | 4/10 | Real shipped work is shown, but there is no customer voice, no named client in the hero, and the "people who build it" band uses a stock photo. |
| Price and process transparency | 3/10 | Nothing says how work is priced or packaged, the first thing a buyer looks for. |
| Calls to action | 5/10 | There's one high-commitment CTA ("Start a project"), no softer step, and no CTA between the hero and the bottom of a 10-section page. |
| Handling objections | 4/10 | The FAQ answers "what tech do you use" but not cost, ownership, NDA or size. |
| Speed and technical | 9/10 | Static HTML of about 29 KB per page, no animation libraries, images in WebP, prerendered SEO. |

## Findings, in order of impact

1. **The hero doesn't earn the click.**
   - The headline "Software that does real work" doesn't say what changes for the visitor.
   - Nothing near the button reduces risk: reply time, written quote, who owns the code.
   - Fix: write an outcome headline, add a trust row of three promises under the CTAs, and relabel the CTA to "Talk to an engineer".
2. **No social proof from a customer.**
   - The RD Fitness quote is only in the case-study data and never reaches the homepage.
   - Fix: add a testimonial block with the result ("design to production in under 4 weeks") linked to the case study. It also goes on the MVP service page.
3. **No price or engagement model.**
   - Buyers leave to find out "what will this cost me".
   - Fix: add a "Ways to work together" section with three engagement shapes (first call, fixed-scope build, ongoing support), how each is priced, and a CTA.
4. **The founder band misleads.**
   - The headline says "you talk to the people who build it" over a stranger's photo.
   - Fix: a founder card with Ganesh's real photo, credentials and a direct CTA, merged with the "Why Aletheia" checks.
5. **The page is long, with no CTA in the middle.**
   - Fix: reorder to hero, proof, services, work, testimonial, process, ways to work, founder, FAQ, CTA.
   - Drop the separate stock-photo "Why" section and put its points in the founder card.
   - Each block that ends a decision gets its own CTA.
6. **The FAQ skips the buying questions.**
   - Fix: lead with cost, timeline, code ownership, NDA and support after launch.
7. **The mobile nav CTA is an arrow icon only.**
   - Fix: show a short text label ("Talk to us") on phones.
8. **Copy is inconsistent.**
   - The testimonial says "MVP in six weeks", but the case says "under 4 weeks".
   - Copy says "engineers" (plural) while the studio is run by its founder.
   - Fix: use "the person who builds it" wording on the homepage too.

## Needs Ganesh's confirmation before this goes live

These are promises or claims the new copy makes. Each is easy to edit in `scripts/build-site.mjs`.

- [ ] **RD Fitness quote:** is it real and approved by Rahul Deshmukh for public use? If not, delete the testimonial block.
- [ ] **"Reply within one business day"** (the contact page already says 24 hours).
- [ ] **"Fixed quote in writing before any work starts"** and **"the first call is free"**.
- [ ] **"Happy to sign an NDA before you share details."**
- [ ] Whether to show **starting prices** on "Ways to work together". Today it says "quoted after the first call". Real "from ₹…" numbers would convert better if you're willing to publish them.
- [ ] **"Ongoing partner: no lock-in, stop any month"** — monthly support offer as worded.
- [ ] Service-page stats such as **"10+ projects shipped"** and **"100% deployed to production"** (from content.json) — keep only if you can back them.
- [ ] SwarmScope still appears on the Products page and in blog posts.

## Not done here (later)

- A booking link (Cal.com or Calendly) for "Book a 20-minute call". It converts better than a form, but needs your calendar.
- Logos of clients, with permission.
- Analytics events on CTA clicks and form submits, to measure the change.

## What was changed (commit on design/services-page)

- Hero: outcome headline ("Your idea, built and live in weeks, not quarters"), a plainer lede, primary CTA "Talk to an engineer", and a three-point trust row.
- Nav CTA: "Talk to an engineer" on desktop and a text label "Talk to us" on phones (before, it was an icon only).
- Selected work ends with a "Have something like this in mind?" link.
- New RD Fitness testimonial block with two client results, on the homepage and the MVP page.
- New "Ways to work together" pricing and engagement block (first call / fixed-scope build / ongoing partner) on the homepage, the services overview and every service page.
- The stock-photo "people who build it" band and the separate "Why Aletheia" section are replaced by one founder card with Ganesh's real photo, the four quality promises, and "Talk to Ganesh" and LinkedIn buttons.
- The FAQ now leads with cost, timeline, code ownership and NDA.
- The closing CTA card has the trust row, the one-business-day reply and the free first call.
