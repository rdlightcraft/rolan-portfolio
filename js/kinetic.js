// Home page entry point: the Signal hero from PR 9 with the kinetic motion layer.
// One rAF loop drives the light effects (hero drift, marquees, process rows, word light-up).
// No custom cursor: the normal pointer stays. Magnetic buttons only for a real mouse.
// GSAP + ScrollTrigger load only on wide screens with motion, for the two pinned sections.
import { initNetwork } from './net.js?v=4';
import { initSplit } from './split.js?v=4';
import { initRun } from './run.js?v=4';
import { initCurtain } from './curtain.js?v=4';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const wide = matchMedia('(min-width: 861px)');
const root = document.documentElement;
root.classList.add('js');

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);

// Opening sequence (~2s, CSS in kinetic.css): glow blooms, wires draw in, portrait wipes up,
// eyebrow types on, headline rises, then copy, Book a call and credentials. Off for reduced motion.
if (!reduce) root.classList.add('intro');
const portrait = $('.hero .portrait');
const net = initNetwork($('#net'), { reduceMotion: reduce, intro: !reduce, from: portrait });
// The hero headline is choreographed in CSS with the photo; section headings keep the word reveal.
initSplit('main h2', { reduceMotion: reduce });

// Book a call in the hero: hovering it sends copper pulses down the wires toward it.
const heroCta = $('.hero .btn-cta');
if (net && heroCta) {
  heroCta.addEventListener('pointerenter', () => net.focus(heroCta));
  heroCta.addEventListener('focus', () => net.focus(heroCta));
  heroCta.addEventListener('pointerleave', () => net.release());
  heroCta.addEventListener('blur', () => net.release());
  // End of the intro: one burst of pulses from the photo to the button, timed with its ring.
  if (!reduce) setTimeout(() => { if (!heroCta.matches(':hover')) { net.focus(heroCta); setTimeout(() => { if (!heroCta.matches(':hover')) net.release(); }, 900); } }, 1950);
}

// After the intro the photo follows a real mouse by a few pixels.
if (!reduce && finePointer && portrait) {
  const heroEl = $('.hero'), img = $('img', portrait);
  heroEl.addEventListener('pointermove', e => { const r = heroEl.getBoundingClientRect(); img.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5) * -10 + 'px'); img.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5) * -8 + 'px'); });
  heroEl.addEventListener('pointerleave', () => { img.style.setProperty('--px', '0px'); img.style.setProperty('--py', '0px'); });
}

