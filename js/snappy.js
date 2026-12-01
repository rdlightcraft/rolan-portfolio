// Variant D: Snappy guides the visitor.
// - Each section's Snappy pops in when it scrolls into view, and boings + sparkles when clicked.
// - A tiny flying Snappy rides the scroll-progress bar under the nav.
// - The hero Snappy leans toward the pointer.
// - The invoice run's Snappy narrates each step; the form's Snappy reacts as you type.
const QUIPS = ['Boop! 👋', 'Hey, that tickles!', 'Beep boop. Back to work.', 'Hi again!', 'I run on coffee and webhooks.', 'Okay okay, keep scrolling!'];
const RUN_LINES = [
  'Watch this! I\'ll process an invoice without anyone typing a thing.',
  'Ooh, a new invoice email!',
  'Reading the PDF... got the vendor, date and line items.',
  'Totals add up. Dates look right. ✓',
  'Not a duplicate. Safe to save. ✓',
  'Saved to the sheet in 28 seconds. Easy!',
];

export function initSnappy({ reduceMotion }) {
  const buddies = [...document.querySelectorAll('.buddy')];

  // pop in on scroll
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const vh = innerHeight;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.replace('pre', 'in'); io.unobserve(e.target);
    }), { threshold: .25 });
    for (const b of buddies) {
      if (b.getBoundingClientRect().top < vh * .9) continue;
      b.classList.add('pre'); io.observe(b);
    }
  }

  // click / tap: boing, sparkles, a new line
  const say = (bubble, text) => {
    if (!bubble) return;
    bubble.textContent = text;
    if (!reduceMotion) { bubble.classList.remove('say'); void bubble.offsetWidth; bubble.classList.add('say'); }
  };
  let q = 0;
  for (const b of buddies) {
    const bubble = b.querySelector('.bubble'), original = bubble ? bubble.textContent : '';
    let t = 0;
    b.addEventListener('click', e => {
      say(bubble, QUIPS[q++ % QUIPS.length]);
      clearTimeout(t); t = setTimeout(() => say(bubble, original), 2600);
      if (reduceMotion) return;
      b.classList.remove('boing'); void b.offsetWidth; b.classList.add('boing');
      sparkle(e.clientX, e.clientY);
    });
  }

  function sparkle(x, y) {
    const cols = ['#B24D16', '#11756A', '#E09A2D', '#2A3033'];
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('span'), a = (i / 12) * Math.PI * 2, r = 40 + Math.random() * 40;
      s.className = 'spark';
      s.style.cssText = `left:${x - 5}px;top:${y - 5}px;background:${cols[i % 4]};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px`;
      document.body.append(s); setTimeout(() => s.remove(), 850);
    }
  }

  // scroll ride under the nav
  const ride = document.querySelector('.ride');
  if (ride) {
    let last = scrollY, raf = 0;
    const upd = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const v = scrollY - last; last = scrollY;
      ride.style.setProperty('--p', p.toFixed(4)); ride.classList.toggle('go', p > .015);
      ride.style.setProperty('--tilt', reduceMotion ? '0deg' : Math.max(-18, Math.min(18, v * .6)).toFixed(1) + 'deg');
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    addEventListener('resize', upd, { passive: true });
    upd();
  }

  // hero Snappy leans toward the pointer
  const tilt = document.querySelector('.hero .tilt'), hero = document.querySelector('.hero');
  if (tilt && hero && !reduceMotion && matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = tilt.getBoundingClientRect(), dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      tilt.style.transform = `rotate(${(dx * 14).toFixed(2)}deg)`;
    });
    hero.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
    tilt.style.transition = 'transform .5s cubic-bezier(.34,1.56,.64,1)';
  }

  // invoice run narration: watch the nodes light up
  const run = document.getElementById('run'), rb = run && run.querySelector('.run-bubble .bubble');
  if (run && rb) {
    const nodes = [...run.querySelectorAll('.node')];
    let shown = 0;
    new MutationObserver(() => {
      const k = nodes.filter(n => n.classList.contains('on')).length;
      if (k !== shown) { shown = k; say(rb, RUN_LINES[k]); }
    }).observe(run.querySelector('.flow'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  // contact form Snappy: focused while typing, alert on a bad field, wink when everything's valid
  const form = document.querySelector('.form'), face = form && form.querySelector('.form-snappy');
  if (form && face) {
    const img = face.querySelector('img'), src = face.querySelector('source');
    const set = mood => {
      const base = `assets/img/d/head-${mood}`;
      if (img.dataset.mood === mood) return; img.dataset.mood = mood;
      src.srcset = `${base}-96.avif 96w, ${base}-192.avif 192w`;
      img.srcset = `${base}-96.webp 96w, ${base}-192.webp 192w`; img.src = `${base}-96.webp`;
      if (!reduceMotion) { face.classList.remove('bump'); void face.offsetWidth; face.classList.add('bump'); }
    };
    const fields = [...form.querySelectorAll('input:not([type=hidden]):not([name=bot-field]),textarea')];
    const check = () => set(fields.some(f => f.value.trim() && !f.checkValidity() && f !== document.activeElement) ? 'alert' : fields.every(f => f.value.trim() && f.checkValidity()) ? 'wink' : 'focused');
    form.addEventListener('focusin', check);
    form.addEventListener('input', check);
    form.addEventListener('focusout', e => {
      const f = e.target;
      if (fields.includes(f) && f.value.trim() && !f.checkValidity()) set('alert');
      else if (!form.contains(e.relatedTarget)) set(fields.every(x => x.value.trim() && x.checkValidity()) ? 'wink' : 'happy');
    });
    form.addEventListener('invalid', () => set('alert'), true);
  }
}
