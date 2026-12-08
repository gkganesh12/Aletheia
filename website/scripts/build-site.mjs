// Builds the Aletheia AI website into website/dist as plain HTML with clean URLs.
//
//   node scripts/build-site.mjs
//
// Source lives in website/site: css/, js/, assets/ and data/content.json. Every page,
// the homepage included, is generated here, so the nav, menus, footer,
// cookie notice and all search metadata stay identical across the site. No dependencies.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "site");
const OUT = path.join(ROOT, "dist");
const DATA = JSON.parse(fs.readFileSync(path.join(SRC, "data/content.json"), "utf8"));

const SITE = "https://aletheiaai.tech";
const NAME = "Aletheia AI";
const MAIL = "info@aletheiaai.tech";
const TODAY = new Date().toISOString().slice(0, 10);
const SOCIAL = {
  LinkedIn: "https://www.linkedin.com/company/aletheiaaitech",
  GitHub: "https://github.com/Aletheia-Ai-tech",
  X: "https://x.com/ai_aletheia",
};

// Search engine ownership tokens. Verifying by DNS needs nothing here; to verify with a tag instead,
// paste the token the console gives you and rebuild.
const VERIFY = { google: "", bing: "" };
// IndexNow: Bing, Yandex, Naver and Seznam fetch /<key>.txt to confirm URL submissions really come from this site.
export const INDEXNOW_KEY = "077c367aeb370bc6d382f00d1e3c0450";
export { SITE };

const e = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lis = (xs) => xs.map((x) => `<li>${e(x)}</li>`).join("");
const niceDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const version = (rel) => crypto.createHash("sha1").update(fs.readFileSync(path.join(SRC, rel))).digest("hex").slice(0, 8);
const asset = (rel) => `/${rel}?v=${version(rel)}`;

/* ───────────────────────── image dimensions (so pages never jump while loading) ───────────────────────── */
function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b.toString("ascii", 1, 4) === "PNG") return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString("ascii", 0, 4) === "RIFF") {
    const kind = b.toString("ascii", 12, 16);
    if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (kind === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      const marker = b[i + 1], len = b.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  return null;
}
/** Adds width/height to every local <img>, and lazy-loads the ones marked as below the fold. */
function sizeImages(html, { lazyAfter } = {}) {
  const cut = lazyAfter ? html.indexOf(lazyAfter) : 0;
  return html.replace(/<img\b[^>]*>/g, (tag, at) => {
    const src = /src="\/(assets\/[^"?]+)/.exec(tag)?.[1];
    if (!src) return tag;
    let out = tag;
    if (!/\swidth=/.test(tag)) {
      const size = imageSize(path.join(SRC, src));
      if (size) out = out.replace(/\s*\/?>$/, ` width="${size[0]}" height="${size[1]}" />`);
    }
    if (cut >= 0 && at > cut && !/\sloading=/.test(out)) out = out.replace(/\s*\/?>$/, ' loading="lazy" decoding="async" />');
    return out;
  });
}

/* ───────────────────────── shared chrome ───────────────────────── */
const nav = (tone = "dark") => `<a class="skip" href="#top">Skip to content</a>

  <header class="nav" data-tone="${tone}">
    <a class="nav__brand" href="/" aria-label="${NAME}, home">
      <img class="logo logo--dark" src="/assets/brand/logo.png" alt="${NAME}" width="826" height="160" />
      <img class="logo logo--light" src="/assets/brand/logo-light.png" alt="" aria-hidden="true" width="826" height="160" />
    </a>
    <nav class="nav__links" aria-label="Primary">
      <a href="/work">Work</a>
      <a href="/services">Services</a>
      <div class="nav__dd">
        <button type="button" aria-haspopup="true">Resources <i aria-hidden="true">▾</i></button>
        <div class="nav__menu"><a href="/blog">Blog</a><a href="/case-studies">Case studies</a><a href="/talks">Technical talks</a></div>
      </div>
      <div class="nav__dd">
        <button type="button" aria-haspopup="true">Company <i aria-hidden="true">▾</i></button>
        <div class="nav__menu"><a href="/about">About us</a><a href="/careers">Careers</a><a href="/contact">Contact</a></div>
      </div>
    </nav>
    <div class="nav__end">
      <a class="nav__cta" href="/contact"><span>Talk to an engineer</span><b>Talk to us</b><i aria-hidden="true">→</i></a>
      <button class="nav__burger" type="button" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
    </div>
  </header>

  <div class="menu" aria-hidden="true">
    <div><h4>Studio</h4><a href="/work">Work</a><a href="/services">Services</a><a href="/products">Products</a><a href="/industries">Industries</a></div>
    <div><h4>Resources</h4><a href="/blog">Blog</a><a href="/case-studies">Case studies</a><a href="/talks">Technical talks</a></div>
    <div><h4>Company</h4><a href="/about">About us</a><a href="/careers">Careers</a><a href="/contact">Contact</a></div>
    <div class="menu__foot"><a href="mailto:${MAIL}">${MAIL}</a><a href="/privacy">Privacy</a><a href="/cookies">Cookies</a></div>
  </div>`;

const SERVICE_LINKS = [["mvp-development", "MVPs & prototypes"], ["ai-products", "AI products"], ["full-stack", "Web & business software"], ["cybersecurity", "Security audits"], ["data-ml", "Data & ML"], ["blockchain", "Blockchain & Web3"]];

const footer = () => `<footer class="foot">
        <div class="foot__top">
          <div class="foot__brand"><img src="/assets/brand/logo-light.png" alt="${NAME}" width="826" height="160" loading="lazy" /><p>A design and engineering studio in Pune, India. AI products, software and security, built properly and handed over in full.</p></div>
          <div class="foot__cols">
            <div><h4>Services</h4>${SERVICE_LINKS.map(([s, n]) => `<a href="/services/${s}">${n}</a>`).join("")}</div>
            <div><h4>Studio</h4><a href="/work">Work</a><a href="/services">All services</a><a href="/products">Products</a><a href="/industries">Industries</a></div>
            <div><h4>Resources</h4><a href="/blog">Blog</a><a href="/case-studies">Case studies</a><a href="/talks">Technical talks</a></div>
            <div><h4>Company</h4><a href="/about">About us</a><a href="/careers">Careers</a><a href="/contact">Contact</a></div>
            <div><h4>Elsewhere</h4>${Object.entries(SOCIAL).map(([k, v]) => `<a href="${v}" target="_blank" rel="noopener">${k}</a>`).join("")}<a href="mailto:${MAIL}">Email us</a></div>
          </div>
        </div>
        <div class="foot__base"><span>© ${new Date().getFullYear()} ${NAME} · Pune, India</span><span><a href="/privacy">Privacy</a> · <a href="/cookies">Cookies</a></span></div>
      </footer>`;

const COOKIE = `<div class="cookie" role="dialog" aria-label="Cookies" hidden>
    <p>We use two analytics cookies to see which pages get read. Nothing else, no ads. <a href="/cookies">Details</a></p>
    <div class="cookie__row"><button type="button" data-cookie="decline">No thanks</button><button type="button" data-cookie="accept">Accept</button></div>
  </div>`;

const start = (h = "Have something to build? <em>Let’s talk it through.</em>") => `<section class="start" id="start">
      <div class="start__in">
        <p class="eyebrow">Get started</p>
        <h2 class="start__h">${h}</h2>
        <p class="start__p">Tell us what you’re building. You’ll hear back within one business day, and the first call is free, with the engineer who would build it.</p>
        <ul class="trust trust--light">${TRUST}</ul>
        <div class="start__row"><a class="btn btn--light" href="/contact"><span>Talk to an engineer</span><i aria-hidden="true">→</i></a><a class="start__mail" href="mailto:${MAIL}">${MAIL}</a></div>
      </div>
      ${footer()}
    </section>`;

/* ───────────────────────── search metadata ───────────────────────── */
const ORG = {
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: NAME,
  url: SITE,
  logo: { "@type": "ImageObject", url: `${SITE}/assets/brand/logo.png`, width: 826, height: 160 },
  image: `${SITE}/assets/brand/og.png`,
  email: MAIL,
  description: "Design and engineering studio building AI products, MVPs, websites, software, security and data systems.",
  contactPoint: { "@type": "ContactPoint", contactType: "sales", email: MAIL, url: `${SITE}/contact`, availableLanguage: "English" },
  areaServed: "Worldwide",
  knowsAbout: DATA.services.map((s) => s.name),
  foundingLocation: { "@type": "Place", name: "Pune, India" },
  address: { "@type": "PostalAddress", addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
  founder: {
    "@type": "Person", "@id": `${SITE}/about/#founder`, name: "Ganesh Khetawat", jobTitle: "Founder & CEO", url: `${SITE}/about`,
    sameAs: ["https://www.linkedin.com/in/ganeshkhetawat/", "https://github.com/gkganesh12"],
  },
  sameAs: Object.values(SOCIAL),
};
const ld = (obj) => ({ "@context": "https://schema.org", ...obj });
const crumbs = (trail) => ld({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...trail].map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + url })),
});
const faqLd = (items) => ld({
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
});

/** Search results cut descriptions at about 160 characters; trim on a word so ours end cleanly. */
const clip = (text, max = 158) => (text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,;:.]$/, "")}…`);

function head({ url, title, desc: rawDesc, type = "website", jsonLd = [], article, noindex }) {
  const desc = clip(rawDesc);
  // results cut titles near 60 characters, so the studio name is left off when a title has no room for it
  const full = url === "/" || `${title} | ${NAME}`.length > 60 ? title : `${title} | ${NAME}`;
  const canonical = SITE + (url === "/" ? "/" : url);
  const image = `${SITE}/assets/brand/og.png`;
  return `<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${e(full)}</title>
  <meta name="description" content="${e(desc)}" />
  <link rel="canonical" href="${canonical}" />
  <meta name="robots" content="${noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}" />
  <meta name="author" content="${NAME}" />${VERIFY.google ? `
  <meta name="google-site-verification" content="${e(VERIFY.google)}" />` : ""}${VERIFY.bing ? `
  <meta name="msvalidate.01" content="${e(VERIFY.bing)}" />` : ""}
  <meta name="theme-color" content="#081233" />
  <meta property="og:site_name" content="${NAME}" />
  <meta property="og:locale" content="en_IN" />
  <meta property="og:type" content="${type}" />
  <meta property="og:title" content="${e(full)}" />
  <meta property="og:description" content="${e(desc)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${NAME}: design and engineering studio" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@ai_aletheia" />
  <meta name="twitter:title" content="${e(full)}" />
  <meta name="twitter:description" content="${e(desc)}" />
  <meta name="twitter:image" content="${image}" />${article ? `
  <meta property="article:published_time" content="${article.date}" />
  <meta property="article:author" content="${e(article.author)}" />
  <meta property="article:section" content="${e(article.section)}" />` : ""}
  <link rel="icon" href="/assets/brand/favicon.png" type="image/png" />
  <link rel="apple-touch-icon" href="/assets/brand/favicon.png" />
  <link rel="alternate" type="application/rss+xml" title="${NAME} blog" href="/blog/feed.xml" />
  <link rel="preload" href="/assets/fonts/Inter-400.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/assets/fonts/Inter-600.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="${asset("css/site.css")}" />
  <link rel="stylesheet" href="${asset("css/pages.css")}" />
