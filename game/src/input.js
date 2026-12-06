// The Lantern Keeper of Pulau Senja — mouse and keyboard input.
// Clicks map to the scene, the dialogue bar and the inventory strip; hovering a
// hotspot shows its verb, and the keyboard can play the whole game alone.
import { layout } from './render.js';
import { isMuted, setMuted, sfx, unlockAudio } from './audio.js';

export function attachInput(canvas, world) {
  const statusEl = document.getElementById('status');
  let lastMouse = { x: -1, y: -1 };

  function scenePoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top, w: rect.width, h: rect.height };
  }

  function hotspotAt(p) {
    const L = layout(p.w, p.h);
    const s = L.scene;
    if (p.y < s.y || p.y > s.y + s.h) return null;
    let best = null;
    let bestD = Infinity;
    world.hotspots().forEach((hs) => {
      const x = s.x + hs.x * s.w;
      const y = s.y + hs.y * s.h;
      const d = Math.hypot(p.x - x, p.y - y);
      const hit = Math.max(26, hs.r * Math.min(s.w, s.h) * 2.4);
      if (d < hit && d < bestD) {
        best = hs;
        bestD = d;
      }
    });
    return best;
  }

  function inventoryAt(p) {
    const L = layout(p.w, p.h);
    const inv = L.inv;
    if (p.y < inv.y + 12 || p.y > inv.y + 12 + 58) return -1;
    const startX = 320;
    const slot = 58;
    const gap = 10;
    for (let i = 0; i < 6; i += 1) {
      const x = startX + i * (slot + gap);
      if (p.x >= x && p.x <= x + slot) return i;
    }
    return -1;
  }

  function begin() {
    unlockAudio();
    if (world.screen === 'title') world.start();
  }

  canvas.addEventListener('pointermove', (ev) => {
    const p = scenePoint(ev.clientX, ev.clientY);
    lastMouse = p;
    const hs = hotspotAt(p);
    world.hover = hs ? hs.id : null;
    canvas.style.cursor = hs ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (ev) => {
    begin();
    if (world.screen !== 'play') return;
    const p = scenePoint(ev.clientX, ev.clientY);
    const L = layout(p.w, p.h);
    const slot = inventoryAt(p);
    if (slot >= 0) {
      const item = world.inventory[slot];
      if (item) world.select(item);
      return;
    }
    const hs = hotspotAt(p);
    if (hs) {
      world.clickHotspot(hs);
      return;
    }
    if (p.y >= L.scene.y && p.y <= L.scene.y + L.scene.h) {
      world.clickGround(p.x / p.w);
    }
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && world.screen === 'title') {
      begin();
      return;
    }
    if (world.screen === 'won' && (ev.key === 'r' || ev.key === 'R')) {
      world.restart();
      return;
    }
    if (ev.key === 'h' || ev.key === 'H') {
      if (world.screen === 'play') world.screen = 'help';
      else if (world.screen === 'help') world.screen = 'play';
      return;
    }
    if (ev.key === 'Escape' && world.screen === 'help') {
      world.screen = 'play';
      return;
    }
    if (ev.key === 'm' || ev.key === 'M') {
      setMuted(!isMuted());
      return;
    }
    if (world.screen !== 'play') return;
    begin();
    const list = world.hotspots();
    if (ev.key === 'Tab') {
      ev.preventDefault();
      world.focusIndex = (world.focusIndex + 1) % list.length;
      world.hover = list[world.focusIndex].id;
      return;
    }
    if (ev.key === 'Enter' || ev.key === ' ') {
      const hs = world.focusIndex >= 0 ? list[world.focusIndex] : null;
      if (hs) world.clickHotspot(hs);
      return;
    }
    if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
      world.hero.facing = -1;
      world.walkTo(Math.max(0.04, world.hero.x - 0.08));
      return;
    }
    if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
      world.hero.facing = 1;
      world.walkTo(Math.min(0.96, world.hero.x + 0.08));
      return;
    }
    const num = Number.parseInt(ev.key, 10);
    if (num >= 1 && num <= 6) {
      const item = world.inventory[num - 1];
      if (item) world.select(item);
      return;
    }
    if (ev.key === 'Escape') world.selected = null;
  });

  return {
    syncStatus(text) {
      if (statusEl && statusEl.textContent !== text) statusEl.textContent = text;
    },
  };
}
