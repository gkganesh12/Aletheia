// Closing call to action: the big button leans toward the cursor. Also
// holds "Our promise" and dims it as this section slides over it.
(() => {
  const sec = document.querySelector("#contact");
  if (!sec) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const ball = sec.querySelector(".ball");

  if (fine && !calm) {
    sec.addEventListener("mousemove", (e) => {
      const r = ball.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const pull = Math.max(0, 1 - Math.hypot(dx, dy) / 420);
      ball.style.transform = `translate(${dx * pull * 0.35}px, ${dy * pull * 0.35}px) scale(${1 + pull * 0.06})`;
    });
    sec.addEventListener("mouseleave", () => (ball.style.transform = ""));
  }

  const prev = sec.previousElementSibling;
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