${jsonLd.map((j) => `  <script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>`;
}

const scripts = (names) => names.map((n) => `  <script src="${asset(n)}" defer></script>`).join("\n");

/* ───────────────────────── addresses ─────────────────────────
   The host serves a page only at its trailing-slash address (/about/). Without the slash it falls
   through to the host's catch-all and returns the homepage. So every link, canonical URL and
   sitemap entry uses the slash form. */
const slash = (url) => (url === "/" || url.endsWith("/") || /\.[a-z0-9]+$/i.test(url) ? url : `${url}/`);
function withSlashes(html) {
  return html
    // internal links: /about → /about/, /blog/x#y → /blog/x/#y; files and "/" and "/#work" are left alone
    .replace(/href="(\/[^"#?]*[^"#?/.][^"#?.]*)([#?][^"]*)?"/g, (m, p, rest = "") => (/\.[a-z0-9]+$/i.test(p) ? m : `href="${p}/${rest}"`))
    // absolute URLs in canonical, Open Graph and structured data
    .replace(/"(https:\/\/aletheiaai\.tech\/[^"#?]*[^"#?/])"/g, (m, u) => (/\.[a-z0-9]+$/i.test(u) ? m : `"${u}/"`));
}

/** If the host hands this document out for an address it does not belong to, move to the right one. */
const guard = (self) => `<script>(function(){var p=location.pathname,s=${JSON.stringify(self)};if(p===s||p===s+"index.html")return;if(p.slice(-1)!=="/"&&!/\\.[a-z0-9]+$/i.test(p))location.replace(p+"/"+location.search+location.hash);else location.replace("/404.html");})();</script>`;

/** On the not-found page: an address typed without its trailing slash gets one more try at the real page. */
const SLASH_GUARD = `<script>(function(){var p=location.pathname;if(p.slice(-1)!=="/"&&!/\\.[a-z0-9]+$/i.test(p))location.replace(p+"/"+location.search+location.hash);})();</script>`;

/* Each article points at the service it relates to, and each service at its articles and case studies,
   so readers (and crawlers) can get from writing to work and back. */
const SERVICE_FOR = {
  AI: ["ai-products", "AI product engineering"], Building: ["mvp-development", "MVP development"],
  Cybersecurity: ["cybersecurity", "cybersecurity and auditing"], Engineering: ["full-stack", "full-stack development"],
  Research: ["data-ml", "data engineering and ML"],
};

/* ───────────────────────── page assembly ───────────────────────── */
const pages = []; // { url, lastmod, priority, images } for the sitemap

/* Sitemap dates move only when a page's own content does, so search engines can trust them.
   data/lastmod.json remembers each page's content fingerprint and the day it last changed. Commit it with content changes. */
const STAMPS_FILE = path.join(SRC, "data/lastmod.json");
const stamps = fs.existsSync(STAMPS_FILE) ? JSON.parse(fs.readFileSync(STAMPS_FILE, "utf8")) : {};
function stamp(url, content, firstSeen = TODAY) {
  const hash = crypto.createHash("sha1").update(content.replace(/\?v=[0-9a-f]{8}/g, "")).digest("hex").slice(0, 12);
  const was = stamps[url];
  if (was?.hash === hash) return was.date;
  stamps[url] = { hash, date: was ? TODAY : firstSeen };
  return stamps[url].date;
}
/** The page's own pictures (not the logo), for the image entries in the sitemap. */
const imagesIn = (html) => [...new Set([...html.matchAll(/<img\b[^>]*\ssrc="\/(assets\/(?!brand\/)[^"?]+)/g)].map((m) => `${SITE}/${m[1]}`))];

function write(url, html) {
  const file = url.endsWith(".html") || url.endsWith(".xml") || url.endsWith(".txt")
    ? path.join(OUT, url)
    : path.join(OUT, url, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, file.endsWith(".html") ? withSlashes(html) : html);
}

function page({ url, title, desc, body: raw, tone = "dark", cls = "", type, jsonLd = [], article, trail, lastmod, fingerprint, priority = 0.7, noindex = false, cta }) {
  // labels were written as "[ Label ]" for the old design; the new one shows them plain
  const body = raw.replace(/(class="eyebrow"[^>]*>)\[ ([\s\S]*?) \]/g, "$1$2");
  const all = [ld(ORG), ...(trail ? [crumbs(trail)] : []), ...jsonLd];
  const html = `<!doctype html>
<html lang="en">
${url === "/" ? head({ url, title, desc, type, jsonLd: all, article, noindex }).replace("<head>", `<head>\n  ${guard("/")}`) : head({ url, title, desc, type, jsonLd: all, article, noindex })}
<body class="page ${cls}">

  ${nav(tone)}

  <main id="top">
${body}

    ${start(cta)}
  </main>

  ${COOKIE}

${scripts(["js/chrome.js", "js/app.js", ...(url === "/" ? ["assets/vendor/gsap.min.js", "assets/vendor/ScrollTrigger.min.js", "js/hscroll.js"] : [])])}
</body>
</html>
`;
  const out = sizeImages(html, { lazyAfter: "</section>" });
  write(url === "/404" ? "/404.html" : url, url === "/404" ? out.replace("<head>", `<head>\n  ${SLASH_GUARD}`) : out);
  // articles are fingerprinted by their own words, so a change to the shared template does not re-date all of them
  if (!noindex) pages.push({ url, lastmod: stamp(url, fingerprint || body, lastmod), priority, images: imagesIn(out) });
}

const hero = (eyebrow, h1, lede, cls = "", tone = "", { img, cta } = {}) => `    <section class="phero${img ? " phero--photo" : ""}">
      <div class="phero__txt">
        <p class="eyebrow">${eyebrow}</p>
        <h1>${h1}</h1>
        <p class="phero__lede">${lede}</p>${cta ? `
        <div class="phero__cta">${cta}</div>` : ""}
      </div>${img ? `
      <figure class="phero__media"><img src="/assets/people/${img}" alt="" /></figure>` : ""}
    </section>`;

const field = (label, name, kind = "text", { required = false, full = false, extra = "" } = {}) => {
  const control = kind === "textarea"
    ? `<textarea id="f-${name}" name="${name}" rows="5"${required ? " required" : ""} ${extra}></textarea>`
    : `<input id="f-${name}" name="${name}" type="${kind}"${required ? " required" : ""} ${extra} />`;
  return `<div class="field${full ? " field--full" : ""}"><label for="f-${name}">${label}${required ? "" : " <i>optional</i>"}</label>${control}</div>`;
};

const faqBlock = (items) => `<div class="roles">${items.map((f) => `
        <details class="role faq">
          <summary><h3>${e(f.question)}</h3><i aria-hidden="true">+</i></summary>
          <div class="role__body"><p class="role__lede">${e(f.answer)}</p></div>
        </details>`).join("")}
      </div>`;

/* ───────────────────────── home ───────────────────────── */
/* Line icons, drawn on a 24px grid, for service cards. */
const ICON = {
  "mvp-development": '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15l-3-3c1.5-4.5 5.5-8.5 13-9-.5 7.5-4.5 11.5-9 13z"/><circle cx="14.5" cy="9.5" r="1.6"/>',
  "ai-products": '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  "full-stack": '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  cybersecurity: '<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  "data-ml": '<path d="M4 20V11"/><path d="M10 20V5"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  blockchain: '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="13" width="7" height="7" rx="1.5"/><path d="M10 7.5h3.5a2 2 0 0 1 2 2V13"/>',
};
const ico = (slug) => `<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[slug]}</svg></span>`;

// The services, written for the visitor: their problem first, a real person in the scene, our shipped work as proof.
// Scene photos are Unsplash (free licence), credited on the page; the people in them are not Aletheia clients.
const SV = {
  "mvp-development": {
    c: "#1242fb", ct: "#e9eeff", short: "A working first version in weeks, on a codebase you can keep growing.",
    think: "I have an idea. I need a first version real people can use.",
    title: "Turn an idea into a product people can use.",
    fit: ["You’re a founder with an idea and no tech team yet", "You need something live to show users or investors", "You don’t want to rebuild it all in six months"],
    when: "First version in under 6 weeks",
    photo: ["whiteboard.webp", "A small team planning a product at a whiteboard"],
    shot: ["shot-curate.webp", "The Curate Crate", "Storefront, checkout and admin", "Live", "https://the-curate-crate.vercel.app"],
  },
  "ai-products": {
    c: "#7c3aed", ct: "#f1eafe", short: "Assistants, agents and retrieval systems that work on your own data, with guardrails.",
    think: "We want AI to do real work here, not just a chatbot demo.",
    title: "AI that does real work inside your business.",
    fit: ["Your team spends hours reading, sorting or answering the same things", "You tried a chatbot and it made things up", "You need it to run on your own data, safely"],
    when: "Prototype to production in under 4 weeks",
    photo: ["desk-focus.webp", "A person working through documents at her desk"],
    shot: ["shot-nanda.webp", "NANDA Resolver", "Verified directory for AI agents", "Live demo", "https://nanda-resolver.onrender.com/"],
  },
  "full-stack": {
    c: "#0d9488", ct: "#e3f6f4", short: "Customer apps, admin panels and internal tools that replace spreadsheets and chats.",
    think: "Our business runs on spreadsheets, WhatsApp and memory.",
    title: "Software that runs the business, not the other way round.",
    fit: ["Orders, stock or bookings live in spreadsheets and chats", "You need a customer app, an admin panel, or both", "You want code your next developer can understand"],
    when: "Web, mobile-ready, deployed and documented",
    photo: ["shopkeeper.webp", "A shopkeeper at work in his store in Delhi"],
    shot: ["shot-basera.webp", "Basera", "Student housing finder for Pune", "Concept"],
  },
  cybersecurity: {
    c: "#dc2626", ct: "#fdecec", short: "Penetration tests and security reviews for web, API and cloud, with fixes you can act on.",
    think: "We hold customer data. Could someone break in?",
    title: "Find the holes before somebody else does.",
    fit: ["You store customer, payment or health data", "A client or investor asked for a security audit", "You launched fast and never had it tested"],
    when: "Led by a Certified Ethical Hacker",
    photo: ["engineer.webp", "An engineer reviewing code on two screens"],
    shot: ["shot-cyber.webp", "CyberSentinel", "Security dashboard, on sample data", "Demo", "https://cyber-sentinel-sable.vercel.app"],
  },
  "data-ml": {
    c: "#d97706", ct: "#fef3e2", short: "Pipelines, dashboards and models that turn the data you already have into decisions.",
    think: "We have years of data and no answers from it.",
    title: "Turn the data you already have into decisions.",
    fit: ["Reports take a person a week to put together", "You want forecasts, not just last month’s numbers", "Your data is scattered across tools that don’t talk"],
    when: "Pipelines to models, running in production",
    photo: ["analytics.webp", "Someone reading charts on a laptop"],
    shot: ["pypi.webp", "Inscrape", "Open-source scraping SDK on PyPI", "On PyPI", "https://pypi.org/project/inscrape/"],
  },
  blockchain: {
    c: "#4f46e5", ct: "#eceafe", short: "Smart contracts and shared ledgers for records several parties must be able to trust.",
    think: "We need records nobody can quietly change.",
    title: "Records that stay true, for everyone who relies on them.",
    fit: ["Several parties share records and don’t fully trust each other", "Audits or regulators need a tamper-proof trail", "You need smart contracts that are tested, not hoped"],
    when: "Contracts, apps and the audit trail",
    photo: ["clinic-tablet.webp", "A clinician showing a scan on a tablet"],
    shot: ["shot-hemo.webp", "HemoLedger", "Blood-bank traceability on Hyperledger Fabric", "On GitHub", "https://github.com/gkganesh12/Hemolegder"],
  },
};
const SV_ORDER = ["mvp-development", "ai-products", "full-stack", "cybersecurity", "data-ml", "blockchain"];
const svCard = (s) => `<a class="card card--top" href="/services/${s.slug}" style="--c:${SV[s.slug].c};--ct:${SV[s.slug].ct}">${ico(s.slug)}<h3>${e(s.name)}</h3><p>${e(SV[s.slug].short)}</p><span class="more">Learn more <i aria-hidden="true">→</i></span></a>`;
const svCardImg = (s) => `<a class="card shot svc" href="/services/${s.slug}" style="--c:${SV[s.slug].c};--ct:${SV[s.slug].ct}"><img src="/assets/work/${SV[s.slug].shot[0]}" alt="" loading="lazy" /><div>${ico(s.slug)}<h3>${e(s.name)}</h3><p>${e(SV[s.slug].short)}</p><span class="more">See how we do it <i aria-hidden="true">→</i></span></div></a>`;
const tagFor = (label) => (/^live/i.test(label) ? "tag tag--green" : /concept|demo|build/i.test(label) ? "tag tag--warm" : "tag");

const TRUST = ["Reply within one business day", "Fixed quote in writing before work starts", "You own the code and every account"].map((t) => `<li>${t}</li>`).join("");

const QUOTE = (() => {
  const c = DATA.cases.find((x) => x.slug === "rd-fitness-platform");
  if (!c?.testimonial) return "";
  const t = c.testimonial;
  return `<section class="sec sec--soft">
      <div class="wrap quote">
        <figure class="quote__card">
          <blockquote>“${e(t.quote)}”</blockquote>
          <figcaption><b>${e(t.author)}</b><span>${e(t.role)}</span></figcaption>
        </figure>
        <div class="quote__facts">
          <p class="eyebrow">Client result</p>
          ${c.results.slice(0, 2).map((r) => `<div><b>${e(r.value)}</b><span>${e(r.label)}</span></div>`).join("")}
          <a class="more" href="/case-studies/${c.slug}">Read the RD Fitness case study <i aria-hidden="true">→</i></a>
        </div>
      </div>
    </section>`;
})();

const PLANS = [
  ["First call", "Free · 30 minutes", "Tell us the problem. We’ll say honestly whether we’re the right fit, what we’d build first and roughly how long it takes.", ["No preparation needed", "A straight answer, even if it’s “don’t build this yet”"], "Book the first call"],
  ["Fixed-scope build", "Quoted in writing", "MVPs, AI tools, websites and internal software. One agreed price for one agreed scope, with a working demo every week.", ["Typically 3 to 8 weeks", "Code, docs and logins handed over at launch"], "Get a quote", true],
  ["Ongoing partner", "Monthly", "Once you’re live: new features, security reviews and support, from the same engineer who built it.", ["No lock-in, stop any month", "Same person who knows your code"], "Ask about support"],
];
const plansBlock = (h = "Ways to work together.", em = "No surprises on price.") => `<section class="sec" id="engage">
      <div class="wrap">
        <div class="head head--c"><p class="eyebrow">Pricing and engagement</p><h2>${h} <em>${em}</em></h2><p>Every project is quoted after a first conversation, because a booking app and an AI assistant don’t cost the same. You’ll always know the number before any work starts.</p></div>
        <div class="plans">${PLANS.map(([t, m, d, pts, cta, pop]) => `<article class="card plan${pop ? " plan--pop" : ""}"><h3>${t}</h3><p class="plan__meta">${m}</p><p>${d}</p><ul class="checks">${pts.map((x) => `<li>${e(x)}</li>`).join("")}</ul><a class="btn${pop ? "" : " btn--ghost"}" href="/contact"><span>${cta}</span><i aria-hidden="true">→</i></a></article>`).join("")}</div>
      </div>
    </section>`;

const founderCard = (f) => `<section class="sec sec--soft">
      <div class="wrap founder">
        <figure class="founder__pic"><img src="/assets/about/ganesh.webp" alt="${e(f.name)}, ${e(f.role)} of ${NAME}" loading="lazy" /></figure>
        <div class="founder__txt">
          <p class="eyebrow">Who you’ll work with</p>
          <h2>You talk to the person <em>who builds it.</em></h2>
          <p>No account managers and no hand-offs. ${e(f.name)} is a full-stack engineer and Certified Ethical Hacker who has shipped products to PyPI, npm and production. He’s on every call, from the first sketch to launch day.</p>
          <ul class="checks">
            <li>Production-grade code that you own, in your own repository</li>
            <li>Security reviewed before launch, not after an incident</li>
            <li>AI grounded in your data, with guardrails and logs</li>
            <li>Documentation and handover, so any developer can carry it on</li>
          </ul>
          <div class="founder__cta"><a class="btn" href="/contact"><span>Talk to ${e(f.name.split(" ")[0])}</span><i aria-hidden="true">→</i></a><a class="btn btn--ghost" href="https://www.linkedin.com/in/ganeshkhetawat/" target="_blank" rel="noopener"><span>LinkedIn</span><i aria-hidden="true">↗</i></a></div>
        </div>
      </div>
    </section>`;

const STEPS = [
  ["A real conversation", "You explain the problem in your own words. We ask the awkward questions early, so nothing surprises you later."],
  ["A plan in writing", "What we’ll build, what we won’t, how long it takes and what it costs, agreed before any work starts."],
  ["Something to click, every week", "Short build cycles with working demos, so you can steer while change is still cheap."],
  ["Live, then yours", "Deployed for real users. Code, documentation and logins handed over, in your own accounts."],
];
const stepsBlock = () => `<ol class="how__steps how__steps--4">${STEPS.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol>`;

/* every project shown on /work: [slug, name, what it does, service, status, link, link label, shot, stack] */
const PROJECTS = [
  ["curate", "The Curate Crate", "Storefront, checkout and admin for a gifting brand, on desktop and phone.", "full-stack", "Live", "https://the-curate-crate.vercel.app", "Open the store", "shot-curate.webp", ""],
  ["altitude", "Altitude", "Club platform for ALTA School of Technology: events with free QR passes and door check-in, team sign-ups, leaderboards, learning tracks and an admin dashboard.", "full-stack", "Live", "https://altitude-gules.vercel.app", "Open the site", "shot-altitude.webp", "Next.js · Postgres · Clerk"],
  ["insider", "Insider", "A real-time AI copilot for sales calls: a Mac overlay that listens to the call and suggests answers while you talk.", "ai-products", "Early access", "https://github.com/gkganesh12/insider-releases/releases/latest", "Download for Mac", "shot-insider.webp", "Electron · Deepgram · Claude"],
  ["nanda", "NANDA Resolver", "Verified directory that resolves an AI agent’s handle to a cryptographically signed endpoint and capability list.", "ai-products", "Live demo", "https://nanda-resolver.onrender.com/", "Open the demo", "shot-nanda.webp", "Python · signed records"],
  ["citeguard", "CiteGuard", "Checks AI-written legal documents for invented case citations and quotes, with deterministic checks against authoritative sources and a tamper-evident audit trail.", "ai-products", "Open source", "https://github.com/gkganesh12/CiteGuard", "View the code", "shot-citeguard.webp", "Python · 5 evaluators"],
  ["signet", "Signet", "Free scanner for the EU Cyber Resilience Act: paste a GitHub link and see whether the law applies and which components to fix first.", "cybersecurity", "In build", "", "", "shot-signet.webp", "TypeScript"],
  ["cyber", "CyberSentinel", "Security operations dashboard for small businesses, shown on sample data.", "cybersecurity", "Demo", "https://cyber-sentinel-sable.vercel.app", "Open the demo", "shot-cyber.webp", "TypeScript · React"],
  ["xray", "X-Ray", "Shows why a multi-step AI or ranking system made each decision, not only what it did, so teams can debug it.", "data-ml", "Open source", "https://github.com/gkganesh12/X-Ray-Decision-Transparency-System", "View the code", "shot-xray.webp", "TypeScript"],
  ["synth", "Synthetic Data Generator", "Creates realistic but private synthetic tables with differential privacy, for teams that can’t share real health or finance records.", "data-ml", "Live demo", "https://synthetic-data-generator-gk.streamlit.app/", "Open the demo", "shot-synth.webp", "Python · CTGAN · Opacus"],
  ["oxide", "Oxide OS", "Agent-native microkernel written in Rust, with its own website.", "ai-products", "Live", "https://oxideos.systems", "Open the site", "shot-oxide.webp", "Rust"],
  ["hemo", "HemoLedger", "Blood-bank traceability on Hyperledger Fabric, with portals for donors, banks and hospitals.", "blockchain", "Open source", "https://github.com/gkganesh12/Hemolegder", "View the code", "shot-hemo.webp", "Hyperledger Fabric"],
  ["nirvana", "Nirvana", "A layer on top of existing monitoring tools that cuts alert noise and makes sure critical alerts aren’t missed.", "full-stack", "Open source", "https://github.com/gkganesh12/Nirvana", "View the code", "shot-nirvana.webp", "TypeScript"],
  ["inscrape", "Inscrape", "Python SDK for structured web data, published on PyPI.", "data-ml", "On PyPI", "https://pypi.org/project/inscrape/", "View on PyPI", "shot-inscrape.webp", "Python"],
  ["codecraft", "CodeCraft CLI", "AI coding assistant for the terminal that follows a project’s own rules, published on npm.", "ai-products", "On npm", "https://www.npmjs.com/package/@gkganesh12/codecraft-cli", "View on npm", "shot-codecraft.webp", "TypeScript · Claude"],
  ["gkstack", "GK-Stack", "An installable method for AI-assisted development with guardrails. Trialled on the Hono repo’s 4,579-test suite: 17 of 18 acceptance checks passed.", "ai-products", "Homebrew", "https://github.com/gkganesh12/gk-stack", "View the code", "shot-gkstack.webp", "Python · Homebrew"],
  ["vibe", "Vibe Context", "VS Code and Cursor extension that records why code was written, so people and AI assistants keep the context.", "ai-products", "Open source", "https://github.com/gkganesh12/Gk-s-Vibe-context", "View the code", "shot-vibe.webp", "TypeScript · VS Code API"],
  ["manimaala", "ManiMaala", "Jewellery e-commerce store with accounts, cart, wishlist, orders and an admin side.", "full-stack", "Open source", "https://github.com/gkganesh12/ManiMaala-E-Com-Store", "View the code", "shot-manimaala.webp", "Next.js · NextAuth"],
  ["health", "Health portal", "Health management app with sign-in, health resources and an enquiry system.", "full-stack", "Live", "https://healthcare-iota-red.vercel.app", "Open the site", "shot-health.webp", "React · Node · MySQL"],
  ["cook", "Cook", "Proof-of-work cards for builders and a monthly city leaderboard ranked on verifiable shipped work.", "full-stack", "In build", "", "", "shot-cook.webp", "Next.js · Postgres"],
  ["basera", "Basera", "Student-housing finder for Pune, designed for phone first.", "full-stack", "Concept", "", "", "shot-basera.webp", "Astro"],
];
// real commits from github.com/gkganesh12/gk-stack, newest first, as shown in the homepage hero (copied from git log, not written for the page)
const HERO_COMMITS = [
  ["96932dc", "docs: add Homebrew install route (gkganesh12/tap/gk-stack)"],
  ["f04dc9e", "feat: publish-ready npm package with gk-stack installer CLI"],
  ["f399ce5", "docs: README v2 — seven-layer table, pick-your-path nav, full v1.2 map"],
  ["91f8294", "chore: add MIT LICENSE"],
];
// projects someone can open today: live, in demo, early access or published as open source
const SHIPPED = PROJECTS.filter((p) => !["In build", "Concept"].includes(p[4])).length;
const projCard = ([slug, n, d, sv, st, url, lbl, shot, stack]) => {
  const c = SV[sv] || {};
  const top = shot
    ? `<img src="/assets/work/${shot}" alt="${e(n)}: ${e(d)}" loading="lazy" />`
    : `<div class="proj__plate" style="--c:${c.c};--ct:${c.ct}">${ico(sv)}<b>${e(n)}</b></div>`;
  const body = `<div><h3>${e(n)}<span class="${tagFor(st)}">${e(st)}</span></h3><p>${e(d)}</p>${stack ? `<small>${e(stack)}</small>` : ""}${url ? `<span class="more">${e(lbl)} <i aria-hidden="true">↗</i></span>` : ""}</div>`;
  return url
    ? `<a class="card shot proj" href="${url}" target="_blank" rel="noopener" data-cat="${sv}">${top}${body}</a>`
    : `<div class="card shot proj" data-cat="${sv}">${top}${body}</div>`;
};

function buildWork() {
  const used = [...new Set(PROJECTS.map((p) => p[3]))];
  const label = Object.fromEntries(SERVICE_LINKS);
  page({
    url: "/work", title: "Our Work: Products, Platforms and Tools We’ve Shipped",
    desc: `${PROJECTS.length} projects built by Aletheia AI: live sites, AI tools, open-source packages on PyPI, npm and Homebrew, and security and data systems, with links you can open.`,
    body: `${hero("Our work", "Things we’ve built. <em>Open them and look.</em>", `${PROJECTS.length} projects, from live platforms to published packages. Every link goes to the real thing: a running site, a download, or the code itself.`)}

    <section class="sec">
      <div class="wrap">
        <div class="filters"><button type="button" class="is-on" data-filter="*">All</button>${used.map((s) => `<button type="button" data-filter="${s}">${e(label[s] || s)}</button>`).join("")}</div>
        <div class="work">${PROJECTS.map(projCard).join("")}</div>
        <p class="nudge">Labels are literal: <b>Live</b> means people use it today, <b>Demo</b> runs on sample data, <b>In build</b> and <b>Concept</b> are not launched yet.</p>
      </div>
    </section>`,
    trail: [["Work", "/work"]], priority: 0.9,
    jsonLd: [ld({ "@type": "ItemList", name: "Projects", itemListElement: PROJECTS.map(([, n, d, , , u], i) => ({ "@type": "ListItem", position: i + 1, name: n, description: d, ...(u ? { url: u } : {}) })) })],
  });
}

/* ───────────────────────── home ───────────────────────── */
function buildHome() {
  const list = SV_ORDER.map((slug) => DATA.services.find((s) => s.slug === slug)).filter(Boolean);
  const P = (k) => PROJECTS.find((p) => p[0] === k);
  // hero collage: our product in the middle, people we build for beside it, more products at the edges
  const shotOf = (k) => `/assets/work/${P(k)[7]}`;
  const stage = [
    [shotOf("curate"), 4, ""], [shotOf("insider"), 5, ""],
    ["/assets/people/home-office.webp", 1, "Founders"], ["/assets/people/tablet-kolkata.webp", 2, "Growing teams"],
    [shotOf("altitude"), 3, ""],
  ];
  const reel = ["altitude", "curate", "insider", "nanda", "citeguard", "synth", "cyber", "gkstack", "manimaala", "oxide"].map(P);
  const founder = DATA.team[0];
  const rd = DATA.cases.find((c) => c.slug === "rd-fitness-platform");
  const tile = ([, n, d, , st, u, , shot], cls = "") => {
    const inner = `<img src="/assets/work/${shot}" alt="${e(n)}: ${e(d)}" loading="lazy" /><div class="tile__cap"><h3>${e(n)}<span class="${tagFor(st)}">${e(st)}</span></h3><p>${e(d)}</p></div>`;
    return u ? `<a class="tile ${cls}" href="${u}" target="_blank" rel="noopener">${inner}</a>` : `<div class="tile ${cls}">${inner}</div>`;
  };
  const body = `    <section class="ph">
      <div class="ph__top">
        <div class="ph__txt">
          <h1>Your idea, built and live <em>in weeks, not quarters.</em></h1>
          <p class="ph__lede">We design and build MVPs, AI tools and business software for founders and growing teams, then hand over the code, the logins and the documentation. You work with ${e(founder.name.split(" ")[0])}, the engineer who builds it.</p>
          <div class="ph__cta"><a class="btn" href="/contact"><span>Talk to ${e(founder.name.split(" ")[0])}</span><i aria-hidden="true">→</i></a><a class="btn btn--ghost" href="#work"><span>See what we’ve shipped</span></a></div>
          <ul class="trust trust--dark">${TRUST}</ul>
        </div>
        <figure class="ph__me">
          <img src="/assets/about/ganesh.webp" alt="${e(founder.name)}, founder of ${NAME}" width="837" height="1077" fetchpriority="high" />
          <figcaption><b>${e(founder.name)}</b><span>Founder and engineer</span></figcaption>
          <a class="ph__log" href="https://github.com/gkganesh12/gk-stack/commits/main" target="_blank" rel="noopener">
            <span class="ph__logh">gk-stack, main branch <i>4 Jul 2026</i></span>
            <ol>${HERO_COMMITS.map(([h, m]) => `<li><code>${h}</code><span>${e(m)}</span></li>`).join("")}</ol>
            <span class="ph__logf">Real commits from our open-source toolkit, now on npm and Homebrew <i aria-hidden="true">↗</i></span>
          </a>
        </figure>
      </div>
      <div class="ph__stage" aria-hidden="true">${stage.map(([src, i, cap]) => cap ? `<figure class="ph__shot ph__shot--${i} ph__photo"><img src="${src}" alt="" /><figcaption>${cap}</figcaption></figure>` : `<img class="ph__shot ph__shot--${i}" src="${src}" alt="" />`).join("")}</div>
    </section>

    <section class="facts">
      <div class="wrap facts__row">
        <div><b data-count="${SHIPPED}">${SHIPPED}</b><span>projects out in the world: live, in demo or open source</span></div>
        <div><b data-count="4" data-pre="&lt; " data-post=" weeks">&lt; 4 weeks</b><span>RD Fitness, design to production</span></div>
        <div><b>3 registries</b><span>packages on PyPI, npm and Homebrew</span></div>
        <div><b>1 day</b><span>reply to every enquiry</span></div>
      </div>
    </section>

    <section class="hs" id="work">
      <div class="hs__pin">
        <div class="hs__head">
          <div><p class="eyebrow">Selected work</p><h2>Real products, <em>out in the world.</em></h2></div>
          <div class="hs__meta"><span class="hs__count"><b data-hs-n>01</b> / ${String(reel.length).padStart(2, "0")}</span><a class="more" href="/work">See all ${PROJECTS.length} projects <i aria-hidden="true">→</i></a></div>
        </div>
        <div class="hs__view">
          <div class="hs__track">${reel.map((p, i) => tile(p, `hs__card${i === 0 ? " hs__card--wide" : ""}`)).join("")}<a class="hs__end" href="/work"><span>${PROJECTS.length}</span><b>See every project</b><i aria-hidden="true">→</i></a></div>
        </div>
        <div class="hs__bar" aria-hidden="true"><i></i></div>
      </div>
    </section>

    <section class="sec sec--soft">
      <div class="wrap svwrap">
        <div class="head" style="margin:0"><p class="eyebrow">What we build</p><h2>Six ways we help. <em>One team that ships.</em></h2><p>From a first prototype to the system your business runs on, designed, built, secured and handed over by the same people.</p><a class="btn btn--ink" href="/services"><span>All services</span><i aria-hidden="true">→</i></a></div>
        <ul class="svlist">${list.map((s) => `<li><a href="/services/${s.slug}" style="--c:${SV[s.slug].c};--ct:${SV[s.slug].ct}">${ico(s.slug)}<span><b>${e(s.name)}</b><small>${e(SV[s.slug].short)}</small></span><i aria-hidden="true">→</i></a></li>`).join("")}</ul>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        ${rd?.testimonial ? `<figure class="bigq">
          <blockquote>“${e(rd.testimonial.quote)}”</blockquote>
          <figcaption><b>${e(rd.testimonial.author)}</b> · ${e(rd.testimonial.role)} · <a href="/case-studies/${rd.slug}">Read the case study →</a></figcaption>
        </figure>` : ""}
        <div class="how">
          <div class="how__who">
            <img src="/assets/about/ganesh.webp" alt="${e(founder.name)}" loading="lazy" />
            <p class="eyebrow">Who you’ll work with</p>
            <h2>You talk to the person <em>who builds it.</em></h2>
            <p>${e(founder.name)} is a full-stack engineer and Certified Ethical Hacker. No account managers, no hand-offs: he’s on every call, from the first sketch to launch day.</p>
            <a class="more" href="/about">About ${e(founder.name.split(" ")[0])} <i aria-hidden="true">→</i></a>
          </div>
          <ol class="how__steps">${STEPS.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol>
        </div>
      </div>
    </section>

    ${plansBlock()}

    <section class="sheet">
      <p class="eyebrow">Questions</p>
      <h2 class="big">What people ask us first.</h2>
      ${faqBlock(DATA.faq.home.slice(0, 6))}
    </section>`;
  page({
    url: "/", title: "Aletheia AI | AI & Software Development Studio in Pune, India",
    desc: "Aletheia AI is a design and engineering studio in Pune, India. We build AI products, MVPs, websites and software, and run security audits, for teams anywhere.",
    body, priority: 1,
    jsonLd: [
      ld({ "@type": "WebSite", "@id": `${SITE}/#website`, url: SITE, name: NAME, publisher: { "@id": `${SITE}/#organization` }, inLanguage: "en" }),
      ld({ "@type": "ItemList", name: "Services", itemListElement: DATA.services.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${SITE}/services/${s.slug}` })) }),
      faqLd(DATA.faq.home.slice(0, 6)),
    ],
  });
}

/* ───────────────────────── about ───────────────────────── */
function buildAbout() {
  const values = [
    ["01", "Ship it", "We measure success by what’s live in production. Not slide decks, not prototypes gathering dust."],
    ["02", "Engineering first", "Strong engineering is our identity. We solve problems with code, not meetings."],
    ["03", "Integrity", "Aletheia means truth. Transparent with clients, honest about timelines, no vaporware."],
    ["04", "Own the problem", "We understand the business context, own the outcome and build solutions that work."],
  ];
  const body = `${hero("About us", "A studio that tells you <em>the truth.</em>", "Aletheia is Greek for truth, or disclosure. It’s the principle behind everything we build, and the way we work with the people we build it for.")}

    <section class="sheet sheet--night" data-tone="light">
      <p class="eyebrow">[ Why we exist ]</p>
      <h2 class="big">Most AI products are either impressive in isolation <em>or useless in real workflows.</em></h2>
      <div class="cols">
        <p>${NAME} was built to change that. We create intelligent systems that fit into how people already work, delivering outcomes, not just outputs.</p>
        <p class="strong">No fluff. No hype. Just systems that work.</p>
      </div>
    </section>

    <section class="sheet" data-tone="dark">
      <p class="eyebrow">[ What we hold to ]</p>
      <div class="values">${values.map(([n, t, d]) => `<article class="value"><span>${n}</span><h3>${e(t)}</h3><p>${e(d)}</p></article>`).join("")}</div>
    </section>

    <section class="sheet sheet--blush" data-tone="dark">
      <div class="founder">
        <figure class="founder__pic"><img src="/assets/about/ganesh.webp" alt="Ganesh Khetawat, founder of ${NAME}" /></figure>
        <div class="founder__txt">
          <p class="eyebrow">[ Founder ]</p>
          <h2>A builder at the intersection of AI, systems and <em>real-world problem solving.</em></h2>
          <p>Ganesh Khetawat is pursuing a degree in computer science and has worked across full-stack development, cybersecurity and applied AI, building products that go beyond demos and are judged on whether people can use them.</p>
          <p>What sets his work apart is a simple principle: <b>technology should solve real problems, not just showcase intelligence.</b> That belief led to ${NAME}.</p>
          <div class="links"><a href="https://www.linkedin.com/in/ganeshkhetawat/" target="_blank" rel="noopener">LinkedIn ↗</a><a href="https://github.com/gkganesh12" target="_blank" rel="noopener">GitHub ↗</a></div>
        </div>
      </div>
    </section>

    <section class="sheet sheet--paper2" data-tone="dark">
      <p class="eyebrow">[ Where ]</p>
      <h2 class="big">Pune, India. <em>Working with teams wherever they are.</em></h2>
      <div class="links"><a href="/services">What we do →</a><a href="/case-studies">What we’ve built →</a><a href="/careers">Work with us →</a></div>
    </section>`;
  page({
    url: "/about", title: "About: an engineering-first AI studio in Pune",
    desc: "Aletheia AI is an engineering-first studio founded in Pune by Ganesh Khetawat. Aletheia means truth: honest timelines, real systems, nothing hidden.",
    body, trail: [["About", "/about"]], priority: 0.8,
    jsonLd: [ld({ "@type": "AboutPage", url: `${SITE}/about`, name: `About ${NAME}`, mainEntity: { "@id": `${SITE}/#organization` } })],
  });
}

/* ───────────────────────── careers ───────────────────────── */
function buildCareers() {
  const roles = DATA.careers.map((j) => {
    const meta = [j.department, j.type, j.experience, j.location].filter(Boolean);
    return `
        <details class="role" id="${j.id}">
          <summary><h3>${e(j.title)}</h3><div class="role__meta">${meta.map((m) => `<span>${e(m)}</span>`).join("")}</div><i aria-hidden="true">+</i></summary>
          <div class="role__body">
            <p class="role__lede">${e(j.description)}</p>
            <div class="role__cols">
              <div><h4>What you’ll do</h4><ul>${lis(j.responsibilities)}</ul></div>
              <div><h4>What we look for</h4><ul>${lis(j.requirements)}</ul></div>
            </div>
            <p class="role__note"><b>To apply:</b> ${e(j.applicationNote)}</p>
            <a class="btn btn--ink" href="#apply" data-role="${e(j.title)}"><span>Apply for this role</span><i>↓</i></a>
          </div>
        </details>`;
  }).join("");
  const body = `${hero("Careers", "Come build things <em>that ship.</em>", `You’ll contribute to ${NAME} products and client work from the start. Show us something you’ve built and can explain.`, "phero--cobalt", "light")}

    <section class="sheet" data-tone="dark">
      <h2 class="eyebrow">[ Open roles · ${DATA.careers.length} ]</h2>
      <div class="roles">${roles}
      </div>
    </section>

    <section class="sheet sheet--night" id="apply" data-tone="light">
      <p class="eyebrow">[ Apply ]</p>
      <h2 class="big">Tell us what you’ve built, <em>and which part was yours.</em></h2>
      <form class="form" data-form="career" novalidate>
        <div class="field field--full"><label for="f-position">Role</label><select id="f-position" name="position" required>${DATA.careers.map((j) => `<option>${e(j.title)}</option>`).join("")}</select></div>
        ${field("Full name", "name", "text", { required: true, extra: 'minlength="2" autocomplete="name"' })}
        ${field("Email", "email", "email", { required: true, extra: 'autocomplete="email"' })}
        ${field("Phone", "phone", "tel", { extra: 'autocomplete="tel"' })}
        ${field("Portfolio, GitHub or project link", "portfolio", "url", { extra: 'placeholder="https://"' })}
        ${field("Referral code", "referralCode", "text", { extra: 'maxlength="40"' })}
        ${field("What you built, and your part in it", "message", "textarea", { required: true, full: true, extra: 'minlength="10"' })}
        <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <div class="form__end"><button class="btn" type="submit"><span>Send application</span><i>↗</i></button><p class="form__status" role="status" aria-live="polite"></p></div>
      </form>
    </section>`;
  page({
    url: "/careers", title: "Careers: engineering and design roles",
    desc: `Open roles at Aletheia AI in Pune: ${DATA.careers.map((j) => j.title).join(", ")}. Apply with something you’ve built.`,
    body, tone: "light", trail: [["Careers", "/careers"]], priority: 0.7,
  });
}

/* ───────────────────────── contact ───────────────────────── */
function buildContact() {
  const options = ["AI Product Engineering", "MVP & Rapid Prototyping", "Full-Stack Development", "Cybersecurity & Auditing", "Blockchain & Web3", "Data Engineering & ML", "Other"];
  const body = `${hero("Contact", "Tell us what you’re <em>building.</em>", "Drop us a message and we’ll get back to you within one business day.", "phero--short")}

    <section class="sheet sheet--night" data-tone="light">
      <div class="contact">
        <form class="form brief" data-form="contact" novalidate>
          <header class="brief__h field--full"><p class="eyebrow">[ Project brief ]</p><p>Six short fields. A rough idea is enough.</p></header>
          ${field("Full name", "name", "text", { required: true, extra: 'minlength="2" autocomplete="name"' })}
          ${field("Work email", "email", "email", { required: true, extra: 'autocomplete="email"' })}
          ${field("Company", "company", "text", { extra: 'autocomplete="organization"' })}
          ${field("Phone", "phone", "tel", { extra: 'autocomplete="tel"' })}
          <div class="field field--full"><span class="field__l" id="l-service">What do you need?</span><div class="brief__opts" role="radiogroup" aria-labelledby="l-service">${options.map((o, i) => `<label class="brief__opt"><input type="radio" name="service" value="${e(o)}"${i ? "" : " required"} /><span>${e(o)}</span></label>`).join("")}</div></div>
          ${field("How can we help?", "message", "textarea", { required: true, full: true, extra: 'minlength="10" placeholder="What you’re building, your timeline, and a budget range if you have one."' })}
          <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
          <div class="form__end"><button class="btn btn--ink" type="submit"><span>Send message</span><i>↗</i></button><p class="form__status" role="status" aria-live="polite"></p></div>
        </form>
        <aside class="contact__side">
          <div class="contact__next">
            <h2>What happens next</h2>
            <ol>
              <li><b>You send the brief.</b><span>Even a rough idea is enough to start.</span></li>
              <li><b>We reply within one business day.</b><span>Urgent? Email us directly.</span></li>
              <li><b>We set up a call.</b><span>And help you shape the scope from there.</span></li>
            </ol>
          </div>
          <div class="contact__info">
            <div><h2>Email</h2><a href="mailto:${MAIL}">${MAIL}</a></div>
            <div><h2>Where</h2><p>Pune, Maharashtra, India</p><p class="clock" data-clock="Asia/Kolkata" hidden></p></div>
            <div><h2>Elsewhere</h2><p class="contact__links">${Object.entries(SOCIAL).map(([k, v]) => `<a href="${v}" target="_blank" rel="noopener">${k} ↗</a>`).join("")}</p></div>
          </div>
        </aside>
      </div>
    </section>

    <section class="sheet" data-tone="dark">
      <p class="eyebrow">[ Before you write ]</p>
      <h2 class="big">Questions people ask <em>first.</em></h2>
      ${faqBlock(DATA.faq.contact)}
    </section>`;
  page({
    url: "/contact", title: "Contact: start a project",
    desc: "Tell Aletheia AI what you’re building. AI products, MVPs, websites, software, security or data: we reply within one business day.",
    body, trail: [["Contact", "/contact"]], priority: 0.8,
    jsonLd: [ld({ "@type": "ContactPage", url: `${SITE}/contact`, name: `Contact ${NAME}`, mainEntity: { "@id": `${SITE}/#organization` } }), faqLd(DATA.faq.contact)],
  });
}

/* ───────────────────────── blog ───────────────────────── */
function buildBlog() {
  const posts = [...DATA.blog].sort((a, b) => b.date.localeCompare(a.date));
  const cats = [...new Set(posts.map((p) => p.category))].sort();
  const rows = posts.map((p) => `
        <a class="post" href="/blog/${p.slug}" data-cat="${e(p.category)}">
          <span class="post__meta"><time datetime="${p.date}">${niceDate(p.date)}</time><b>${e(p.category)}</b></span>
          <h2>${e(p.title)}</h2>
          <p>${e(p.excerpt)}</p>
          <span class="post__read">${e(p.readTime)} <i aria-hidden="true">→</i></span>
        </a>`).join("");
  const body = `${hero("Blog", "Notes from <em>the workbench.</em>", "Long reads on building AI, software and security that hold up once real people start using them.")}

    <section class="sheet sheet--paper2" data-tone="dark">
      <div class="filters"><button type="button" class="is-on" data-filter="*">All</button>${cats.map((c) => `<button type="button" data-filter="${e(c)}">${e(c)}</button>`).join("")}</div>
      <div class="posts">${rows}
      </div>
    </section>`;
  page({
    url: "/blog", title: "Blog: AI engineering, software and security",
    desc: "Practical writing from Aletheia AI on RAG pipelines, multi-agent systems, LLM security, MVPs and shipping software that works in production.",
    body, trail: [["Blog", "/blog"]], priority: 0.9, lastmod: posts[0].date, fingerprint: posts.map((p) => p.slug + p.title + p.excerpt).join("\n"),
    jsonLd: [ld({
      "@type": "Blog", url: `${SITE}/blog`, name: `${NAME} blog`, publisher: { "@id": `${SITE}/#organization` },
      blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE}/blog/${p.slug}`, datePublished: p.date })),
    })],
  });

  posts.forEach((p, i) => {
    const svc = SERVICE_FOR[p.category];
    const paras = p.content.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
    const next = posts[(i + 1) % posts.length];
    const related = posts.filter((o) => o.category === p.category && o.slug !== p.slug).slice(0, 3);
    const body = `    <article class="article" data-tone="dark">
      <a class="back" href="/blog">← All writing</a>
      <p class="eyebrow">[ ${e(p.category)} · <time datetime="${p.date}">${niceDate(p.date)}</time> · ${e(p.readTime)} ]</p>
      <h1>${e(p.title)}</h1>
      <p class="article__lede">${e(p.excerpt)}</p>
      <div class="prose">${paras.map((x) => `<p>${e(x)}</p>`).join("")}</div>
      <p class="article__by">Written by <a href="/about">${e(p.author)}</a>, founder of ${NAME}</p>
      ${svc ? `<p class="article__cta">Need this built? See our <a href="/services/${svc[0]}">${svc[1]}</a> work, or <a href="/contact">tell us what you’re building</a>.</p>` : ""}
      ${related.length ? `<nav class="related" aria-label="Related writing"><h2>More on ${e(p.category)}</h2>${related.map((o) => `<a href="/blog/${o.slug}">${e(o.title)}</a>`).join("")}</nav>` : ""}
      <a class="next" href="/blog/${next.slug}"><span>Read next</span><b>${e(next.title)}</b><i aria-hidden="true">→</i></a>
    </article>`;
    page({
      url: `/blog/${p.slug}`, title: p.title, desc: p.excerpt, body, type: "article",
      article: { date: p.date, author: p.author, section: p.category },
      trail: [["Blog", "/blog"], [p.title, `/blog/${p.slug}`]], lastmod: p.date, fingerprint: [p.title, p.excerpt, p.content].join("\n"), priority: 0.6,
      jsonLd: [ld({
        "@type": "BlogPosting", headline: p.title, description: p.excerpt, datePublished: p.date, dateModified: p.date,
        articleSection: p.category, wordCount: p.content.split(/\s+/).length, inLanguage: "en",
        author: { "@type": "Person", "@id": ORG.founder["@id"], name: p.author, url: `${SITE}/about` }, publisher: { "@id": `${SITE}/#organization` },
        image: `${SITE}/assets/brand/og.png`, url: `${SITE}/blog/${p.slug}`, mainEntityOfPage: `${SITE}/blog/${p.slug}`,
        isPartOf: { "@type": "Blog", name: `${NAME} blog`, url: `${SITE}/blog` },
      })],
    });
  });

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${NAME} blog</title><link>${SITE}/blog/</link><description>Writing from ${NAME} on AI engineering, software and security.</description><language>en</language>
${posts.map((p) => `<item><title>${e(p.title)}</title><link>${SITE}/blog/${p.slug}/</link><guid>${SITE}/blog/${p.slug}/</guid><pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate><description>${e(p.excerpt)}</description></item>`).join("\n")}
</channel></rss>
`;
  write("/blog/feed.xml", rss);
}

/* ───────────────────────── case studies ───────────────────────── */
function buildCases() {
  const shot = {
    "inscrape-sdk": '<img src="/assets/work/pypi.webp" alt="Inscrape package page on the Python Package Index" />',
    "codecraft-cli": '<pre><span class="c">$</span> npm i -g @gkganesh12/codecraft-cli\n<span class="c">$</span> codecraft init\n<b>›</b> /plan   <span class="c">scope the change</span>\n<b>›</b> /code   <span class="c">write inside the guard</span>\n<b>›</b> /verify <span class="c">check it against the rules</span></pre>',
  };
  const tint = ["sheet--lilac", "sheet--blush", "sheet--paper2", "sheet--mint"];
  const section = (c, i, { heading = "h2", link = false } = {}) => `
    <section class="sheet case ${tint[i % 4]}" id="${c.slug}" data-tone="dark">
      <header class="case__head">
        <span class="case__n" aria-hidden="true">0${i + 1}</span>
        <p class="eyebrow">[ ${e(c.industry)} · ${e(c.service)} ]</p>
        <${heading}>${link ? `<a href="/case-studies/${c.slug}">${e(c.title)}</a>` : e(c.title)}</${heading}>
        <p class="case__client">${e(c.client)}</p>
      </header>
      ${shot[c.slug] ? `<figure class="case__shot">${shot[c.slug]}</figure>` : ""}
      <div class="case__grid">
        <div><h3>The problem</h3><p>${e(c.challenge)}</p></div>
        <div><h3>What we built</h3><p>${e(c.solution)}</p></div>
      </div>
      <ol class="case__phases">${c.approach.map((a) => `<li><b>${e(a.phase.split(": ").slice(1).join(": ") || a.phase)}</b><span>${e(a.description)}</span></li>`).join("")}</ol>
      <div class="case__results">${c.results.map((r) => `<div><b>${e(r.value)}</b><span>${e(r.label)}</span></div>`).join("")}</div>
      <div class="chips">${c.techStack.map((t) => `<span>${e(t)}</span>`).join("")}</div>
      ${link ? `<a class="btn btn--ink" href="/case-studies/${c.slug}"><span>Open this case study</span><i>↗</i></a>` : ""}
    </section>`;

  page({
    url: "/case-studies", title: "Case Studies: AI Products We Shipped",
    desc: "How Aletheia AI built the Inscrape SDK, the CodeCraft CLI, the RD Fitness platform and more: the problem, the build and what it does now.",
    body: `${hero("Case studies", "Proof, <em>in production.</em>", "What the problem was, what we built and what it does now. Told plainly.", "phero--night", "light")}
${DATA.cases.map((c, i) => section(c, i, { link: true })).join("")}`,
    tone: "light", trail: [["Case studies", "/case-studies"]], priority: 0.9,
    jsonLd: [ld({ "@type": "ItemList", name: "Case studies", itemListElement: DATA.cases.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.title, url: `${SITE}/case-studies/${c.slug}` })) })],
  });

  DATA.cases.forEach((c, i) => {
    const next = DATA.cases[(i + 1) % DATA.cases.length];
    page({
      url: `/case-studies/${c.slug}`, title: c.title,
      desc: c.challenge,
      body: `${hero(`Case study · ${e(c.industry)}`, e(c.title), `${e(c.client)} · ${e(c.service)}`, "phero--night phero--short", "light")}
${section(c, i, { heading: "h2" }).replace(`<h2>${e(c.title)}</h2>`, `<h2>${e(c.client)}</h2>`).replace(`<p class="case__client">${e(c.client)}</p>`, "")}

    <section class="sheet" data-tone="dark">
      <a class="next" href="/case-studies/${next.slug}"><span>Next case study</span><b>${e(next.title)}</b><i aria-hidden="true">→</i></a>
    </section>`,
      tone: "light", type: "article",
      trail: [["Case studies", "/case-studies"], [c.title, `/case-studies/${c.slug}`]], priority: 0.7,
      jsonLd: [ld({ "@type": "Article", headline: c.title, description: c.challenge, about: c.industry, author: { "@id": `${SITE}/#organization` }, publisher: { "@id": `${SITE}/#organization` }, mainEntityOfPage: `${SITE}/case-studies/${c.slug}` })],
    });
  });
}

