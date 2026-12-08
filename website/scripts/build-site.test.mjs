// Checks the generated site: every page is complete for search engines and every internal link lands somewhere.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { build, INDEXNOW_KEY } from "./build-site.mjs";

const { out } = build();
const htmlFiles = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".html")) htmlFiles.push(full);
  }
})(out);
const pages = htmlFiles.filter((f) => !f.endsWith("404.html"));
const rel = (f) => path.relative(out, f);

const exists = (url) => {
  const clean = url.split("#")[0].split("?")[0];
  if (clean === "" || clean === "/") return true;
  const file = path.join(out, clean);
  return fs.existsSync(file) || fs.existsSync(path.join(file, "index.html"));
};

const SERVICES = ["ai-assistants", "ai-agents", "ai-product-engineering", "mvp-prototyping", "full-stack-development", "data-engineering-ml", "security-audits"];

test("builds the homepage, About, legal pages and every service page, all in the sitemap", () => {
  const sitemap = fs.readFileSync(path.join(out, "sitemap.xml"), "utf8");
  for (const route of ["/", "/about/", "/privacy/", "/terms/", ...SERVICES.map((s) => `/services/${s}/`)]) {
    assert.ok(exists(route), `missing page ${route}`);
    assert.ok(sitemap.includes(`<loc>https://aletheiaai.tech${route}</loc>`), `sitemap is missing ${route}`);
  }
  assert.ok(!sitemap.includes("/404"), "404 page must not be in the sitemap");
});

test("no page is left marked noindex, and design options pages are not published", () => {
  for (const file of pages) assert.doesNotMatch(fs.readFileSync(file, "utf8"), /<meta name="robots" content="noindex/, `${rel(file)} is noindex`);
  for (const f of ["heroes.html", "navs.html", "promise2.html", "hero.html", "brand.html"]) assert.ok(!fs.existsSync(path.join(out, f)), `${f} should not be published`);
});

test("every page has one h1, a unique title, a description, a canonical URL and valid structured data", () => {
  const titles = new Map();
  for (const file of pages) {
    const html = fs.readFileSync(file, "utf8");
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${rel(file)}: expected exactly one h1`);
    const title = /<title>([^<]+)<\/title>/.exec(html)?.[1];
    assert.ok(title && title.length > 10 && title.length <= 62, `${rel(file)}: title "${title}"`);
    assert.ok(!titles.has(title), `${rel(file)}: duplicate title with ${titles.get(title)}`);
    titles.set(title, rel(file));
    assert.equal((html.match(/<title>/g) || []).length, 1, `${rel(file)}: more than one title`);
    const desc = /<meta name="description" content="([^"]+)"/.exec(html)?.[1];
    assert.ok(desc && desc.length >= 30 && desc.length <= 170, `${rel(file)}: description length ${desc?.length}`);
    assert.match(html, /<link rel="canonical" href="https:\/\/aletheiaai\.tech\/([^"]*\/)?">/, `${rel(file)}: missing canonical`);
    assert.match(html, /property="og:image" content="https:\/\/aletheiaai\.tech\/assets\/og\.png"/, `${rel(file)}: missing og:image`);
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
  }
  assert.ok(exists("/assets/og.png"), "share image is missing");
});

test("no link still points at a source file name, and internal page links end in a slash", () => {
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(html, /(?:href|src)="(?!https?:)[^"]*\.html/, `${rel(file)}: link to a .html file`);
    for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
      const href = m[1];
      if (href === "/" || /\.[a-z0-9]+$/i.test(href)) continue;
      assert.ok(href.endsWith("/"), `${rel(file)}: link without trailing slash ${href}`);
    }
  }
  for (const f of fs.readdirSync(path.join(out, "js"))) {
    assert.doesNotMatch(fs.readFileSync(path.join(out, "js", f), "utf8"), /href="[a-z-]+\.html/, `js/${f}: link to a .html file`);
  }
});

test("every internal link and local asset resolves", () => {
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    for (const m of html.matchAll(/(?:href|src|poster)="(\/[^"]*)"/g)) assert.ok(exists(m[1]), `${rel(file)}: broken link ${m[1]}`);
  }
});

test("every homepage service card opens its service page", () => {
  const home = fs.readFileSync(path.join(out, "index.html"), "utf8");
  for (const s of SERVICES) assert.match(home, new RegExp(`<a class="card[^"]*" href="/services/${s}/"`), `homepage card for ${s}`);
});

test("every image has alt text", () => {
  for (const file of htmlFiles) {
    for (const m of fs.readFileSync(file, "utf8").matchAll(/<img\b[^>]*>/g)) assert.match(m[0], /\salt="/, `${rel(file)}: image without alt ${m[0].slice(0, 80)}`);
  }
});

test("robots.txt, llms.txt, llms-full.txt and the IndexNow key are published", () => {
  const robots = fs.readFileSync(path.join(out, "robots.txt"), "utf8");
  assert.match(robots, /^User-agent: \*\nAllow: \/$/m);
  assert.match(robots, /^Sitemap: https:\/\/aletheiaai\.tech\/sitemap\.xml$/m);
  assert.ok(!/^Disallow: \/\s*$/m.test(robots), "robots.txt must not block the site");
  for (const bot of ["OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) assert.ok(robots.includes(`User-agent: ${bot}`), `robots.txt does not name ${bot}`);

  const llms = fs.readFileSync(path.join(out, "llms.txt"), "utf8");
  assert.match(llms, /^# Aletheia AI\n\n> /);
  for (const m of llms.matchAll(/\]\(https:\/\/aletheiaai\.tech(\/[^)]*)\)/g)) assert.ok(exists(m[1]), `llms.txt links to a missing page ${m[1]}`);

  const full = fs.readFileSync(path.join(out, "llms-full.txt"), "utf8");
  for (const s of SERVICES) assert.ok(full.includes(`/services/${s}/`), `llms-full.txt is missing ${s}`);
  assert.ok(!/<[a-z][^>]*>/i.test(full), "llms-full.txt should be plain text, not HTML");

  assert.equal(fs.readFileSync(path.join(out, `${INDEXNOW_KEY}.txt`), "utf8"), INDEXNOW_KEY);
});

test("the homepage sends old addresses on, and the not-found page retries a missing slash", () => {
  const home = fs.readFileSync(path.join(out, "index.html"), "utf8");
  assert.match(home, /"\/contact\/":"\/#book"/);
  assert.match(home, /location\.replace\(m\[p\]\|\|"\/404\.html"\)/);
  const html = fs.readFileSync(path.join(out, "404.html"), "utf8");
  assert.match(html, /location\.replace\(p\+"\/"/);
  assert.match(html, /<meta name="robots" content="noindex/);
});
