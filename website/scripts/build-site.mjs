// Builds the Aletheia AI website into website/dist as plain HTML with clean URLs.
//
//   node scripts/build-site.mjs
//
// The pages in website/site are written by hand (index.html, about.html, privacy.html, terms.html,
// services/*.html) and link to each other by file name, so they also open straight from the folder.
// This build gives each one its clean address (/about/, /services/ai-agents/), makes every link and
// asset path absolute, adds the search metadata, and writes the 404 page, sitemap, robots.txt,
// llms.txt and the IndexNow key. No dependencies.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "site");
const OUT = path.join(ROOT, "dist");
const STAMPS_FILE = path.join(SRC, "lastmod.json");

const SITE = "https://aletheiaai.tech";
const NAME = "Aletheia AI";
const MAIL = "support@aletheiaai.tech";
const TODAY = new Date().toISOString().slice(0, 10);
const SOCIAL = [
  "https://www.linkedin.com/company/aletheiaaitech",
  "https://www.instagram.com/getaletheiaai/",
  "https://x.com/ai_aletheia",
  "https://github.com/Aletheia-Ai-tech",
];
const OG_IMAGE = `${SITE}/assets/og.png`;

// Search engine ownership tokens. Verifying by DNS needs nothing here; to verify with a tag instead,
// paste the token the console gives you and rebuild.
const VERIFY = { google: "", bing: "" };
// IndexNow: Bing, Yandex, Naver and Seznam fetch /<key>.txt to confirm URL submissions really come from this site.
export const INDEXNOW_KEY = "077c367aeb370bc6d382f00d1e3c0450";
export { SITE };

// Pages that get a clean address. Titles and descriptions come from each page's own <title> and
// <meta name="description"> unless set here.
const PAGES = [
  {
    file: "index.html", url: "/", priority: 1.0,
    title: "Aletheia AI | AI assistants, agents and AI products",
    desc: "Aletheia AI builds AI assistants, agents and AI features on your own data, and runs them for you. An applied AI company in Pune, India, working with teams anywhere.",
  },
  { file: "about.html", url: "/about/", priority: 0.8 },
  { file: "privacy.html", url: "/privacy/", priority: 0.3 },
  { file: "terms.html", url: "/terms/", priority: 0.3 },
];
for (const f of fs.readdirSync(path.join(SRC, "services")).filter((f) => f.endsWith(".html")).sort()) {
  PAGES.push({ file: `services/${f}`, url: `/services/${f.replace(/\.html$/, "")}/`, priority: 0.9, service: true });
}

const e = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const text = (s) => String(s).replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&[a-z]+;/g, "").replace(/\s+/g, " ").trim();
const hash = (buf) => crypto.createHash("sha1").update(buf).digest("hex").slice(0, 8);

// A source file name (relative to site/) → its public address.
function route(rel) {
  if (rel === "index.html" || rel === "hero.html") return "/";
  const page = PAGES.find((p) => p.file === rel);
  if (page) return page.url;
  return null;
}

