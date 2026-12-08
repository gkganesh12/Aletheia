/* Homepage "Selected work": on wide screens the section pins and the project cards travel sideways as you scroll
   (GSAP ScrollTrigger, scrubbed). On phones, or with reduced motion, it stays a native swipeable row. */
(() => {
  const sec = document.querySelector('.hs');
  if (!sec) return;
  const track = sec.querySelector('.hs__track');
  const view = sec.querySelector('.hs__view');
  const bar = sec.querySelector('.hs__bar i');
  const num = sec.querySelector('[data-hs-n]');
  const cards = [...track.querySelectorAll('.hs__card')];

  // native row (phones, reduced motion, or no GSAP): the counter and bar follow the swipe
  const sync = () => {
    if (sec.classList.contains('hs--on')) return;
    const max = view.scrollWidth - view.clientWidth;
    const p = max > 0 ? view.scrollLeft / max : 0;
    bar.style.transform = `scaleX(${p})`;
    num.textContent = String(Math.min(cards.length, 1 + Math.round(p * (cards.length - 1)))).padStart(2, '0');
  };
  view.addEventListener('scroll', sync, { passive: true });

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    sec.classList.add('hs--on');
    // travel until the last card sits at the right margin, matching the left one
    const dist = () => { const cs = getComputedStyle(view); return Math.max(0, track.scrollWidth + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) - view.clientWidth); };
    const tween = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: sec,
        pin: sec.querySelector('.hs__pin'),
        start: 'top top',
        end: () => '+=' + dist(),
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: (st) => {
          bar.style.transform = `scaleX(${st.progress})`;
          const i = Math.min(cards.length, 1 + Math.round(st.progress * (cards.length - 1)));
          num.textContent = String(i).padStart(2, '0');
        },
      },
    });
    // each card's picture drifts a little against the travel, and the cards lift in as they enter
    cards.forEach((c) => {
      let img = c.querySelector('img');
      if (!img.parentElement.classList.contains('hs__frame')) {
        const f = document.createElement('div'); f.className = 'hs__frame';
        img.replaceWith(f); f.appendChild(img);
      }
      gsap.fromTo(img, { xPercent: 6, scale: 1.08 }, { xPercent: -6, scale: 1.08, ease: 'none',
        scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      gsap.from(c, { y: 60, opacity: 0.3, rotate: 2, ease: 'power2.out',
        scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left 95%', end: 'left 60%', scrub: true } });
    });
    return () => { sec.classList.remove('hs--on'); gsap.set(track, { clearProps: 'x' }); sync(); };
  });
})();
