// About, Privacy and Terms: smooth scrolling, the hold-and-cover joins
// between sections, reveal on scroll, the solid nav and the legal contents.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;
  if (!calm && window.Lenis) {
    document.documentElement.style.scrollBehavior = "auto";
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, autoRaf: true });
    window.lenis = lenis;
  }
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    a.addEventListener("click", (e) => {
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(t, { offset: -90, duration: 1.2 });
      else t.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    });
  });

  // Each section holds at its bottom edge and dims while the next slides over it.
  const secs = [...document.querySelectorAll("main > .pg")];
  const pairs = calm ? [] : secs.slice(1).map((next, i) => (secs[i].classList.add("held"), [secs[i], next]));
  const hold = () => pairs.forEach(([p]) => p.style.setProperty("--hold", `${Math.min(0, innerHeight - p.offsetHeight)}px`));

  const nav = document.querySelector(".pg-nav");
  const toc = [...document.querySelectorAll(".toc a")];
  function frame() {
    pairs.forEach(([p, n]) => {
      const q = Math.min(1, Math.max(0, 1 - n.getBoundingClientRect().top / innerHeight));
      p.style.setProperty("--cover", (q * 0.6).toFixed(3));
    });
    nav?.classList.toggle("solid", scrollY > 40);
    if (toc.length) {
      let on = toc[0];
      for (const a of toc) if (document.querySelector(a.getAttribute("href")).getBoundingClientRect().top < innerHeight * 0.35) on = a;
      toc.forEach((a) => a.classList.toggle("on", a === on));
    }
  }
  addEventListener("scroll", frame, { passive: true });
  addEventListener("resize", () => (hold(), frame()));
  addEventListener("load", () => (hold(), frame()));
  hold();
  frame();

  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { threshold: 0.15 });
  document.querySelectorAll("[data-rise], .ab-word").forEach((el) => {
    // Whatever is already on screen when the page opens shows straight away; the rest rises on scroll.
    if (el.getBoundingClientRect().top < innerHeight * 0.92) requestAnimationFrame(() => el.classList.add("in"));
    else io.observe(el);
  });
})();
