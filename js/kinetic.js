// Variant B entry point: bold kinetic.
// One rAF loop drives the light effects (hero drift, marquees, process rows, word light-up, cursor).
// GSAP + ScrollTrigger load only on wide screens with motion, for the two pinned sections.
import { initSplit } from './split.js';
import { initRun } from './run.js';
import { initCurtain } from './curtain.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const wide = matchMedia('(min-width: 861px)');
const root = document.documentElement;
root.classList.add('js');

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);

initSplit('main h2', { reduceMotion: reduce });
initCurtain({ reduceMotion: reduce });
const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

// Phone menu.
const menuBtn = $('.menu-btn'), links = $('#site-links');
if (menuBtn && links) {
  const set = open => { menuBtn.setAttribute('aria-expanded', String(open)); links.classList.toggle('open', open); };
  menuBtn.addEventListener('click', () => set(menuBtn.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
}

// Nav turns solid once the page scrolls.
const nav = $('.nav');
const navState = () => nav.classList.toggle('solid', scrollY > 24);
addEventListener('scroll', navState, { passive: true }); navState();

// ---------- GSAP (lazy) ----------
function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); });
}
let gsapReady = null;
const ensureGsap = () => gsapReady ||= (async () => {
  if (!window.ScrollTrigger) { await loadScript('js/vendor/gsap.min.js'); await loadScript('js/vendor/ScrollTrigger.min.js'); }
  gsap.registerPlugin(ScrollTrigger);
})();

// ---------- Selected builds: horizontal showcase ----------
const hsec = $('#work'), track = $('.hwork-track', hsec), panels = [...track.children];
const cur = $('#wcur'), bar = $('.hprog i');
const setCount = i => { cur.textContent = String(i + 1).padStart(2, '0'); };
const setBar = p => { bar.style.transform = `scaleX(${0.2 + 0.8 * clamp(p, 0, 1)})`; };

// Phones / reduced motion: a native swipe carousel that updates the counter.
track.addEventListener('scroll', () => {
  if (hsec.classList.contains('is-h')) return;
  const step = panels[1].offsetLeft - panels[0].offsetLeft;
  setCount(clamp(Math.round(track.scrollLeft / step), 0, panels.length - 1));
  setBar(track.scrollLeft / (track.scrollWidth - track.clientWidth || 1));
}, { passive: true });

let hctx = null;
async function setupH() {
  if (hctx) { hctx.revert(); hctx = null; hsec.classList.remove('is-h'); }
  if (reduce || !wide.matches) return;
  try { await ensureGsap(); } catch { return; }
  if (!wide.matches) return;
  hsec.classList.add('is-h');
  hctx = gsap.context(() => {
    const dist = () => Math.max(0, track.offsetWidth - innerWidth);
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: hsec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6,
        invalidateOnRefresh: true, refreshPriority: 1,
        onUpdate: s => { setBar(s.progress); setCount(Math.min(panels.length - 1, Math.round(s.progress * (panels.length - 1)))); },
      },
    });
    // Each screenshot drifts inside its panel as the row moves.
    panels.forEach(p => {
      const img = $('.p-shot img', p);
      gsap.fromTo(img, { xPercent: -5 }, { xPercent: 5, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
    });
  });
}

const refresh = () => { if (window.ScrollTrigger) { ScrollTrigger.sort(); ScrollTrigger.refresh(); } };
(async () => {
  await setupH();
  initRun($('#run'), { reduceMotion: reduce, ensureGsap });
  if (!reduce && wide.matches) { await ensureGsap().catch(() => {}); requestAnimationFrame(refresh); }
})();
wide.addEventListener('change', async () => { await setupH(); setTimeout(refresh, 60); });
document.fonts?.ready.then(() => setTimeout(refresh, 0));
addEventListener('load', refresh);

