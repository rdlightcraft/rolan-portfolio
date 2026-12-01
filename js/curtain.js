// Page-transition curtain between the home page and case studies.
// Leaving: a teal panel rises over the page, then the browser navigates.
// Arriving: if we came through the curtain, it starts closed and lifts away.
const KEY = 'rd-curtain';

export function initCurtain({ reduceMotion }) {
  const c = document.createElement('div');
  c.className = 'curtain'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<span></span>';
  document.body.append(c);
  let label = null; try { label = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch {}

  if (label && !reduceMotion) {
    c.querySelector('span').textContent = label;
    c.classList.add('held');
    requestAnimationFrame(() => setTimeout(() => { c.classList.remove('held'); c.classList.add('lift'); }, 120));
  }
  if (reduceMotion) return;

  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-curtain]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    e.preventDefault();
    const text = a.dataset.curtain || '';
    try { sessionStorage.setItem(KEY, text); } catch {}
    c.classList.remove('lift', 'held'); c.querySelector('span').textContent = text;
    void c.offsetWidth; c.classList.add('cover');
    setTimeout(() => { location.href = a.href; }, 560);
  });
  // Coming back with the browser's Back button can restore a covered page from cache.
  addEventListener('pageshow', e => { if (e.persisted) c.className = 'curtain'; });
}
