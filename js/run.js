// "Watch one run": the invoice workflow.
// Desktop with motion: GSAP ScrollTrigger pins the section and scroll scrubs through the 5 steps.
// Phones / reduced motion: autoplays once when in view, with a Run again button.
const LINES = [
  'new email from billing@acme-supplies.example · "Invoice INV-2041"',
  'extracted vendor, invoice no., date, 6 line items, total ₱18,450.00',
  'line items sum to total · date valid · vendor known',
  'INV-2041 not seen before · ok to save',
  'row 214 written to "AP Invoices" · done in 28.4s',
];

function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); });
}

export function initRun(section, { reduceMotion, ensureGsap }) {
  if (!section) return;
  const nodes = [...section.querySelectorAll('.node')];
  const bar = section.querySelector('.bar'), log = section.querySelector('.log'), btn = section.querySelector('.run');
  const stamp = i => { const s = 14 + Math.round(i * 7.1); return '09:42:' + String(s).padStart(2, '0'); };
  const line = i => { const d = document.createElement('div'); d.innerHTML = `<span class="t">${stamp(i)}</span> ${i === LINES.length - 1 ? '<span class="ok">✓</span> ' : ''}`; d.append(LINES[i]); log.append(d); };
  const waiting = () => { log.innerHTML = '<div><span class="t">--:--:--</span> waiting for an invoice…</div>'; };
  const barTo = k => { bar.style.transform = `scaleX(${k <= 1 ? 0 : (k - 1) / (nodes.length - 1)})`; };

  let shown = -1;
  function setStep(k) {
    if (k === shown) return; shown = k;
    nodes.forEach((n, i) => n.classList.toggle('on', i < k));
    barTo(k); log.innerHTML = '';
    if (k === 0) waiting();
    for (let i = 0; i < k; i++) line(i);
  }

  let timers = [], ran = false;
  function play() {
    ran = true; timers.forEach(clearTimeout); timers = [];
    if (reduceMotion) { setStep(nodes.length); btn.textContent = '↻ Run again'; return; }
    btn.disabled = true; setStep(0); log.innerHTML = '';
    nodes.forEach((_, i) => timers.push(setTimeout(() => {
      shown = i + 1; nodes[i].classList.add('on'); line(i); barTo(i + 1);
      if (i === nodes.length - 1) { btn.disabled = false; btn.textContent = '↻ Run again'; }
    }, 200 + i * 650)));
  }
  btn.addEventListener('click', play);

  // Scroll-scrub on wide screens with motion. GSAP loads only here.
  const wide = matchMedia('(min-width: 861px)');
  let st = null;
  async function setupScrub() {
    if (st) { st.kill(); st = null; document.body.classList.remove('scrubbing'); }
    if (reduceMotion || !wide.matches) return;
    try {
      if (ensureGsap) await ensureGsap();
      else if (!window.ScrollTrigger) { await loadScript('js/vendor/gsap.min.js'); await loadScript('js/vendor/ScrollTrigger.min.js'); }
    } catch { return; }
    if (!wide.matches) return;
    gsap.registerPlugin(ScrollTrigger);
    timers.forEach(clearTimeout); btn.disabled = false;
    document.body.classList.add('scrubbing'); ran = true; shown = -1; setStep(0);
    st = ScrollTrigger.create({
      trigger: section, start: 'top top+=70', end: '+=1400', pin: true, scrub: true,
      onUpdate: self => setStep(Math.min(nodes.length, Math.floor(self.progress * (nodes.length + 0.6)))),
    });
  }
  wide.addEventListener('change', setupScrub);

  // Otherwise, play once when the bench comes into view.
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting && !ran && !st) { play(); io.disconnect(); } }, { threshold: .5 });
    io.observe(section.querySelector('.bench'));
  }
  waiting();
  setupScrub();
}
