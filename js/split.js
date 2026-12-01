// Split-text reveal: wraps each word of h1/h2 in a mask and plays it when it scrolls into view.
export function initSplit(selector, { reduceMotion }) {
  const heads = [...document.querySelectorAll(selector)];
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  for (const h of heads) {
    let n = 0;
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    (function wrap(node) {
      for (const ch of [...node.childNodes]) {
        if (ch.nodeType === 3) {
          const f = document.createDocumentFragment();
          for (const w of ch.textContent.split(/(\s+)/)) {
            if (!w) continue;
            if (/^\s+$/.test(w)) { f.append(w); continue; }
            const o = document.createElement('span'), i = document.createElement('span');
            o.className = 'w'; o.setAttribute('aria-hidden', 'true'); i.textContent = w; i.style.animationDelay = (n++ * 70) + 'ms';
            o.append(i); f.append(o);
          }
          node.replaceChild(f, ch);
        } else if (ch.nodeType === 1) wrap(ch);
      }
    })(h);
  }
  const vh = innerHeight;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.replace('pre', 'play'); io.unobserve(e.target); } }), { threshold: .35 });
  for (const h of heads) {
    if (h.getBoundingClientRect().top < vh * .9) h.classList.add('play');
    else { h.classList.add('pre'); io.observe(h); }
  }
}
