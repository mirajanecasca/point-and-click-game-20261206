// Restart regression test: win the game, press R, then play again and confirm
// the fresh state actually moves, collects and speaks.
(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const click = (x, y) => {
    const c = document.getElementById('game');
    c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true }));
  };
  const key = (k) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  const log = [];
  const snap = (label) => log.push({ step: label, screen: __game.screen, scene: __game.scene, inv: [...__game.inventory], time: +__game.time.toFixed(1), dialogue: __game.dialogue.text.slice(0, 40), heroX: +__game.hero.x.toFixed(2) });
  click(640, 240); await sleep(300);
  // Fast win through the same staged rules the screenshots use.
  __game.instant = true;
  __game.collect('rope', null); __game.collect('key', null);
  __game.changeScene('cottage');
  __game.hotspots().find((h) => h.id === 'oilShelf').act();
  __game.hotspots().find((h) => h.id === 'fireplace').act();
  __game.changeScene('cliff');
  __game.hotspots().find((h) => h.id === 'lighthouseDoor').act();
  __game.changeScene('lamp');
  __game.hotspots().find((h) => h.id === 'greatLamp').act();
  __game.hotspots().find((h) => h.id === 'greatLamp').act();
  __game.instant = false;
  await sleep(3500); snap('won');
  key('r'); await sleep(800); snap('restarted');
  click(563, 293); await sleep(1800); snap('rowboat-after-restart');
  // Keyboard walk + Tab focus + Enter on a hotspot.
  key('Tab'); await sleep(200);
  snap('tab-focus');
  key('Enter'); await sleep(2500); snap('enter-activates');
  return log;
})()