/* ───────────────────────── services ───────────────────────── */
function buildServices() {
  const list = SV_ORDER.map((slug) => DATA.services.find((s) => s.slug === slug)).filter(Boolean);
  const founder = DATA.team[0];

  const rows = list.map((s, i) => {
    const v = SV[s.slug];
    const [shot, sName, sWhat, sTag, sUrl] = v.shot;
    const tag = `<span class="${tagFor(sTag)}">${e(sTag)}</span>`;
    return `
        <article class="svrow${i % 2 ? " svrow--flip" : ""}" id="${s.slug}">
          <div class="svrow__media">
            <figure class="svrow__photo"><img src="/assets/people/${v.photo[0]}" alt="${e(v.photo[1])}" /></figure>
            <figure class="svrow__shot"><img src="/assets/work/${shot}" alt="${e(sName)}: ${e(sWhat)}" /><figcaption><span><b>${e(sName)}</b> · ${e(sWhat)}</span>${sUrl ? `<a href="${sUrl}" target="_blank" rel="noopener">${tag}</a>` : tag}</figcaption></figure>
          </div>
          <div class="svrow__txt" style="--c:${v.c};--ct:${v.ct}">
            ${ico(s.slug)}
            <p class="eyebrow">${e(s.name)}</p>
            <h2>${e(v.title)}</h2>
            <p>${e(v.short)}</p>
            <div><h3>Right for you if</h3><ul class="checks">${lis(v.fit)}</ul></div>
            <div class="svrow__meta"><a class="btn btn--ink" href="/services/${s.slug}"><span>How it works</span><i aria-hidden="true">→</i></a><span class="svrow__when">${e(v.when)}</span></div>
          </div>
        </article>`;
  }).join("");

  page({
    url: "/services", title: "AI, Software, Security & Data Services",
    desc: "What Aletheia AI builds, explained by the problem it solves: first products for founders, AI that does real work, business software, security audits, data and ML, and tamper-proof records.",
    body: `${hero("Services", "You run the business. <em>We build what it runs on.</em>", "Founders, clinics, shops and growing teams come to us with a problem, not a spec. We turn it into software that works, and you talk to the people who build it the whole way through.", "", "", { img: "tablet-kolkata.webp", cta: `<a class="btn" href="#fit"><span>Find what fits you</span><i aria-hidden="true">↓</i></a><a class="btn btn--ghost" href="/contact"><span>Talk to us</span></a>` })}

    <section class="sec sec--soft" id="fit">
      <div class="wrap">
        <div class="head head--c"><p class="eyebrow">Sounds like you?</p><h2>Start with what’s bothering you.</h2><p>Pick the sentence closest to your situation and we’ll show you how we’d help.</p></div>
        <div class="grid3">${list.map((s) => `<a class="card card--top pick" href="#${s.slug}" style="--c:${SV[s.slug].c};--ct:${SV[s.slug].ct}"><q>${e(SV[s.slug].think)}</q><span class="more">${e(s.name)} <i aria-hidden="true">↓</i></span></a>`).join("")}</div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">${rows}
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="head"><p class="eyebrow">Working with us</p><h2>No black box. <em>You see it every week.</em></h2></div>
        ${stepsBlock()}
      </div>
    </section>

    ${plansBlock("How working with us is priced.", "Agreed before we start.")}

    ${founderCard(founder)}

    <section class="sheet">
      <p class="eyebrow">Questions</p>
      <h2 class="big">Questions we get most.</h2>
      ${faqBlock(DATA.faq.home)}
    </section>`,
    trail: [["Services", "/services"]], priority: 0.9,
    jsonLd: [
      ld({ "@type": "ItemList", name: "Services", itemListElement: DATA.services.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${SITE}/services/${s.slug}` })) }),
      faqLd(DATA.faq.home),
    ],
  });

  // what people type when they are looking to hire for each service, and a description written to be read whole in a result
  const seo = {
    "ai-products": ["AI Product Development Services", "AI product development from Aletheia AI: LLM applications, multi-agent systems, RAG pipelines, computer vision and NLP, built to run in production."],
    "mvp-development": ["MVP Development Services for Startups", "MVP development for founders: we scope, build and deploy a working first version in weeks, on a codebase you can keep growing instead of throwing away."],
    "full-stack": ["Full-Stack Web Development Services", "Full-stack web development: responsive frontends, robust backends, APIs, real-time systems, databases and deployment, delivered as maintainable code."],
    cybersecurity: ["Security Audits & Penetration Testing", "Security audits, penetration testing and vulnerability assessments for web, API, cloud and network, led by a Certified Ethical Hacker."],
    blockchain: ["Blockchain & Web3 Development Services", "Blockchain and Web3 development: Solidity smart contracts, decentralised applications, token systems and full-stack DApps on Ethereum and Polygon."],
    "data-ml": ["Data Engineering & Machine Learning Services", "Data engineering and machine learning services: pipelines, processing systems and ML infrastructure that turn raw data into models running in production."],
  };
  const posts = [...DATA.blog].sort((a, b) => b.date.localeCompare(a.date));

  list.forEach((s) => {
    const v = SV[s.slug];
    const others = list.filter((o) => o.slug !== s.slug);
    const cases = DATA.cases.filter((c) => c.service === s.name);
    const reads = posts.filter((p) => SERVICE_FOR[p.category]?.[0] === s.slug).slice(0, 3);
    const [shot, sName, sWhat, sTag, sUrl] = v.shot;
    page({
      url: `/services/${s.slug}`, title: seo[s.slug]?.[0] || `${s.name}: ${s.headline}`,
      desc: seo[s.slug]?.[1] || s.description,
      body: `${hero(e(s.name), e(v.title), e(s.description), "", "", { img: v.photo[0], cta: `<a class="btn" href="/contact"><span>Talk to an engineer</span><i aria-hidden="true">→</i></a><a class="btn btn--ghost" href="#how"><span>How it works</span></a>` })}

    <section class="sec">
      <div class="wrap split">
        <div class="head" style="margin:0">
          <p class="eyebrow">Is this you?</p>
          <h2>Right for you if…</h2>
          <ul class="checks">${lis(v.fit)}</ul>
          <p class="svrow__when">${e(v.when)}</p>
        </div>
        <a class="card proof" href="${sUrl || "/work"}"${sUrl ? ' target="_blank" rel="noopener"' : ""}><img src="/assets/work/${shot}" alt="${e(sName)}: ${e(sWhat)}" /><div><span class="${tagFor(sTag)}">${e(sTag)}</span><h3>${e(sName)}</h3><p>${e(sWhat)}. Built by our team.</p><span class="more">${sUrl ? "Open it" : "See more work"} <i aria-hidden="true">→</i></span></div></a>
      </div>
    </section>

${s.slug === "mvp-development" ? QUOTE.replace("sec sec--soft", "sec") : ""}
    <section class="sheet sheet--paper2">
      <p class="eyebrow">What you get</p>
      <h2 class="big">Everything it takes to run it for real.</h2>
      <div class="values values--auto">${s.features.map((f, i) => `<article class="value"><span>0${i + 1}</span><h3>${e(f.title)}</h3><p>${e(f.description)}</p></article>`).join("")}</div>
    </section>

    <section class="sheet case" id="how">
      <p class="eyebrow">How it goes</p>
      <h2 class="big">From first call to <em>live and handed over.</em></h2>
      <ol class="case__phases">${s.process.map((p) => `<li><b>${e(p.title)}</b><span>${e(p.description)}</span></li>`).join("")}</ol>
      <div class="case__results">${s.stats.map((r) => `<div><b>${e((r.prefix || "") + r.value + (r.suffix || ""))}</b><span>${e(r.label)}</span></div>`).join("")}</div>
      <div class="chips">${s.technologies.map((t) => `<span>${e(t)}</span>`).join("")}</div>
    </section>
${cases.length || reads.length ? `
    <section class="sheet sheet--paper2">
      <nav class="related" aria-label="Related case studies and writing"><h2>Proof and further reading</h2>${cases.map((c) => `<a href="/case-studies/${c.slug}">Case study: ${e(c.title)}</a>`).join("")}${reads.map((r) => `<a href="/blog/${r.slug}">${e(r.title)}</a>`).join("")}</nav>
    </section>
` : ""}
${(() => { const more = PROJECTS.filter((p) => p[3] === s.slug && p[7] !== shot).slice(0, 3); return more.length ? `
    <section class="sec sec--soft">
      <div class="wrap">
        <div class="head"><p class="eyebrow">More of our work</p><h2>Built by us in this area.</h2></div>
        <div class="work">${more.map(projCard).join("")}</div>
        <div class="work__more"><a class="btn btn--ghost" href="/work"><span>See all our work</span><i aria-hidden="true">→</i></a></div>
      </div>
    </section>
` : ""; })()}
    ${plansBlock("How this is priced.", "Agreed before we start.")}

    <section class="sec sec--soft">
      <div class="wrap">
        <div class="head"><p class="eyebrow">Also from the studio</p><h2>Other ways we can help.</h2></div>
        <div class="grid3">${others.map(svCard).join("")}</div>
      </div>
    </section>`,
      trail: [["Services", "/services"], [s.name, `/services/${s.slug}`]], priority: 0.8,
      jsonLd: [ld({
        "@type": "Service", name: s.name, serviceType: s.name, description: s.description, url: `${SITE}/services/${s.slug}`,
        provider: { "@id": `${SITE}/#organization` }, areaServed: "Worldwide",
        hasOfferCatalog: { "@type": "OfferCatalog", name: `${s.name}: what’s included`, itemListElement: s.features.map((f) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: f.title, description: f.description } })) },
      })],
    });
  });
}

