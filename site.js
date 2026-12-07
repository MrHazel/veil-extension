// The pinned browser window follows the text: each step shows its own screen.
(() => {
  const stage = document.querySelector('.stage');
  const steps = [...document.querySelectorAll('.step[data-step]')];
  if (!stage || !steps.length || !('IntersectionObserver' in window)) return;

  const layers = [...stage.querySelectorAll('.layer')];
  const address = stage.querySelector('.address span');
  const badge = stage.querySelector('.badge');
  const caption = stage.querySelector('.caption');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;
  let counted = false;

  function count() {
    if (counted) return;
    counted = true;
    const target = Number(badge.dataset.target);
    if (still.matches) return void (badge.textContent = target);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900);
      badge.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function show(i) {
    if (i === current) return;
    current = i;
    const step = steps[i];
    for (const l of layers) {
      const on = l.dataset.on.split(' ').includes(String(i));
      l.classList.toggle('on', on);
      l.toggleAttribute('aria-hidden', !on);
    }
    address.textContent = step.dataset.address;
    caption.textContent = step.dataset.caption || '';
    const withBadge = step.dataset.badge === 'on';
    badge.style.opacity = withBadge ? '1' : '0';
    if (withBadge) count();
  }

  // The step crossing the middle of the screen (just below it on phones, under the pinned window).
  const narrow = matchMedia('(max-width: 900px)');
  let io;
  function watch() {
    io?.disconnect();
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) show(steps.indexOf(e.target));
      },
      { rootMargin: narrow.matches ? '-42% 0px -52% 0px' : '-48% 0px -48% 0px' },
    );
    steps.forEach((s) => io.observe(s));
  }
  narrow.addEventListener?.('change', watch);
  watch();
  show(0);
})();
