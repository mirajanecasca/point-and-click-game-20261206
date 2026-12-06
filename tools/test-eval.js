// Full playthrough test: drives the real game with real pointer clicks, from the
// title screen to the dawn win, and returns a snapshot after every step.
(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const click = (x, y) => {
    const c = document.getElementById('game');
    c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true }));
  };
  const key = (k) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  const log = [];
  const snap = (label) => log.push({ step: label, screen: __game.screen, scene: __game.scene, inv: [...__game.inventory], flags: { ...__game.flags }, dialogue: __game.dialogue.text.slice(0, 50), heroX: +__game.hero.x.toFixed(2) });
  snap('loaded');
  click(640, 240); await sleep(400); snap('title-click');
  click(563, 293); await sleep(1800); snap('rowboat');
  click(179, 211); await sleep(3000); snap('cottage-door');
  click(256, 194); await sleep(3500); snap('drawer');
  click(922, 147); await sleep(3000); snap('oil-shelf');
  click(640, 211); await sleep(2000); snap('fireplace');
  click(77, 217); await sleep(3000); snap('cottage-exit');
  click(1024, 217); await sleep(2500); snap('lighthouse-door-1');
  click(1024, 217); await sleep(2000); snap('lighthouse-door-2');
  click(640, 159); await sleep(2000); snap('lamp-pour');
  click(640, 159); await sleep(4500); snap('lamp-strike');
  // Keyboard: restart with R, then Tab + Enter on the title screen path.
  key('r'); await sleep(500); snap('restart');
  return log;
})()