/* ───────────────────────── products ───────────────────────── */
function buildProducts() {
  const rows = DATA.products.map((p, i) => `
        <a class="post svc" href="/products/${p.slug}">
          <span class="post__meta">0${i + 1}<b>${e(p.tagline)}</b></span>
          <h2>${e(p.name)}</h2>
          <p>${e(p.description)}</p>
          <span class="post__read">Details <i aria-hidden="true">→</i></span>
        </a>`).join("");
  page({
    url: "/products", title: "Products: Inscrape, Nirvana and SwarmScope",
    desc: "Products from Aletheia AI: Inscrape for AI web scraping, Nirvana for alert management and SwarmScope for multi-agent simulation.",
    body: `${hero("Products", "Things we built <em>for ourselves first.</em>", "Our own products are where we test what we recommend to clients.", "phero--marigold")}

    <section class="sheet sheet--paper2" data-tone="dark">
      <div class="posts">${rows}
      </div>
    </section>`,
    trail: [["Products", "/products"]], priority: 0.8,
    jsonLd: [ld({ "@type": "ItemList", name: "Products", itemListElement: DATA.products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE}/products/${p.slug}` })) })],
  });

  // taglines are slogans; a title has to say what the thing is
  const titles = { nirvana: "Nirvana: Alert Management for Dev Teams", swarmscope: "SwarmScope: Multi-Agent Simulation Engine", inscrape: "Inscrape: AI Web Scraping SDK for Python" };
  DATA.products.forEach((p) => {
    const price = /\$(\d+)/.exec(p.pricing?.[0]?.price || "")?.[1];
    page({
      url: `/products/${p.slug}`, title: titles[p.slug] || `${p.name}: ${p.tagline}`,
      desc: p.description,
      body: `${hero(`Product · ${e(p.tagline)}`, e(p.name), e(p.description), "phero--marigold")}

    <section class="sheet" data-tone="dark">
      <h2 class="eyebrow">[ What it does ]</h2>
      <div class="values values--auto">${p.features.map((f, i) => `<article class="value"><span>0${i + 1}</span><h3>${e(f.title)}</h3><p>${e(f.description)}</p></article>`).join("")}</div>
    </section>

    <section class="sheet sheet--paper2 case" data-tone="dark">
      <div class="case__grid">
        <div><h2 class="eyebrow">[ Used for ]</h2><ul class="ticks">${lis(p.useCases)}</ul></div>
        <div><h2 class="eyebrow">[ Built with ]</h2><div class="chips">${p.techStack.map((t) => `<span>${e(t)}</span>`).join("")}</div></div>
      </div>
      <div class="case__results">${p.metrics.map((r) => `<div><b>${e(r.value)}</b><span>${e(r.label)}</span></div>`).join("")}</div>
    </section>

    <section class="sheet sheet--night" data-tone="light">
      <h2 class="eyebrow">[ Pricing ]</h2>
      <div class="pricing">${p.pricing.map((t) => `<article class="tier${t.highlighted ? " tier--on" : ""}"><h3>${e(t.tier)}</h3><p class="tier__price">${e(t.price)}</p><ul class="ticks">${lis(t.features)}</ul><a class="btn" href="/contact"><span>${e(t.cta)}</span><i>↗</i></a></article>`).join("")}</div>
    </section>`,
      trail: [["Products", "/products"], [p.name, `/products/${p.slug}`]], priority: 0.7,
      jsonLd: [ld({
        "@type": "SoftwareApplication", name: p.name, description: p.description, applicationCategory: "DeveloperApplication", operatingSystem: "Any",
        url: `${SITE}/products/${p.slug}`, publisher: { "@id": `${SITE}/#organization` },
        ...(price != null ? { offers: { "@type": "Offer", price, priceCurrency: "USD" } } : {}),
      })],
    });
  });
}

