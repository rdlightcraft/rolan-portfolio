// "Websites that move": a mock site whose blocks glide between three layouts every 2.6s.
// Each block is a full-size box moved with translate + scale, so only transform animates.
const LAYOUTS = [
  [[6,10,52,14],[6,30,40,6],[6,44,18,8],[62,10,32,60],[6,76,26,16],[36,76,26,16],[66,76,28,16]],
  [[20,14,60,16],[30,34,40,5],[41,44,18,8],[6,60,88,34],[8,64,26,26],[37,64,26,26],[66,64,26,26]],
  [[6,52,70,20],[6,76,34,5],[6,86,14,7],[0,0,100,46],[60,8,30,10],[60,22,22,6],[82,76,12,18]],
];
const NAMES = ['yourbrand.com', 'studio-launch.com', 'cafe-opening.ph'];

export function initRecompose(stage, url, { reduceMotion }) {
  if (!stage) return;
  const blocks = [...stage.querySelectorAll('b')];
  const apply = i => {
    LAYOUTS[i].forEach(([x, y, w, h], k) => {
      // translate is relative to the block (= stage size), scale shrinks it to w% x h%
      blocks[k].style.transform = `translate(${x}%, ${y}%) scale(${w / 100}, ${h / 100})`;
    });
    if (url) url.textContent = NAMES[i];
  };
  apply(0);
  if (reduceMotion) return;
  let i = 0, visible = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);
  setInterval(() => { if (!visible || document.hidden) return; i = (i + 1) % LAYOUTS.length; apply(i); }, 2600);
}
