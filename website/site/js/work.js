// "How we work": the road. It runs along the middle of each stage's bar and
// curves down to the next one. Scrolling draws it; each bar fills behind the
// road and its stage lights up as the road reaches it.
(() => {
  const chart = document.querySelector("[data-road]");
  if (!chart) return;
  const svg = chart.querySelector(".road");
  const bg = svg.querySelector(".bg");
  const fg = svg.querySelector(".fg");
  const rows = [...chart.querySelectorAll("ol > li")];
  const wide = matchMedia("(min-width: 901px)");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let total = 0;
  let marks = []; // for each bar: [length where it starts, length where it ends]

  function build() {
    const c = chart.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${c.width} ${c.height}`);
    const bars = rows.map((li) => {
      const r = li.querySelector(".barx").getBoundingClientRect();
      return { x1: r.left - c.left, x2: r.right - c.left, y: r.top - c.top + r.height / 2 };
    });
    // Assemble the path piece by piece, measuring the length at each bar.
    let d = "";
    marks = [];
    const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
    svg.appendChild(probe);
    const len = (str) => (probe.setAttribute("d", str), probe.getTotalLength());
    bars.forEach((b, i) => {
      if (i === 0) d = `M ${b.x1} ${b.y}`;
      else {
        const a = bars[i - 1];
        const k = Math.min(60, (b.y - a.y) * 0.45);
        d += ` C ${a.x2 + k} ${a.y}, ${b.x1 - k} ${b.y}, ${b.x1} ${b.y}`;
      }
      const start = len(d);
      d += ` L ${b.x2} ${b.y}`;
      marks.push([start, len(d)]);
    });
    probe.remove();
    total = len(d) || 1;
    bg.setAttribute("d", d);
    fg.setAttribute("d", d);
    fg.style.strokeDasharray = `${total} ${total}`;
  }

  function apply(drawn) {
    fg.style.strokeDashoffset = String(total - drawn);
    rows.forEach((li, i) => {
      const [s, e] = marks[i] || [0, 1];
      const f = Math.min(1, Math.max(0, (drawn - s) / (e - s)));
      li.style.setProperty("--f", f.toFixed(3));
      li.classList.toggle("on", drawn >= s - 2);
      li.classList.toggle("full", f > 0.35);
    });
  }

  // "Where it pays" dims and eases back as this section covers it.
  const section = chart.closest("section");
  const prev = section.previousElementSibling;
  function cover() {
    if (!prev || calm) return;
    const top = section.getBoundingClientRect().top;
    const q = Math.min(1, Math.max(0, 1 - top / innerHeight));
    prev.style.setProperty("--cover", (q * 0.6).toFixed(3));
  }

  function update() {
    cover();
    if (!wide.matches || calm) return;
    const r = chart.getBoundingClientRect();
    // Starts when the chart's top passes 80% of the screen. Ends when its
    // bottom passes 70%, or earlier if the section is held in place before
    // the chart gets that high, so the last stage always fills in full.
    const start = innerHeight * 0.8;
    const below = section.getBoundingClientRect().bottom - r.bottom;
    const end = Math.max(innerHeight * 0.7, innerHeight - below + 40);
    const p = Math.min(1, Math.max(0, (start - r.top) / (r.height + start - end)));
    apply(p * total);
  }

  function setup() {
    if (calm) {
      rows.forEach((li) => (li.classList.add("on", "full"), li.style.setProperty("--f", "1")));
      return;
    }
    if (wide.matches) {
      build();
      update();
    } else {
      // Phones: each row fills once as it arrives.
      rows.forEach((li) => li.style.setProperty("--f", "0"));
      const io = new IntersectionObserver((entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting || wide.matches) return;
          e.target.classList.add("on", "full");
          e.target.style.setProperty("--f", "1");
          io.unobserve(e.target);
        }), { threshold: 0.4 });
      rows.forEach((li) => io.observe(li));
    }
  }

  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", setup);
  addEventListener("load", setup);
  document.fonts && document.fonts.ready.then(setup);
  setup();
})();