// Makes every local link and asset path absolute. Stylesheets and scripts get a version stamp so a
// deploy is never served stale from a cache.
function rewrite(html, from) {
  return html.replace(/\b(href|src|poster)="([^"]*)"/g, (all, attr, ref) => {
    if (!ref || /^(https?:|mailto:|tel:|data:|#|\/)/.test(ref)) return all;
    const [, p, suffix = ""] = /^([^#?]*)(.*)$/.exec(ref);
    const rel = path.posix.normalize(path.posix.join(path.posix.dirname(from), p));
    if (rel.endsWith(".html")) {
      const r = route(rel);
      if (!r) throw new Error(`${from}: link to a page that is not built: ${ref}`);
      return `${attr}="${r}${suffix}"`;
    }
    const file = path.join(SRC, rel);
    if (!fs.existsSync(file)) throw new Error(`${from}: missing file ${ref}`);
    const v = /\.(css|js)$/.test(rel) ? `?v=${hash(fs.readFileSync(file))}` : "";
    return `${attr}="/${rel}${v}${suffix}"`;
  });
}

const ORG = {
  "@type": "Organization", "@id": `${SITE}/#org`, name: NAME, url: `${SITE}/`, email: MAIL,
  logo: `${SITE}/assets/favicon.svg`, sameAs: SOCIAL,
  address: { "@type": "PostalAddress", addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
  founder: { "@type": "Person", "@id": `${SITE}/about/#founder`, name: "Ganesh Khetawat", jobTitle: "Founder & CEO", url: `${SITE}/about/` },
};

function jsonLd(p) {
  const graph = [];
  if (p.url === "/") graph.push(ORG, { "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: NAME, publisher: { "@id": `${SITE}/#org` } });
  if (p.url === "/about/") graph.push({ "@type": "AboutPage", url: `${SITE}/about/`, name: p.title, about: { "@id": `${SITE}/#org` } }, { ...ORG.founder, worksFor: { "@id": `${SITE}/#org` } });
  if (p.service) {
    graph.push(
      { "@type": "Service", name: p.name, description: p.desc, url: `${SITE}${p.url}`, provider: { "@type": "Organization", "@id": `${SITE}/#org`, name: NAME, url: `${SITE}/` }, areaServed: "Worldwide" },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Services", item: `${SITE}/#build` },
        { "@type": "ListItem", position: 3, name: p.name, item: `${SITE}${p.url}` },
      ] },
    );
  }
  return graph.length ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>` : "";
}

function headTags(p) {
  const url = `${SITE}${p.url}`;
  return [
    `<meta name="robots" content="${p.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}">`,
    `<title>${e(p.title)}</title>`,
    `<meta name="description" content="${e(p.desc)}">`,
    p.noindex ? "" : `<link rel="canonical" href="${url}">`,
    `<meta name="theme-color" content="#0c0c0d">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${NAME}">`,
    `<meta property="og:title" content="${e(p.title)}">`,
    `<meta property="og:description" content="${e(p.desc)}">`,
    p.noindex ? "" : `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${OG_IMAGE}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:site" content="@ai_aletheia">`,
    VERIFY.google ? `<meta name="google-site-verification" content="${VERIFY.google}">` : "",
    VERIFY.bing ? `<meta name="msvalidate.01" content="${VERIFY.bing}">` : "",
    jsonLd(p),
  ].filter(Boolean).join("\n  ");
}

// Replaces the page's own robots/title/description with the full set of search tags.
function finish(html, p) {
  html = html
    .replace(/\s*<meta name="robots"[^>]*>/, "")
    .replace(/\s*<title>[\s\S]*?<\/title>/, "")
    .replace(/\s*<meta name="description"[^>]*>/, "");
  return html.replace(/(<meta name="viewport"[^>]*>)/, `$1\n  ${headTags(p)}`);
}

// The host answers every unknown address with the homepage, so the homepage checks where it is:
// old addresses go to their new page, a missing trailing slash is added, anything else gets the 404 page.
const MOVED = {
  "/services/": "/#build",
  "/services/ai-products/": "/services/ai-product-engineering/",
  "/services/mvp-development/": "/services/mvp-prototyping/",
  "/services/full-stack/": "/services/full-stack-development/",
  "/services/cybersecurity/": "/services/security-audits/",
  "/services/data-ml/": "/services/data-engineering-ml/",
  "/contact/": "/#book",
  "/careers/": "/about/",
  "/cookies/": "/privacy/#cookies",
};
const HOME_GUARD = `<script>(function(){var p=location.pathname,m=${JSON.stringify(MOVED)};if(p==="/"||p==="/index.html")return;if(p.slice(-1)!=="/"&&!/\\.[a-z0-9]+$/i.test(p)){location.replace(p+"/"+location.search+location.hash);return;}location.replace(m[p]||"/404.html");})();</script>`;
const SLASH_GUARD = `<script>(function(){var p=location.pathname;if(p.slice(-1)!=="/"&&!/\\.[a-z0-9]+$/i.test(p))location.replace(p+"/"+location.search+location.hash);})();</script>`;

function write(url, content) {
  const file = path.join(OUT, url.endsWith("/") ? `${url}index.html` : url);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

// Sitemap dates move only when a page's content changes.
const stamps = fs.existsSync(STAMPS_FILE) ? JSON.parse(fs.readFileSync(STAMPS_FILE, "utf8")) : {};
function stamp(url, content) {
  const fp = hash(content);
  if (stamps[url]?.fp !== fp) stamps[url] = { fp, date: TODAY };
  return stamps[url].date;
}

function buildPages() {
  for (const p of PAGES) {
    const src = fs.readFileSync(path.join(SRC, p.file), "utf8");
    p.title ??= text(/<title>([\s\S]*?)<\/title>/.exec(src)?.[1] || NAME);
    p.desc ??= /<meta name="description" content="([^"]*)"/.exec(src)?.[1] || "";
    p.desc = text(p.desc);
    p.name = text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(src)?.[1] || p.title);
    if (p.service) p.name = p.title.replace(/ — Aletheia AI$/, "").replace(/ \| Aletheia AI$/, "");
    p.main = text(/<main>([\s\S]*?)<\/main>/.exec(src)?.[1] || "");
    p.lastmod = stamp(p.url, src);
    let html = finish(rewrite(src, p.file), p);
    if (p.url === "/") html = html.replace("<head>", `<head>\n  ${HOME_GUARD}`);
    write(p.url, html);
  }
}