/* ───────────────────────── industries, talks, legal, 404 ───────────────────────── */
function buildIndustries() {
  const tint = ["sheet--lilac", "sheet--blush", "sheet--paper2", "sheet--mint", ""];
  page({
    url: "/industries", title: "Industries: Healthcare, SaaS, Security & Web3",
    desc: `Where Aletheia AI works: ${DATA.industries.map((i) => i.name).join(", ")}. The problems in each and what we build for them.`,
    body: `${hero("Industries", "Different fields, <em>the same rigour.</em>", "The problems change from one industry to the next. How carefully we build doesn’t.", "phero--night", "light")}
${DATA.industries.map((ind, i) => `
    <section class="sheet case ${tint[i % 5]}" id="${ind.slug}" data-tone="dark">
      <header class="case__head">
        <span class="case__n" aria-hidden="true">0${i + 1}</span>
        <h2>${e(ind.name)}</h2>
        <p class="case__client">${e(ind.description)}</p>
      </header>
      <div class="case__grid">
        <div><h3>What’s hard</h3><ul class="ticks">${lis(ind.challenges)}</ul></div>
        <div><h3>What we build</h3><ul class="ticks">${lis(ind.solutions)}</ul></div>
      </div>
      ${ind.stats.length ? `<div class="case__results">${ind.stats.map((r) => `<div><b>${e(r.value)}</b><span>${e(r.label)}</span></div>`).join("")}</div>` : ""}
      <div class="chips">${ind.useCases.map((t) => `<span>${e(t)}</span>`).join("")}</div>
    </section>`).join("")}`,
    tone: "light", trail: [["Industries", "/industries"]], priority: 0.7,
  });
}

