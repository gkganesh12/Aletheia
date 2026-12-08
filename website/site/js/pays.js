// "Where it pays": while the section is pinned, vertical scrolling moves the
// rail of tiles sideways. The section is made exactly as tall as the
// sideways distance, so one pixel down moves the rail one pixel left.
(() => {
  const sec = document.querySelector("#pays");
  if (!sec) return;
  const pin = sec.querySelector(".pin");
  const rail = sec.querySelector(".rail");
  const bar = sec.querySelector(".prog");
  const count = bar.querySelector("span");
  const tiles = rail.children.length;
  const wide = matchMedia("(min-width: 901px)");
  const build = document.querySelector("#build");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let distance = 0;

  // Services sticks once its bottom edge reaches the bottom of the screen;
  // as this section rises over it, it dims and eases back.
  function stick() {
    if (!build || calm) return;
    build.style.setProperty("--stick", `${Math.min(0, innerHeight - build.offsetHeight)}px`);
  }
  function cover() {
    if (!build || calm) return;
    const top = sec.getBoundingClientRect().top;
    const q = Math.min(1, Math.max(0, 1 - top / innerHeight));
    build.style.setProperty("--cover", (q * 0.6).toFixed(3));
  }

  // Hold this section at its bottom edge, like services above it.
  function hold() {
    if (calm) return;
    sec.style.setProperty("--hold", `${Math.min(0, innerHeight - sec.offsetHeight)}px`);
  }

  function measure() {
    stick();
    cover();
    if (!wide.matches) {
      sec.style.height = "";
      rail.style.transform = "";
      hold();
      return;
    }
    const pad = parseFloat(getComputedStyle(pin).paddingLeft);
    distance = Math.max(0, rail.scrollWidth - (pin.clientWidth - pad * 2));
    sec.style.height = `${pin.offsetHeight + distance}px`;
    hold();
    update();
  }

  function update() {
    cover();
    if (!wide.matches) return;
    const p = distance ? Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / distance)) : 0;
    rail.style.transform = `translate3d(${(-p * distance).toFixed(1)}px, 0, 0)`;
    bar.style.setProperty("--p", p.toFixed(4));
    count.textContent = `${String(Math.min(tiles, 1 + Math.floor(p * tiles * 0.999))).padStart(2, "0")} / ${String(tiles).padStart(2, "0")}`;
  }

  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", measure);
  addEventListener("load", measure);
  wide.addEventListener("change", measure);
  measure();
})();
