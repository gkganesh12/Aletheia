/* Quiet motion for every page: cards and section headings fade up once as they come into view. No dependencies. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll('.head, .card, .value, .post, .case__grid > div, .case__phases li, .svrow, .founder, .split__media, .tile, .svlist li, .how__steps li, .bigq, .phero__media');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => {
    if (el.closest('.hs')) return; // the horizontal work reel animates its own cards
    if (el.getBoundingClientRect().top < innerHeight) return; // already on screen: leave it be
    el.classList.add('reveal');
    io.observe(el);
  });
})();

/* Homepage hero: the collage fans out a little as you scroll, and counters run once when the facts row appears. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stage = document.querySelector('.ph__stage');
  if (stage) {
    let raf = 0;
    const set = () => { raf = 0; stage.style.setProperty('--p', Math.min(1, Math.max(0, scrollY / 650)).toFixed(3)); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(set); }, { passive: true });
    set();
  }
  const nums = document.querySelectorAll('[data-count]');
  if (!nums.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, pre = el.dataset.pre || '', post = el.dataset.post || '', t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 1100), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
      el.textContent = pre + v + post;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  nums.forEach((n) => io.observe(n));
})();