function buildTalks() {
  const topics = [
    "One tool to replace asdf, direnv and make",
    "Completion is dead. 2026 is delegation",
    "The industry quietly gave up on microservices",
    "I scanned agent skills for malware",
    "The repo that cuts your AI bill 60%",
    "I ran four coding agents on the same task",
  ];
  page({
    url: "/talks", title: "Technical talks: how real systems get built",
    desc: "Technical talks from Aletheia AI on the engineering decisions behind systems in production: agents, microservices, tooling and AI cost.",
    body: `${hero("Technical talks", "How real systems <em>actually get built.</em>", "Not tutorials, not hype: the engineering decisions behind things that are in production right now.", "phero--marigold")}

    <section class="sheet sheet--night" data-tone="light">
      <p class="eyebrow">[ In the works ]</p>
      <h2 class="big">The first talks are in preparation. <em>These are the topics on the desk.</em></h2>
      <ol class="topics">${topics.map((t, i) => `<li><span>0${i + 1}</span><h3>${e(t)}</h3><b>Planned</b></li>`).join("")}</ol>
    </section>

    <section class="sheet" data-tone="dark">
      <p class="eyebrow">[ For your team ]</p>
      <h2 class="big">Want one of these for your team or event? <em>Ask us.</em></h2>
      <a class="btn btn--ink" href="/contact"><span>Ask about a talk</span><i>↗</i></a>
    </section>`,
    trail: [["Technical talks", "/talks"]], priority: 0.5,
  });
}

