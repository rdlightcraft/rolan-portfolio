// Entry point. Each section's effect plugs in here.
import { initNetwork } from './net.js';
import { initSplit } from './split.js';
import { initRun } from './run.js';
import { initWipes } from './reveal.js';
import { initCurtain } from './curtain.js';
import { initRecompose } from './recompose.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

initNetwork(document.getElementById('net'), { reduceMotion });
initSplit('main h1, main h2', { reduceMotion });

initRun(document.getElementById('run'), { reduceMotion });
initWipes('.shot.wipe', { reduceMotion });

initCurtain({ reduceMotion });
initRecompose(document.getElementById('stage'), document.getElementById('stageUrl'), { reduceMotion });
const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

// Phone menu: the nav links fold into a Menu button under 860px.
const menuBtn = document.querySelector('.menu-btn'), links = document.getElementById('site-links');
if (menuBtn && links) {
  const set = open => { menuBtn.setAttribute('aria-expanded', String(open)); links.classList.toggle('open', open); };
  menuBtn.addEventListener('click', () => set(menuBtn.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
}
