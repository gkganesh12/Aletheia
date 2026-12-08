// "How we build": hover, focus or click a layer to read its principle.
// Also holds "How we work" at its end and dims it as this section covers it.
(() => {
  const sec = document.querySelector("#craft");
  if (!sec) return;
  const layers = [...sec.querySelectorAll(".layers li")];
  const views = [...sec.querySelectorAll(".say article")];
  const show = (i) => {
    layers.forEach((l, n) => l.classList.toggle("on", n === i));
    views.forEach((v, n) => v.classList.toggle("on", n === i));
  };
  layers.forEach((l, i) => {
    l.addEventListener("mouseenter", () => show(i));
    l.addEventListener("focus", () => show(i));
    l.addEventListener("click", () => show(i));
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
