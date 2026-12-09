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
    l.addEventListener("focus", () => show(i));
    l.addEventListener("click", () => show(i));
  });
  // Hover selects a layer only when the mouse itself moves. While the page
  // scrolls under a resting cursor, the browser reports the pointer entering
  // each layer it passes; reacting to that flicked the selection back and
  // forth as the next section slid over this one.
  let lx = -1, ly = -1;
  addEventListener("pointermove", (e) => {
    const moved = e.clientX !== lx || e.clientY !== ly;
    lx = e.clientX; ly = e.clientY;
    if (!moved || e.pointerType === "touch") return;
    const li = e.target.closest && e.target.closest("#craft .layers li");
    if (li) show(layers.indexOf(li));
  }, { passive: true });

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
