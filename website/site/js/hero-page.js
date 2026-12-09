// hero.html: smooth scrolling (Lenis), parallax, the nav entrance and the
// services reveal. Everything still works, without motion, for visitors who
// ask for reduced motion.
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wide = matchMedia("(min-width: 901px)");

// While the page scrolls, things slide under a resting cursor and the browser
// treats that as hovering them: cards lift, the closing button turns dark,
// "How we build" switches layers. html.scrolling turns hover off until the
// scroll pauses (css/polish.css).
(() => {
  const root = document.documentElement;
  let idle;
  addEventListener("scroll", () => {
    root.classList.add("scrolling");
    clearTimeout(idle);
    idle = setTimeout(() => root.classList.remove("scrolling"), 180);
  }, { passive: true });
})();

// Hero headline: split into words so they can rise one after another, then
// one light sweep passes across it (css/hero-intro.css).
(() => {
  const h1 = document.querySelector(".full h1");
  if (!h1 || calm) return;
  let n = 0;
  [...h1.childNodes].forEach((node) => {
    if (node.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) return frag.append(part);
      const w = document.createElement("span");
      w.className = "w";
      w.style.setProperty("--n", n++);
      w.textContent = part;
      frag.append(w);
    });
    node.replaceWith(frag);
  });
  document.documentElement.classList.add("intro");
  const last = h1.querySelectorAll(".w")[n - 1];
  last?.addEventListener("animationend", () => setTimeout(() => {
    h1.classList.add("shine");
    setTimeout(() => h1.classList.remove("shine"), 1700);
  }, 250), { once: true });
})();

// Nav entrance: logo letters rise, links slide in from both sides.
requestAnimationFrame(() => document.querySelector(".nv").classList.add("go"));

// ---------- Smooth scrolling ----------
let lenis = null;
if (!calm && window.Lenis) {
  document.documentElement.style.scrollBehavior = "auto";
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, autoRaf: true });
  window.lenis = lenis; // the booking dialog pauses it while open
}

// In-page links (nav) glide to their section.
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  const id = a.getAttribute("href");
  if (id.length < 2) return;
  a.addEventListener("click", (e) => {
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  });
});

// ---------- Parallax ----------
// Hero: content lifts and fades, the video sinks and grows as the services
// section slides up over it.
const hero = document.querySelector(".full");
const copy = hero.querySelector(".hero");
const video = hero.querySelector("video");

// Elements with data-speed drift relative to the middle of the screen.
// A positive speed makes them lag behind the scroll. The CSS `translate`
// property is used so it never fights the reveal and hover transforms.
const layers = [...document.querySelectorAll("[data-speed]")].map((el) => ({ el, speed: parseFloat(el.dataset.speed), mid: 0, wideOnly: el.hasAttribute("data-wide-only") }));

// Services sticks while the next section covers it (see pays.js): measure
// it unstuck, and freeze its layers once it stops moving.
const build = document.querySelector("#build");
const next = build && build.nextElementSibling;
function measure() {
  if (build) build.style.position = "relative";
  layers.forEach((l) => {
    l.el.style.translate = "";
    const r = l.el.getBoundingClientRect();
    l.mid = r.top + scrollY + r.height / 2;
    l.held = build && build.contains(l.el);
  });
  if (build) build.style.position = "";
}

function frame() {
  const y = scrollY;
  const vh = innerHeight;
  const p = Math.min(1, Math.max(0, y / hero.offsetHeight));
  copy.style.opacity = String(1 - p * 1.6);
  copy.style.transform = `translateY(${p * -90}px) scale(${1 - p * 0.04})`;
  video.style.transform = `translateY(${p * 18}%) scale(${1.06 + p * 0.08})`;

  const centre = y + vh / 2;
  const heldAt = next ? next.offsetTop - vh / 2 : Infinity;
  layers.forEach((l) => {
    if (l.wideOnly && !wide.matches) return void (l.el.style.translate = "");
    const c = l.held ? Math.min(centre, heldAt) : centre;
    const off = (l.mid - c) * l.speed;
    if (Math.abs(l.mid - c) > vh * 1.6) return;
    l.el.style.translate = `0 ${off.toFixed(1)}px`;
  });
}

if (!calm) {
  measure();
  frame();
  if (lenis) lenis.on("scroll", frame);
  else addEventListener("scroll", () => requestAnimationFrame(frame), { passive: true });
  addEventListener("resize", () => (measure(), frame()));
  addEventListener("load", () => (measure(), frame()));
}

// ---------- Services rise in as they reach the screen ----------
const rise = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      setTimeout(() => (e.target.style.transitionDelay = ""), 1400);
      rise.unobserve(e.target);
    }),
  { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
);
document.querySelectorAll(".sv .head, .sv .bento > .card").forEach((el, i) => {
  if (el.classList.contains("card")) el.style.transitionDelay = `${(i % 4) * 90}ms`;
  rise.observe(el);
});


// ---------- Service pages open fast: start loading on hover or touch ----------
(() => {
  const done = new Set();
  const warm = (e) => {
    const a = e.target.closest?.('a[href*="services/"]');
    if (!a || done.has(a.href)) return;
    done.add(a.href);
    const l = document.createElement("link");
    l.rel = "prefetch";
    l.href = a.href;
    document.head.append(l);
  };
  document.addEventListener("pointerover", warm, { passive: true });
  document.addEventListener("touchstart", warm, { passive: true });
  document.addEventListener("focusin", warm);
})();