function buildLegal() {
  const updated = "2 October 2026";
  const draft = '<p class="draft">Draft for legal review before publishing</p>';
  page({
    url: "/privacy", title: "Privacy", desc: "What personal data Aletheia AI collects, why, who handles it and the choices you have.",
    body: `${hero("Privacy", "What we know about you, <em>and why.</em>", `Short version: very little, and we don’t sell any of it. Last updated ${updated}.`, "phero--short")}

    <section class="sheet sheet--paper2 legal" data-tone="dark">
      ${draft}
      <div class="prose">
        <h2>Who we are</h2>
        <p>${NAME} is a design and engineering studio based in Pune, India. For anything on this page, write to <a href="mailto:${MAIL}">${MAIL}</a>.</p>
        <h2>What we collect</h2>
        <p><b>What you send us.</b> When you use the contact or careers form, we receive what you type: your name, email address, company and message, plus any links you choose to include.</p>
        <p><b>How the site is used.</b> With your permission we use Google Analytics to count visits. It records which pages were opened, roughly where in the world the visit came from, and the kind of device and browser. It does not tell us who you are.</p>
        <p><b>Server logs.</b> Like every website, our host keeps short-lived technical logs (IP address, time, page requested) to keep the site running and secure.</p>
        <h2>Why we use it</h2>
        <p>To reply to you, to consider your application, and to understand which parts of the site are useful. We don’t build advertising profiles and we don’t sell or rent personal data.</p>
        <h2>Who else handles it</h2>
        <p>Three services process data on our behalf: Web3Forms delivers form submissions to our inbox, Google Analytics provides visit statistics, and Render hosts the site. Each handles the data only to provide that service.</p>
        <h2>How long we keep it</h2>
        <p>Enquiries are kept for as long as the conversation or project is active and deleted on request. Applications are kept for up to twelve months unless you ask us to remove them sooner. Analytics data is kept in aggregate.</p>
        <h2>Your choices</h2>
        <p>You can ask to see, correct or delete anything we hold about you, and you can withdraw analytics consent at any time on the <a href="/cookies">cookies page</a>. These rights apply under India’s Digital Personal Data Protection Act and, where relevant, the GDPR.</p>
        <h2>Changes</h2>
        <p>If this page changes in a way that matters, we’ll say so here and update the date above.</p>
      </div>
    </section>`,
    trail: [["Privacy", "/privacy"]], priority: 0.2,
  });
  page({
    url: "/cookies", title: "Cookies", desc: "The two optional analytics cookies Aletheia AI uses, what they do and how to turn them off.",
    body: `${hero("Cookies", "Two cookies, <em>both optional.</em>", `We only set them if you say yes, and you can change your mind here whenever you like. Last updated ${updated}.`, "phero--short")}

    <section class="sheet sheet--paper2 legal" data-tone="dark">
      ${draft}
      <div class="prose">
        <h2>Your choice</h2>
        <p class="choice">Analytics cookies are currently <b data-cookie-state>not set</b>.</p>
        <div class="cookie__row cookie__row--page"><button type="button" data-cookie="accept">Allow analytics</button><button type="button" data-cookie="decline">Turn them off</button></div>
        <h2>What we set</h2>
        <div class="table">
          <div><b>_ga</b><span>Google Analytics</span><span>Tells one visit from another so we can count them</span><span>2 years</span></div>
          <div><b>_ga_T8T16K884P</b><span>Google Analytics</span><span>Keeps a visit together across pages</span><span>2 years</span></div>
          <div><b>aletheia-cookie-choice</b><span>This site</span><span>Remembers the answer you gave above. Stored in your browser, never sent to us</span><span>Until you clear it</span></div>
        </div>
        <h2>What we don’t do</h2>
        <p>No advertising cookies, no trackers from social networks, no selling of data. If that ever changes, this page changes first.</p>
        <h2>Turning cookies off in your browser</h2>
        <p>Every browser lets you block or delete cookies in its settings. The site works the same with them off.</p>
      </div>
    </section>`,
    trail: [["Cookies", "/cookies"]], priority: 0.2,
  });
  page({
    url: "/404", title: "Page not found", desc: "That page doesn’t exist or has moved. Head back to the Aletheia AI homepage.", noindex: true,
    body: `${hero("404", "Nothing here. <em>Nothing hidden, either.</em>", "That page doesn’t exist, or it moved. Try one of these instead.", "phero--night", "light")}

    <section class="sheet" data-tone="dark">
      <div class="links"><a href="/">Home →</a><a href="/work">Work →</a><a href="/services">Services →</a><a href="/blog">Blog →</a><a href="/contact">Contact →</a></div>
    </section>`,
    tone: "light",
  });
}