// The not-found page reuses the About page's frame: same nav, footer, booking and cookie notice.
function build404() {
  const about = fs.readFileSync(path.join(SRC, "about.html"), "utf8");
  const hero = `<main>
<section class="pg ab-hero" data-theme="ink" style="--z:1">
  <div class="inner">
    <p class="eb">404</p>
    <h1 data-rise>Nothing here.<br>Nothing hidden, either.</h1>
    <div class="cols4">
      <ul class="meta" data-rise style="--d:120ms"><li><span>Start at</span><a href="index.html">The homepage</a></li><li><span>Or read</span><a href="about.html">About us</a></li><li><span>Or</span><a href="#book" data-book>Book a call</a></li></ul>
      <p class="lede" data-rise style="--d:200ms">That page doesn't exist, or it moved when the site was rebuilt.</p>
    </div>
  </div>
</section>
</main>`;
  const html = about.replace(/<main>[\s\S]*<\/main>/, hero).replace('class="pg-about"', 'class="pg-about pg-404"').replace(' aria-current=page', "");
  const p = { url: "/404.html", title: "Page not found | Aletheia AI", desc: "That page doesn't exist or has moved.", noindex: true };
  write("/404.html", finish(rewrite(html, "about.html"), p).replace("<head>", `<head>\n  ${SLASH_GUARD}`));
}

function copyAssets() {
  for (const dir of ["css", "assets", "vendor"]) {
    fs.cpSync(path.join(SRC, dir), path.join(OUT, dir), { recursive: true, filter: (f) => !/\.DS_Store$|\.md$/.test(f) });
  }
  // Scripts: the cookie notice links to the privacy page by file name; give it the real address.
  fs.mkdirSync(path.join(OUT, "js"), { recursive: true });
  for (const f of fs.readdirSync(path.join(SRC, "js"))) {
    const js = fs.readFileSync(path.join(SRC, "js", f), "utf8").replaceAll('href="privacy.html#cookies"', 'href="/privacy/#cookies"');
    fs.writeFileSync(path.join(OUT, "js", f), js);
  }
}

function buildIndexFiles() {
  const indexable = PAGES.filter((p) => !p.noindex);
  write("/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((p) => `  <url><loc>${SITE}${p.url}</loc><lastmod>${p.lastmod}</lastmod><priority>${p.priority.toFixed(1)}</priority></url>`).join("\n")}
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

  const home = PAGES[0];
  const services = PAGES.filter((p) => p.service);
  write("/llms.txt", `# ${NAME}

> ${home.desc}

- Founder: Ganesh Khetawat (Founder & CEO)
- Location: Pune, Maharashtra, India. Works with clients remotely, worldwide
- Contact: ${MAIL}, or book a call at ${SITE}/#book
- Full text of every page in one file: ${SITE}/llms-full.txt

## Services
${services.map((s) => `- [${s.name}](${SITE}${s.url}): ${s.desc}`).join("\n")}

## Company
- [About](${SITE}/about/): who we are and who you will work with
- [Privacy](${SITE}/privacy/)
- [Terms of service](${SITE}/terms/)

## Optional
- [Full site content](${SITE}/llms-full.txt)
- [Sitemap](${SITE}/sitemap.xml)
`);
  write("/llms-full.txt", `# ${NAME}: full site content

> ${home.desc}

Source: ${SITE}/ · Contact: ${MAIL}

${indexable.map((p) => `## ${p.title}\n\n${SITE}${p.url}\n\n${p.main}`).join("\n\n")}
`);
}

export function build() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  copyAssets();
  buildPages();
  build404();
  buildIndexFiles();
  return { pages: PAGES.length, out: OUT };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = build();
  console.log(`built ${result.pages} indexable pages → ${path.relative(process.cwd(), result.out) || "."}`);
}