// ---------- Everything below is motion only ----------
if (!reduce) {
  // Marquees: duplicate the item until it covers the screen twice, then move it every frame.
  const marquees = $$('.marquee').map(m => {
    const tr = $('.track', m), item = tr.firstElementChild;
    const fill = () => {
      while (tr.children.length > 1) tr.lastElementChild.remove();
      const w = item.offsetWidth || 1, n = Math.ceil(innerWidth / w) + 1;
      for (let i = 0; i < n; i++) { const c = item.cloneNode(true); c.setAttribute('aria-hidden', 'true'); tr.append(c); }
      return w;
    };
    const o = { m, tr, x: 0, w: fill(), speed: +(m.dataset.speed || 1), dir: m.dataset.dir === 'rev' ? 1 : -1, on: true, fill };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { o.on = es[0].isIntersecting; }).observe(m);
    return o;
  });
  document.fonts?.ready.then(() => marquees.forEach(o => { o.w = o.fill(); }));
  let rw = innerWidth;
  addEventListener('resize', () => { if (innerWidth === rw) return; rw = innerWidth; marquees.forEach(o => { o.w = o.fill(); }); });

  // Hero rows drift apart as the hero scrolls away.
  const hero = $('.k-hero'), rows = $$('.mega .row');
  // Process rows slide in from alternate sides.
  const steps = $$('.kproc li');
  // About statement lights up word by word.
  const lit = $('.litup'); let words = [], litN = -1;
  if (lit) {
    const keys = /^(hold|validated|handled|maintain)/i;
    lit.setAttribute('aria-label', lit.textContent);
    lit.innerHTML = lit.textContent.split(/\s+/).map(w => `<span class="lw${keys.test(w) ? ' hi' : ''}" aria-hidden="true">${w}</span>`).join(' ');
    words = $$('.lw', lit);
  }
  const wordmark = $('.wordmark');

  let lastY = scrollY, vel = 0, dirSign = 1, skew = 0;
  function frame() {
    const y = scrollY, vh = innerHeight;
    const dy = y - lastY; lastY = y;
    vel += (dy - vel) * 0.2;
    if (Math.abs(dy) > 0.5) dirSign = dy > 0 ? 1 : -1;
    skew += (clamp(-vel * 0.35, -10, 10) - skew) * 0.15;

    for (const o of marquees) {
      if (!o.on) continue;
      o.x += o.dir * dirSign * (o.speed + Math.min(Math.abs(vel) * 0.25, 18));
      if (o.x <= -o.w) o.x += o.w; else if (o.x > 0) o.x -= o.w;
      o.tr.style.transform = `translate3d(${o.x}px,0,0) skewX(${skew}deg)`;
    }

    const hp = clamp(y / (hero.offsetHeight || vh), 0, 1.2);
    rows.forEach(r => { r.style.transform = `translate3d(${(+r.dataset.drift) * hp * 22}vw,0,0)`; });

    for (const li of steps) {
      const r = li.getBoundingClientRect();
      if (r.top > vh * 1.2 || r.bottom < -vh * 0.2) continue;
      const p = clamp((vh - r.top) / (vh * 0.55), 0, 1);
      li.style.transform = `translate3d(${(1 - ease(p)) * (+li.dataset.slide) * 14}vw,0,0)`;
      li.classList.toggle('lit', r.top < vh * 0.6);
    }

    if (words.length) {
      const r = lit.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
      const n = Math.round(p * words.length);
      if (n !== litN) { litN = n; words.forEach((w, i) => w.classList.toggle('on', i < n)); }
    }

    if (wordmark) {
      const r = wordmark.getBoundingClientRect();
      if (r.top < vh) wordmark.style.transform = `translate3d(${-clamp((vh - r.top) / vh, 0, 1) * 6}vw,${12 - clamp((vh - r.top) / r.height, 0, 1) * 12}%,0)`;
    }

    if (cursorTick) cursorTick();
    requestAnimationFrame(frame);
  }

  // Big cursor + magnetic buttons, only for a real mouse.
  let cursorTick = null;
  if (finePointer) {
    const c = document.createElement('div');
    c.className = 'cursor out'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<span class="c-ring"><b></b></span><span class="c-dot"></span>';
    document.body.append(c); root.classList.add('has-cursor');
    const ring = $('.c-ring', c), dot = $('.c-dot', c), label = $('b', c);
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY; c.classList.remove('out');
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
    }, { passive: true });
    document.addEventListener('pointerleave', () => c.classList.add('out'));
    addEventListener('pointerdown', () => c.classList.add('down'));
    addEventListener('pointerup', () => c.classList.remove('down'));
    document.addEventListener('pointerover', e => {
      const t = e.target;
      const lab = t.closest('[data-cursor]');
      const text = !lab && t.closest('input, textarea');
      const link = !lab && !text && t.closest('a, button, .menu-btn');
      c.classList.toggle('label', !!lab); c.classList.toggle('text', !!text); c.classList.toggle('link', !!link);
      if (lab) label.textContent = lab.dataset.cursor;
    });
    cursorTick = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    };

    for (const el of $$('.magnetic')) {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transition = 'transform .15s linear';
        el.style.transform = `translate(${dx * 0.28}px,${dy * 0.35}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = ''; el.style.transform = ''; });
    }
  }

  requestAnimationFrame(frame);
}