// Scroll progress: a thin copper line under the nav.
const sbar = $('.scrollbar i');
const setScroll = () => { const max = document.documentElement.scrollHeight - innerHeight; sbar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max, 0, 1) : 0})`; };
addEventListener('scroll', setScroll, { passive: true }); addEventListener('resize', setScroll); setScroll();

// Build metrics count up the first time their card comes into view.
if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, t0 = performance.now(), dur = 1100;
    const tick = now => { const k = clamp((now - t0) / dur, 0, 1); el.textContent = Math.round(to * ease(k)); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  $$('.count').forEach(c => io.observe(c));
}

// Snappy rises over the card ledge when his card arrives.
const snap = $('.snappy');
if (snap && !reduce && 'IntersectionObserver' in window) {
  snap.classList.add('pre');
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { snap.classList.replace('pre', 'up'); io.disconnect(); } }, { threshold: 0.35 });
  io.observe(snap.parentElement);
}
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
      const img = $('.p-shot:not(.mascot) img', p);
      if (img) gsap.fromTo(img, { xPercent: -5 }, { xPercent: 5, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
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
  const hero = $('.hero'), rows = $$('.hero [data-drift]');
  // Process rows slide in from alternate sides.
  const steps = $$('.kproc li');
  // About statement lights up word by word.
  const lit = $('.litup'); let words = [], litN = -1;
  if (lit) {
    const keys = /^(hold|validated|handled|maintain)/i;
    lit.innerHTML = lit.textContent.split(/\s+/).map(w => `<span class="lw${keys.test(w) ? ' hi' : ''}">${w}</span>`).join(' ');
    words = $$('.lw', lit);
  }
  const wordmark = $('.wordmark');

  // Section headings fill from outline to solid, word by word, as they reach mid-screen.
  const titles = $$('.k-title').filter(t => t.querySelector('.w')).map(t => { t.classList.add('fillable'); return { t, ws: $$('.w', t), n: -1 }; });

  // The copper wire: one line down the left edge from the hero to the final Book a call.
  // A pulse rides it with the scroll, section nodes light as it passes, the button lights at the end.
  const wire = $('.wire'), mainEl = $('#main'), endCta = $('.cta-book .btn-cta');
  const wBase = $('.wire-base', wire), wLit = $('.wire-lit', wire), wDot = $('.wire-pulse', wire), wNodes = $('.wire-nodes', wire);
  const W = { on: false, y0: 0, bend: 0, vert: 0, total: 0, nodes: [] };
  function layoutWire() {
    if (!wide.matches || !wire) { root.classList.remove('has-wire'); W.on = false; return; }
    root.classList.add('has-wire');
    const mr = mainEl.getBoundingClientRect(), top = mr.top + scrollY, abs = el => el.getBoundingClientRect().top + scrollY - top;
    const wl = $('.hero .wrap').getBoundingClientRect().left - mr.left;
    const x = Math.max(14, wl - 40);
    const y0 = abs($('.hero')) + $('.hero').offsetHeight + 70;
    const ys = ['#services', '#work', '#run', '#process', '#about'].map(id => {
      const el = $(id), h = $('.k-title', el) || el, host = el.closest('.pin-spacer') || el;
      return abs(host) + (h.getBoundingClientRect().top - el.getBoundingClientRect().top) + 18;
    }).filter(y => y > y0);
    const cr = endCta.getBoundingClientRect();
    const yEnd = abs(endCta) + cr.height / 2, xEnd = cr.left - mr.left - 14, r = 28;
    wire.style.height = mainEl.offsetHeight + 'px';
    const d = `M${x} ${y0} V${yEnd - r} Q${x} ${yEnd} ${x + r} ${yEnd} H${xEnd}`;
    wBase.setAttribute('d', d); wLit.setAttribute('d', d);
    W.total = wBase.getTotalLength(); W.y0 = y0; W.bend = yEnd - r; W.vert = yEnd - r - y0;
    wLit.style.strokeDasharray = W.total;
    wNodes.innerHTML = ys.map(y => `<circle cx="${x}" cy="${y}" r="4.5"/>`).join('');
    W.nodes = ys.map((y, i) => ({ y, c: wNodes.children[i] }));
    W.top = top; W.on = true; W.last = -1;
  }
  function tickWire() {
    if (!W.on) return;
    const yt = scrollY - W.top + innerHeight * 0.62;
    let len = yt <= W.bend ? yt - W.y0 : W.vert + (yt - W.bend) * 2.5;
    len = clamp(len, 0, W.total);
    if (Math.abs(len - W.last) < 0.5) return;
    W.last = len;
    wLit.style.strokeDashoffset = W.total - len;
    const pt = wBase.getPointAtLength(len);
    wDot.setAttribute('cx', pt.x); wDot.setAttribute('cy', pt.y);
    wDot.style.opacity = len > 0 && len < W.total ? 1 : 0;
    for (const n of W.nodes) n.c.classList.toggle('on', yt >= n.y);
    endCta.classList.toggle('lit', len >= W.total - 1);
  }
  let wq = 0; const relayout = () => { cancelAnimationFrame(wq); wq = requestAnimationFrame(layoutWire); };
  if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(mainEl);
  addEventListener('load', relayout); document.fonts?.ready.then(relayout); wide.addEventListener('change', relayout);
  (function hookST() { if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', relayout); else setTimeout(hookST, 300); })();
  layoutWire();

  let lastY = scrollY, vel = 0, dirSign = 1, skew = 0;
  function frame() {
    const y = scrollY, vh = innerHeight;
    const dy = y - lastY; lastY = y;
    vel += (dy - vel) * 0.2;
    if (Math.abs(dy) > 0.5) dirSign = dy > 0 ? 1 : -1;
    skew += (clamp(-vel * 0.08, -2, 2) - skew) * 0.15;

    for (const o of marquees) {
      if (!o.on) continue;
      o.x += o.dir * dirSign * (o.speed * 0.6 + Math.min(Math.abs(vel) * 0.08, 4));
      if (o.x <= -o.w) o.x += o.w; else if (o.x > 0) o.x -= o.w;
      o.tr.style.transform = `translate3d(${o.x}px,0,0) skewX(${skew}deg)`;
    }

    const hp = clamp(y / (hero.offsetHeight || vh), 0, 1.2);
    rows.forEach(r => { r.style.transform = `translate3d(${(+r.dataset.drift) * hp * 8}vw,0,0)`; });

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

    for (const o of titles) {
      const r = o.t.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0) continue;
      const n = Math.round(clamp((vh * 0.88 - r.top) / (vh * 0.38), 0, 1) * o.ws.length);
      if (n !== o.n) { o.n = n; o.ws.forEach((w, i) => w.classList.toggle('f', i < n)); }
    }
    tickWire();

    if (wordmark) {
      const r = wordmark.getBoundingClientRect();
      if (r.top < vh) wordmark.style.transform = `translate3d(${-clamp((vh - r.top) / vh, 0, 1) * 6}vw,${12 - clamp((vh - r.top) / r.height, 0, 1) * 12}%,0)`;
    }

    requestAnimationFrame(frame);
  }

  // Magnetic buttons, only for a real mouse.
  if (finePointer) {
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
