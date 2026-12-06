/* Quiet motion for every page: cards and section headings fade up once as they come into view. No dependencies. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll('.head, .card, .value, .post, .case__grid > div, .case__phases li, .svrow, .founder, .split__media');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return; // already on screen: leave it be
    el.classList.add('reveal');
    io.observe(el);
  });
})();
