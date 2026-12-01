// Case study pages: split-text heading and the page curtain.
import { initSplit } from './split.js';
import { initCurtain } from './curtain.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
initCurtain({ reduceMotion });
initSplit('main h1', { reduceMotion });