/* ───────────────────────── sitemap, robots, llms.txt, IndexNow ───────────────────────── */
function buildIndexFiles() {
  write("/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map((p) => `  <url><loc>${SITE}${slash(p.url)}</loc><lastmod>${p.lastmod}</lastmod><priority>${p.priority.toFixed(1)}</priority>${(p.images || []).map((i) => `<image:image><image:loc>${i}</image:loc></image:image>`).join("")}</url>`).join("\n")}
</urlset>
`);
  fs.writeFileSync(STAMPS_FILE, `${JSON.stringify(Object.fromEntries(Object.keys(stamps).sort().map((k) => [k, stamps[k]])), null, 2)}\n`);

  // Everything is open. The AI crawlers are named so the policy is explicit: this site wants to be read,
  // quoted and linked by search assistants. To opt out of model training, change Allow to Disallow under those names.
  write("/robots.txt", `# ${NAME}: open to search engines and AI assistants.
User-agent: *
Allow: /

# AI search and assistants (answers that cite and link back)
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
Allow: /

# AI model training
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);
  write(`/${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);

  const posts = [...DATA.blog].sort((a, b) => b.date.localeCompare(a.date));
  const founder = DATA.team[0];
  const summary = "Design and engineering studio in Pune, India. We build AI products, MVPs, websites and software, and provide cybersecurity, data/ML and Web3 engineering for teams anywhere.";
  write("/llms.txt", `# ${NAME}

> ${summary}

- Founder: ${founder.name} (${founder.role}), Certified Ethical Hacker
- Location: Pune, Maharashtra, India. Works with clients remotely, worldwide
- Contact: ${MAIL} or ${SITE}/contact/
- Full text of every page below in one file: ${SITE}/llms-full.txt

## Services
${DATA.services.map((s) => `- [${s.name}](${SITE}/services/${s.slug}/): ${s.headline}`).join("\n")}

## Products
${DATA.products.map((p) => `- [${p.name}](${SITE}/products/${p.slug}/): ${p.tagline}`).join("\n")}

## Case studies
${DATA.cases.map((c) => `- [${c.title}](${SITE}/case-studies/${c.slug}/): ${c.client}, ${c.industry}`).join("\n")}

## Writing
${posts.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}/): ${p.excerpt}`).join("\n")}

## Company
- [About](${SITE}/about/): who we are and what we hold to
- [Industries](${SITE}/industries/): where we work and what we build there
- [Careers](${SITE}/careers/): open roles
- [Contact](${SITE}/contact/): start a project

## Optional
- [Full site content](${SITE}/llms-full.txt): every service, product, case study and article as plain Markdown
- [Blog feed](${SITE}/blog/feed.xml)
- [Sitemap](${SITE}/sitemap.xml)
`);

  const bullets = (xs) => xs.map((x) => `- ${x}`).join("\n");
  write("/llms-full.txt", `# ${NAME}: full site content

> ${summary}

Source: ${SITE}/ · Contact: ${MAIL}

## About

${NAME} is an engineering-first studio founded in Pune by ${founder.name}. Aletheia is Greek for truth: honest timelines, real systems, nothing hidden.

${founder.name}, ${founder.role}: ${founder.bio}

## Services

${DATA.services.map((s) => `### ${s.name}: ${s.headline}
${SITE}/services/${s.slug}/

${s.description}

What’s included:
${bullets(s.features.map((f) => `${f.title}: ${f.description}`))}

How it goes:
${s.process.map((x, i) => `${i + 1}. ${x.title}: ${x.description}`).join("\n")}

Technologies: ${s.technologies.join(", ")}`).join("\n\n")}

## Products

${DATA.products.map((p) => `### ${p.name}: ${p.tagline}
${SITE}/products/${p.slug}/

${p.description}

Features:
${bullets(p.features.map((f) => `${f.title}: ${f.description}`))}

Used for:
${bullets(p.useCases)}

Pricing:
${bullets(p.pricing.map((t) => `${t.tier} (${t.price}): ${t.features.join("; ")}`))}`).join("\n\n")}

## Case studies

${DATA.cases.map((c) => `### ${c.title}
${SITE}/case-studies/${c.slug}/
Client: ${c.client} · Industry: ${c.industry} · Service: ${c.service}

Challenge: ${c.challenge}

Approach:
${bullets(c.approach.map((a) => `${a.phase}: ${a.description}`))}

Solution: ${c.solution}

Results:
${bullets(c.results.map((r) => `${r.value}: ${r.label}`))}

Built with: ${c.techStack.join(", ")}`).join("\n\n")}

## Industries

${DATA.industries.map((i) => `### ${i.name}
${i.description}

What we build:
${bullets(i.solutions)}`).join("\n\n")}

## Questions and answers

${[...DATA.faq.home, ...DATA.faq.contact].map((f) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n")}

## Writing

${posts.map((p) => `### ${p.title}
${SITE}/blog/${p.slug}/
${p.category} · ${p.date} · ${p.author}

${p.content.trim()}`).join("\n\n")}
`);
}

/* ───────────────────────── run ───────────────────────── */
export function build() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  for (const dir of ["css", "js", "assets"]) {
    fs.cpSync(path.join(SRC, dir), path.join(OUT, dir), {
      recursive: true,
      filter: (src) => !/\.(md|txt)$|\.DS_Store$/.test(src) && !/assets\/art\/[^/]+\.png$/.test(src),
    });
  }
  buildHome();
  buildWork();
  buildAbout();
  buildServices();
  buildProducts();
  buildIndustries();
  buildCases();
  buildBlog();
  buildTalks();
  buildCareers();
  buildContact();
  buildLegal();
  buildIndexFiles();
  return { pages: pages.length, out: OUT };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = build();
  console.log(`built ${result.pages} indexable pages → ${path.relative(process.cwd(), result.out) || "."}`);
}
