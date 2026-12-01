// Variant C entry: terminal hero, live status board, and the workflow canvas.
import { initCurtain } from './curtain.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
initCurtain({ reduceMotion });
const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

/* ---------- phone menu ---------- */
const menuBtn = document.querySelector('.menu-btn'), links = document.getElementById('site-links');
if (menuBtn && links) {
  const set = open => { menuBtn.setAttribute('aria-expanded', String(open)); links.classList.toggle('open', open); };
  menuBtn.addEventListener('click', () => set(menuBtn.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
}

/* ---------- Manila clock ---------- */
const clock = document.getElementById('clock');
const phTime = (opts = {}) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', ...opts }).format(new Date());
if (clock) { const tick = () => { clock.textContent = phTime() + ' PHT'; }; tick(); setInterval(tick, 15000); }

/* ---------- terminal hero: type the session out ---------- */
const term = document.getElementById('term');
if (term && !reduceMotion) {
  const lines = [...term.querySelectorAll('.l')];
  const cmds = lines.map(l => {
    if (l.classList.contains('o')) return null;
    // command line: "$ text" -> type the text after the prompt
    const b = l.querySelector('b'); const rest = [...l.childNodes].filter(n => n !== b && n.nodeType === 3);
    const full = rest.map(n => n.textContent).join('');
    rest.forEach(n => { n.textContent = ''; });
    const holder = document.createTextNode(' ');
    b.after(holder);
    return { holder, full: full.trimStart() };
  });
  // Drop the newlines between lines and stack them as blocks, so hidden lines leave no gaps.
  [...term.childNodes].forEach(n => { if (n.nodeType === 3) n.remove(); });
  term.classList.add('typing', 'blocks');
  let i = 0;
  const next = () => {
    if (i >= lines.length) return;
    const l = lines[i], c = cmds[i]; l.classList.add('on'); i++;
    if (!c) { setTimeout(next, 260); return; }
    let k = 0;
    const type = () => { c.holder.textContent = ' ' + c.full.slice(0, k); if (k++ < c.full.length) setTimeout(type, 18 + Math.random() * 26); else setTimeout(next, 220); };
    setTimeout(type, 200);
  };
  setTimeout(next, 350);
}

/* ---------- reveal on scroll ---------- */
const rv = document.querySelectorAll('.tile, .dep, .mod, .stages li, .ed, .sysinfo');
rv.forEach(el => el.classList.add('rv'));
if (reduceMotion || !('IntersectionObserver' in window)) rv.forEach(el => el.classList.add('in'));
else {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const sibs = [...e.target.parentElement.children];
    e.target.style.transitionDelay = (sibs.indexOf(e.target) % 4) * 70 + 'ms';
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  rv.forEach(el => io.observe(el));
}

/* ---------- event feed (example events, cycles while visible) ---------- */
const feed = document.getElementById('feed');
if (feed && !reduceMotion) {
  const events = [
    ['ok', 'invoice INV-2042 → row added'], ['ok', 'lead captured → CRM updated'], ['ok', 'interview booked on calendar'],
    ['warn', 'invoice total mismatch → sent for review'], ['ok', 'inbox sorted, 8 replies drafted'], ['ok', '3 new job openings matched'],
    ['ok', 'customer asked about delivery → answered'], ['ok', 'portfolio page generated from CV']
  ];
  let n = 0, visible = false;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(feed);
  setInterval(() => {
    if (!visible || document.hidden) return;
    const [k, t] = events[n++ % events.length];
    const li = document.createElement('li');
    li.innerHTML = `<time>${phTime()}</time><span class="${k}">${k === 'ok' ? '✓' : '!'}</span> `;
    li.append(t);
    feed.prepend(li);
    while (feed.children.length > 4) feed.lastElementChild.remove();
  }, 3200);
}

/* ---------- workflow canvas ---------- */
const board = document.getElementById('board');
if (board) initCanvas(board);

function initCanvas(board) {
  const svg = document.getElementById('wires');
  const nodes = Object.fromEntries([...board.querySelectorAll('.wn')].map(n => [n.dataset.id, n]));
  const edges = [['mail', 'pdf'], ['pdf', 'ai'], ['ai', 'val'], ['val', 'dup'], ['dup', 'row', 'new'], ['dup', 'skip', 'duplicate']];
  const out = {
    mail: { from: 'billing@acme-supplies.example', subject: 'Invoice INV-2041', attachments: 1, received: '2026-11-28T09:14' },
    pdf: { pages: 1, chars: 1832, preview: 'ACME SUPPLIES · INVOICE INV-2041 · TOTAL 1,284.00' },
    ai: { vendor: 'Acme Supplies', invoice_no: 'INV-2041', date: '2026-11-28', total: 1284.00, currency: 'USD', confidence: 0.97 },
    val: { totals_match: true, date_valid: true, vendor_known: true, passed: true },
    dup: { lookup: 'INV-2041', found: false, route: 'new' },
    row: { sheet: 'Invoices', row: 118, status: 'added' },
    skip: { items: 0, note: 'Not reached on this run: the invoice was new.' }
  };
  const order = ['mail', 'pdf', 'ai', 'val', 'dup', 'row'];
  const inspName = document.getElementById('inspName'), inspOut = document.getElementById('inspOut');
  const log = document.getElementById('log'), runState = document.getElementById('runState'), exec = document.getElementById('exec');
  const phone = matchMedia('(max-width: 700px)');
  let ran = new Set(), running = false, flowing = null;

  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const pretty = o => '{\n' + Object.entries(o).map(([k, v]) =>
    `  <span class="k">"${esc(k)}"</span>: ` + (typeof v === 'string' ? `<span class="s">"${esc(v)}"</span>` : `<span class="n">${esc(v)}</span>`)).join(',\n') + '\n}';

  function select(id) {
    Object.values(nodes).forEach(n => n.classList.toggle('sel', n.dataset.id === id));
    const n = nodes[id];
    inspName.textContent = n.querySelector('strong').textContent;
    if (ran.has(id) || (id === 'skip' && ran.has('row'))) inspOut.innerHTML = pretty(out[id]);
    else inspOut.textContent = `${n.querySelector('small').textContent}.\nNot executed yet. Press Execute to run the sample.`;
  }

  function draw() {
    if (phone.matches) return;
    const r = board.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    svg.innerHTML = edges.map(([a, b, label]) => {
      const A = nodes[a].getBoundingClientRect(), B = nodes[b].getBoundingClientRect();
      const x1 = A.right - r.left, y1 = A.top + A.height / 2 - r.top, x2 = B.left - r.left, y2 = B.top + B.height / 2 - r.top;
      const dx = Math.max(40, Math.abs(x2 - x1) * .5);
      const cls = flowing === b ? 'flow' : (ran.has(b) ? 'done' : '');
      const t = label ? `<text x="${x2 - 8}" y="${y2 - 8}" text-anchor="end">${label}</text>` : '';
      return `<path class="${cls}" d="M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}"/>${t}`;
    }).join('');
  }

  function line(t, ok) { const p = document.createElement('div'); p.textContent = t; if (ok) p.className = 'ok'; log.append(p); log.scrollTop = log.scrollHeight; }
  function state(t, cls) { runState.className = 'chip ' + (cls || ''); runState.lastChild.textContent = t; }
  runState.append(document.createTextNode('')); runState.childNodes.forEach(n => { if (n.nodeType === 3 && n !== runState.lastChild) n.remove(); });
  state('idle');

  function reset() {
    ran = new Set(); flowing = null; log.textContent = '';
    Object.values(nodes).forEach(n => { n.classList.remove('ran', 'zero', 'active'); n.querySelector('.cnt').textContent = ''; });
    board.classList.remove('finished'); board.style.setProperty('--p', '0%');
  }
  function mark(id, i) {
    const n = nodes[id]; n.classList.remove('active'); n.classList.add('ran');
    n.querySelector('.cnt').textContent = '1 item'; ran.add(id);
    board.style.setProperty('--p', Math.round(((i + 1) / order.length) * 100) + '%');
  }
  function finish(t0) {
    const s = nodes.skip; s.classList.add('zero'); s.querySelector('.cnt').textContent = '0 items';
    flowing = null; draw(); running = false; exec.disabled = false;
    board.classList.remove('running'); board.classList.add('finished');
    state('succeeded', 'done');
    line(`✓ run finished in ${((performance.now() - t0) / 1000).toFixed(1)}s (sample)`, true);
    select('row');
  }

  exec.addEventListener('click', () => {
    if (running) return;
    reset(); running = true; exec.disabled = true; board.classList.add('running'); state('running', 'run');
    const t0 = performance.now();
    line('▶ execution started');
    if (reduceMotion) { order.forEach((id, i) => { mark(id, i); line(`✓ ${nodes[id].querySelector('strong').textContent}`, true); }); finish(t0); return; }
    let i = 0;
    const step = () => {
      if (i >= order.length) { finish(t0); return; }
      const id = order[i]; flowing = id; nodes[id].classList.add('active'); draw();
      setTimeout(() => {
        mark(id, i); line(`✓ ${nodes[id].querySelector('strong').textContent}${id === 'dup' ? ' → new invoice' : ''}`, true);
        select(id); i++; flowing = null; draw(); setTimeout(step, 160);
      }, 620);
    };
    step();
  });

  // Click selects; on wide screens, drag moves the node and the wires follow.
  Object.values(nodes).forEach(n => {
    let sx, sy, ox, oy, moved = false, pid = null;
    n.addEventListener('pointerdown', e => {
      if (phone.matches || e.button !== 0) return;
      pid = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false;
      ox = n.offsetLeft; oy = n.offsetTop;
    });
    n.addEventListener('pointermove', e => {
      if (pid !== e.pointerId) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { moved = true; n.setPointerCapture(pid); n.classList.add('dragging'); }
      const W = board.clientWidth, H = board.clientHeight;
      const x = Math.min(Math.max(ox + dx, 6), W - n.offsetWidth - 6), y = Math.min(Math.max(oy + dy, 10), H - n.offsetHeight - 6);
      n.style.setProperty('--x', (x / W * 100).toFixed(2) + '%'); n.style.setProperty('--y', (y / H * 100).toFixed(2) + '%');
      draw();
    });
    const end = e => { if (pid !== e.pointerId) return; pid = null; n.classList.remove('dragging'); };
    n.addEventListener('pointerup', end); n.addEventListener('pointercancel', end);
    n.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; return; } select(n.dataset.id); });
  });

  new ResizeObserver(draw).observe(board);
  phone.addEventListener('change', draw);
  document.fonts?.ready.then(draw);
  draw(); select('mail');
}
