// Entry point. Each section's effect plugs in here.
import { initNetwork } from './net.js';
import { initSplit } from './split.js';
import { initRun } from './run.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

initNetwork(document.getElementById('net'), { reduceMotion });
initSplit('main h1, main h2', { reduceMotion });

initRun(document.getElementById('run'), { reduceMotion });
