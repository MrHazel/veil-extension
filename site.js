// The pinned browser window follows the text as you scroll. Each step's screen fades into the
// next one around the point halfway between them, so the window always matches the text you're
// reading, and the steps you're not reading dim a little.
(() => {
  const stage = document.querySelector('.stage');
  const steps = [...document.querySelectorAll('.step[data-step]')];
  if (!stage || !steps.length) return;

  const layers = [...stage.querySelectorAll('.layer')].map((el) => ({ el, at: el.dataset.on.split(' ').map(Number), popup: el.classList.contains('popup') }));
  const address = stage.querySelector('.address span');
  const badge = stage.querySelector('.badge');
  const caption = stage.querySelector('.caption');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 900px)');
  const clamp = (v) => Math.max(0, Math.min(1, v));
  // How much of the gap between two steps the crossfade takes (centred on the halfway point).
  const FADE = 0.3;
  const weight = (d) => clamp((0.5 + FADE / 2 - d) / FADE);

  let shown = -1;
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

  /** Where we are in the story, as a fractional step index. */
  function progress() {
    // The reading line: the middle of the screen, or on phones the middle of the space below the pinned window.
    const top = narrow.matches ? stage.getBoundingClientRect().bottom : 0;
    const line = top + (innerHeight - top) / 2;
    const centres = steps.map((s) => {
      const r = s.getBoundingClientRect();
      return r.top + r.height / 2;
    });
    if (line <= centres[0]) return 0;
    for (let i = 0; i < centres.length - 1; i++) {
      if (line < centres[i + 1]) return i + (line - centres[i]) / (centres[i + 1] - centres[i]);
    }
    return centres.length - 1;
  }

  function render() {
    const p = progress();
    for (const l of layers) {
      const w = Math.max(...l.at.map((i) => weight(Math.abs(p - i))));
      l.el.style.opacity = String(w);
      l.el.toggleAttribute('aria-hidden', w < 0.5);
      if (l.popup) l.el.style.transform = `translateY(${(1 - w) * -8}px)`;
    }
    steps.forEach((s, i) => (s.style.opacity = String(0.35 + 0.65 * clamp((0.5 + 0.4 - Math.abs(p - i)) / 0.4))));

    const i = Math.round(p);
    if (i === shown) return;
    shown = i;
    const step = steps[i];
    address.textContent = step.dataset.address;
    caption.textContent = step.dataset.caption || '';
    const withBadge = step.dataset.badge === 'on';
    badge.style.opacity = withBadge ? '1' : '0';
    if (withBadge) count();
  }

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      render();
    });
  };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  document.documentElement.classList.add('js-story');
  render();
})();
