// Each step's browser window rises in when it reaches the screen, and the blocked count on the
// Veil icon counts up the first time it's seen.
(() => {
  const shots = document.querySelectorAll('.shot');
  if (!shots.length || !('IntersectionObserver' in window)) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function count(badge) {
    const target = Number(badge.dataset.target);
    if (still) return;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900);
      badge.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    badge.textContent = '0';
    requestAnimationFrame(tick);
  }

  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      const badge = e.target.querySelector('.badge');
      if (badge) count(badge);
      seen.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -15% 0px' });

  document.documentElement.classList.add('js-story');
  shots.forEach((s) => seen.observe(s));
})();
