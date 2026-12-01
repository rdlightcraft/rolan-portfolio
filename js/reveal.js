// Image wipe: each .shot.wipe wipes in left to right when its card scrolls into view.
// Watches the card, not the clipped image (a fully clipped element never reports as visible).
export function initWipes(selector, { reduceMotion }) {
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  const vh = innerHeight;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target.__shot; el.classList.replace('pre', 'play'); io.unobserve(e.target);
  }), { threshold: .3 });
  for (const el of document.querySelectorAll(selector)) {
    const card = el.closest('.card') || el;
    if (card.getBoundingClientRect().top < vh * .9) continue;
    el.classList.add('pre'); card.__shot = el; io.observe(card);
  }
}
