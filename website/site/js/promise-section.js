// "Our promise" (the signed pledge): it plays once when it arrives. Also holds "How we build" and dims it as this
// section slides over it.
(() => {
  const sec = document.querySelector("#promise");
  if (!sec) return;

  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
    { threshold: 0.25 }
  );
  const entry = sec.querySelector("[data-entry]");
  if (entry) io.observe(entry);
  sec.querySelectorAll("[data-rows] li").forEach((li, i) => {
    li.style.transitionDelay = `${i * 120}ms`;
    io.observe(li);
    li.addEventListener("transitionend", () => (li.style.transitionDelay = ""), { once: true });
  });

  const prev = sec.previousElementSibling;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prev || calm) return;
  const hold = () => prev.style.setProperty("--hold", `${Math.min(0, innerHeight - prev.offsetHeight)}px`);
  const cover = () => {
    const q = Math.min(1, Math.max(0, 1 - sec.getBoundingClientRect().top / innerHeight));
    prev.style.setProperty("--cover", (q * 0.6).toFixed(3));
  };
  addEventListener("scroll", cover, { passive: true });
  addEventListener("resize", () => (hold(), cover()));
  addEventListener("load", () => (hold(), cover()));
  hold();
  cover();
})();
