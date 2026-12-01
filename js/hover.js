// Hover preview: a floating image follows the cursor over list rows with data-prev="<image url>".
// Mouse and trackpad only; touch screens never see it.
export function initHoverPreviews(selector) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const rows = document.querySelectorAll(selector);
  if (!rows.length) return;
  const fl = document.createElement('div'); fl.className = 'floaty'; fl.setAttribute('aria-hidden', 'true');
  const img = new Image(); img.alt = ''; img.decoding = 'async'; fl.append(img); document.body.append(fl);
  let x = 0, y = 0, raf = 0;
  const move = () => { fl.style.left = x + 'px'; fl.style.top = y + 'px'; raf = 0; };
  for (const a of rows) {
    const pre = new Image(); pre.src = a.dataset.prev; // warm the cache so the preview appears instantly
    a.addEventListener('pointerenter', () => { img.src = a.dataset.prev; fl.classList.add('show'); });
    a.addEventListener('pointerleave', () => fl.classList.remove('show'));
    a.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(move); });
  }
}
