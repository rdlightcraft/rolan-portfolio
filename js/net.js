// Hero: a live workflow network. Nodes drift toward the cursor, pulses travel the wires.
// Canvas 2D only; pauses when the hero is off screen; draws one still frame for reduced motion.
// intro: wires draw themselves in on first load. focus(el): pulses rush toward that element (Book a call hover).
export function initNetwork(cv, { reduceMotion, intro = false, from = null }) {
  if (!cv || !cv.getContext) return null;
  const ctx = cv.getContext('2d');
  const hero = cv.closest('.hero') || cv.parentElement;
  let W = 0, H = 0, pts = [], edges = [], pulses = [], raf = 0, visible = true;
  const mouse = { x: -999, y: -999 };
  const t0 = performance.now(), introOn = intro && !reduceMotion;
  let target = null; // {x,y} the pulses head for while the CTA is hovered
  let ox = 0, oy = 0, omax = 1; // intro origin (centre of the photo) and the farthest point from it
  const delayAt = (x, y) => (Math.hypot(x - ox, y - oy) / omax) * 900;
  const cs = getComputedStyle(document.documentElement);
  const col = { sig: cs.getPropertyValue('--signal').trim(), act: cs.getPropertyValue('--action').trim(), line: cs.getPropertyValue('--wire').trim() };

  function size() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = W < 700 ? 26 : 54;
    pts = Array.from({ length: n }, () => { const x = Math.random() * W, y = Math.random() * H; return { x, y, ox: x, oy: y, r: Math.random() < .18 ? 3 : 1.6 }; });
    edges = [];
    for (let a = 0; a < n; a++) {
      const near = pts.map((p, b) => [b, Math.hypot(pts[a].x - p.x, pts[a].y - p.y)]).filter(([b]) => b !== a).sort((u, v) => u[1] - v[1]);
      for (let k = 0; k < 2; k++) if (a < near[k][0]) edges.push([a, near[k][0]]);
    }
    pulses = [];
    const c = cv.getBoundingClientRect(), f = from && from.getBoundingClientRect();
    ox = f ? f.left + f.width / 2 - c.left : 0; oy = f ? f.top + f.height * .4 - c.top : H / 2;
    omax = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy)) || 1;
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1; ctx.strokeStyle = col.line; ctx.globalAlpha = .9;
    // Intro: wires grow outward from the photo, nearest first, over ~1.6s.
    const el = introOn ? performance.now() - t0 - 250 : 1e9;
    for (const [a, b] of edges) {
      const p = pts[a], q = pts[b];
      const [s0, s1] = delayAt(p.ox, p.oy) <= delayAt(q.ox, q.oy) ? [p, q] : [q, p];
      const k = Math.min(1, Math.max(0, (el - delayAt(s0.ox, s0.oy)) / 700));
      if (k <= 0) continue;
      ctx.beginPath(); ctx.moveTo(s0.x, s0.y); ctx.lineTo(s0.x + (s1.x - s0.x) * k, s0.y + (s1.y - s0.y) * k); ctx.stroke();
    }
    for (const u of pulses) {
      const p = pts[u.e[0]], q = pts[u.e[1]];
      const c = u.c || col.sig; ctx.globalAlpha = 1; ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(p.x + (q.x - p.x) * u.t, p.y + (q.y - p.y) * u.t, 2.4, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0;
    }
    for (const p of pts) {
      const d = Math.hypot(p.x - mouse.x, p.y - mouse.y), near = d < 160;
      if (el < delayAt(p.ox, p.oy)) continue;
      ctx.globalAlpha = near ? 1 : .55; ctx.fillStyle = near ? col.sig : col.line;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + (near ? 1 : 0), 0, 6.3); ctx.fill();
      if (d < 120) { ctx.globalAlpha = (1 - d / 120) * .6; ctx.strokeStyle = col.sig; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); ctx.strokeStyle = col.line; }
    }
    ctx.globalAlpha = 1;
  }
  // Wires whose far end is closer to the target, so pulses visibly travel toward it.
  function towardTarget() {
    const d = i => Math.hypot(pts[i].x - target.x, pts[i].y - target.y);
    const near = edges.filter(([a, b]) => d(a) < 420 || d(b) < 420);
    const pick = near[Math.floor(Math.random() * near.length)];
    return pick && (d(pick[1]) < d(pick[0]) ? pick : [pick[1], pick[0]]);
  }
  function step() {
    if (target) { for (let i = 0; i < 2; i++) { const e = towardTarget(); if (e) pulses.push({ e, t: 0, v: .03 + Math.random() * .02, c: col.act }); } }
    else if (Math.random() < .06 && edges.length) pulses.push({ e: edges[Math.floor(Math.random() * edges.length)], t: 0, v: .006 + Math.random() * .01 });
    pulses = pulses.filter(u => (u.t += u.v) < 1);
    for (const p of pts) {
      const dx = mouse.x - p.ox, dy = mouse.y - p.oy, d = Math.hypot(dx, dy), pull = d < 160 ? (1 - d / 160) * 18 : 0;
      p.x += (p.ox + (d ? dx / d * pull : 0) - p.x) * .08; p.y += (p.oy + (d ? dy / d * pull : 0) - p.y) * .08;
    }
    draw(); raf = requestAnimationFrame(step);
  }
  function start() { cancelAnimationFrame(raf); if (!reduceMotion && visible && !document.hidden) raf = requestAnimationFrame(step); else draw(); }

  if (matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; if (reduceMotion) draw(); });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; if (reduceMotion) draw(); });
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; start(); }).observe(hero);
  document.addEventListener('visibilitychange', start);
  let lastW = 0;
  addEventListener('resize', () => { if (Math.abs(innerWidth - lastW) < 40) return; lastW = innerWidth; size(); start(); }, { passive: true });
  lastW = innerWidth; size(); start();
  return {
    focus(elm) {
      if (reduceMotion || !elm) return;
      const r = elm.getBoundingClientRect(), c = cv.getBoundingClientRect();
      target = { x: r.left + r.width / 2 - c.left, y: r.top + r.height / 2 - c.top };
    },
    release() { target = null; },
  };
}
