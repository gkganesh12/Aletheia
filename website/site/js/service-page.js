// Service pages: the example in the hero plays once when the page opens.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dm = document.querySelector("[data-demo]");
  if (!dm) return;
  const kind = dm.dataset.demo;
  const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));

  async function play() {
    if (kind === "chat" || kind === "log") {
      const items = [...dm.querySelectorAll(".dm-body > *")];
      items.forEach((el) => el.setAttribute("data-step", ""));
      await wait(500);
      for (const el of items) { el.classList.add("on"); await wait(kind === "chat" ? (el.classList.contains("q") ? 650 : 900) : 520); }
    }
    if (kind === "prod") {
      const btn = dm.querySelector(".pr-btn"), out = dm.querySelector(".pr-out");
      out.setAttribute("data-step", "");
      await wait(1100);
      btn.classList.add("pressed");
      await wait(500);
      out.classList.add("on");
    }
    if (kind === "weeks") {
      await wait(400);
      for (const li of dm.querySelectorAll("li")) { li.classList.add("on"); await wait(380); }
    }
    if (kind === "chart") { await wait(300); dm.classList.add("go"); }
  }
  addEventListener("load", play, { once: true });
})();
