// Entry point. Each section's effect plugs in here.
import { initNetwork } from './net.js';
import { initSplit } from './split.js';
import { initRun } from './run.js';
import { initWipes } from './reveal.js';
import { initHoverPreviews } from './hover.js';
import { initCurtain } from './curtain.js';
import { initRecompose } from './recompose.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

initNetwork(document.getElementById('net'), { reduceMotion });
initSplit('main h1, main h2', { reduceMotion });

initRun(document.getElementById('run'), { reduceMotion });
initWipes('.shot.wipe', { reduceMotion });
initHoverPreviews('[data-prev]');

initCurtain({ reduceMotion });
initRecompose(document.getElementById('stage'), document.getElementById('stageUrl'), { reduceMotion });
const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
