// "Watch one run": press Run it and a sample invoice email goes through the five workflow steps.
// The fields are read off the invoice, checked, matched against the sheet for duplicates,
// and then written as a new row in the sample "AP Invoices" sheet. Example data only.
// Reduced motion: the run completes at once, with no stepping.
const LINES = [
  'new email from billing@acme-supplies.example · "Invoice INV-2041"',
  'read vendor, invoice no., date, 6 line items, total ₱18,450.00',
  'line items add up to the total · date valid · vendor known',
  'INV-2041 not in the sheet yet · ok to save',
  'row 214 written to "AP Invoices" · done in 28.4s',
];
const ROW = { vendor: 'Acme Supplies', no: 'INV-2041', date: '2026-11-28', total: '₱18,450.00' };
const STEP = 900;

export function initRun(section, { reduceMotion }) {
  if (!section) return;
  const nodes = [...section.querySelectorAll('.node')];
  const bar = section.querySelector('.bar'), log = section.querySelector('.log'), btn = section.querySelector('.run');
  const mail = section.querySelector('.mail'), fields = [...section.querySelectorAll('.inv [data-f]')];
  const sheet = section.querySelector('.sheet'), row = section.querySelector('tr.new');
  const cells = [...row.querySelectorAll('[data-k]')], oldRows = [...sheet.querySelectorAll('tbody tr:not(.new)')];
  const stamp = i => '09:42:' + String(14 + Math.round(i * 7.1)).padStart(2, '0');
  const line = i => { const d = document.createElement('div'); d.innerHTML = `<span class="t">${stamp(i)}</span> ${i === LINES.length - 1 ? '<span class="ok">✓</span> ' : ''}`; d.append(LINES[i]); log.append(d); };
  const barTo = k => { bar.style.transform = `scaleX(${k <= 1 ? 0 : (k - 1) / (nodes.length - 1)})`; };

  function reset() {
    nodes.forEach(n => n.classList.remove('on')); barTo(0);
    mail.classList.remove('in', 'done'); fields.forEach(f => f.classList.remove('x', 'ok'));
    oldRows.forEach(r => r.classList.remove('scan')); row.classList.remove('in', 'flash');
    cells.forEach(c => { c.textContent = ''; c.classList.remove('typed'); });
    log.innerHTML = '<div><span class="t">--:--:--</span> waiting for an invoice…</div>';
  }

  // What each step does to the invoice and the sheet.
  const acts = [
    () => mail.classList.add('in'),
    () => fields.forEach((f, i) => setTimeout(() => f.classList.add('x'), reduceMotion ? 0 : i * 110)),
    () => fields.forEach(f => f.classList.add('ok')),
    () => oldRows.forEach((r, i) => setTimeout(() => r.classList.add('scan'), reduceMotion ? 0 : i * 160)),
    () => {
      mail.classList.add('done'); oldRows.forEach(o => o.classList.remove('scan')); row.classList.add('in');
      cells.forEach((c, i) => setTimeout(() => { c.textContent = ROW[c.dataset.k]; c.classList.add('typed'); }, reduceMotion ? 0 : 80 + i * 120));
      setTimeout(() => row.classList.add('flash'), reduceMotion ? 0 : 600);
    },
  ];
  const doStep = i => { nodes[i].classList.add('on'); barTo(i + 1); if (i === 0) log.innerHTML = ''; line(i); acts[i](); };

  let timers = [];
  function play() {
    timers.forEach(clearTimeout); timers = []; reset();
    if (reduceMotion) { nodes.forEach((_, i) => doStep(i)); btn.firstChild.textContent = '↻'; btn.lastChild.textContent = ' Run again'; return; }
    btn.disabled = true;
    nodes.forEach((_, i) => timers.push(setTimeout(() => {
      doStep(i);
      if (i === nodes.length - 1) timers.push(setTimeout(() => { btn.disabled = false; btn.lastChild.textContent = ' Run again'; btn.firstChild.textContent = '↻'; }, 700));
    }, 250 + i * STEP)));
  }
  btn.addEventListener('click', play);
  reset();
}
