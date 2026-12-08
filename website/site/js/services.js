// Services options page: the small interactions for each option.

// Reveal on scroll (03, 07).
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
  { threshold: 0.15 }
);
document.querySelectorAll(".rv").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 70}ms`;
  io.observe(el);
});

// 01: the row's photo follows the cursor.
document.querySelectorAll(".s1").forEach((sec) => {
  const fig = sec.querySelector(".float");
  const img = fig.querySelector("img");
  const rows = sec.querySelector(".rows");
  rows.addEventListener("mousemove", (e) => {
    const r = sec.getBoundingClientRect();
    fig.style.left = `${e.clientX - r.left + 28}px`;
    fig.style.top = `${e.clientY - r.top}px`;
  });
  rows.querySelectorAll("li").forEach((li) =>
    li.addEventListener("mouseenter", () => {
      img.src = li.dataset.img;
      fig.classList.add("on");
    })
  );
  rows.addEventListener("mouseleave", () => fig.classList.remove("on"));
});

// 02: glow follows the cursor inside each card.
document.querySelectorAll(".s2 .card").forEach((card) =>
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--x", `${e.clientX - r.left}px`);
    card.style.setProperty("--y", `${e.clientY - r.top}px`);
  })
);

// 04: tabs rotate every 5 s; hovering pauses, clicking jumps.
document.querySelectorAll("[data-tabs]").forEach((wrap) => {
  const buttons = [...wrap.querySelectorAll(".tabs button")];
  const panes = [...wrap.querySelectorAll(".pane")];
  let current = 0;
  let timer;
  const show = (i) => {
    current = i;
    buttons.forEach((b, n) => b.classList.toggle("on", n === i));
    panes.forEach((p, n) => p.classList.toggle("on", n === i));
    const bar = buttons[i].querySelector(".bar-p");
    bar.style.animation = "none";
    void bar.offsetWidth;
    bar.style.animation = "";
  };
  const start = () => {
    clearInterval(timer);
    timer = setInterval(() => show((current + 1) % buttons.length), 5000);
  };
  buttons.forEach((b, i) => b.addEventListener("click", () => (show(i), start())));
  wrap.addEventListener("mouseenter", () => (clearInterval(timer), wrap.classList.add("hold")));
  wrap.addEventListener("mouseleave", () => (wrap.classList.remove("hold"), start()));
  start();
});

// 05: arrows and drag to scroll.
document.querySelectorAll(".s5").forEach((sec) => {
  const track = sec.querySelector(".track");
  const step = () => track.querySelector("li").offsetWidth + 16;
  sec.querySelector(".prev").addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
  sec.querySelector(".next").addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  let down = false, startX = 0, startLeft = 0, moved = false;
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
    track.classList.add("drag");
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    if (Math.abs(e.clientX - startX) > 4) moved = true;
    track.scrollLeft = startLeft - (e.clientX - startX);
  });
  window.addEventListener("pointerup", () => {
    if (!down) return;
    down = false;
    track.classList.remove("drag");
  });
  track.addEventListener("click", (e) => moved && e.preventDefault(), true);
});

// 06: hover or focus a strip to open it.
document.querySelectorAll(".s6 .panels").forEach((list) => {
  const items = [...list.children];
  const open = (li) => items.forEach((x) => x.classList.toggle("on", x === li));
  items.forEach((li) => {
    li.addEventListener("mouseenter", () => open(li));
    li.addEventListener("focus", () => open(li));
    li.addEventListener("click", () => open(li));
  });
});

// Links on this options page go nowhere.
document.querySelectorAll('.sv a[href="#"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));
