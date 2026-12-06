// The Lantern Keeper of Pulau Senja — canvas painting.
// Everything is drawn with the 2D canvas API from seeded streams, so the scenes
// are painted, deterministic and need no image files. Layout is responsive: a
// top bar, the painted scene, a dialogue bar and the inventory strip.
import { GAME_SUBTITLE, GAME_TITLE, ITEMS, SCENES } from './config.js';
import { stream } from './random.js';

const STARS = stream(7, 90);
const SPARKS = stream(21, 60);
const GRAIN = stream(99, 240);

export function layout(w, h) {
  const top = 42;
  const invH = 84;
  const dlgH = 62;
  return {
    w, h, top,
    scene: { x: 0, y: top, w, h: h - top - dlgH - invH },
    dlg: { x: 0, y: h - dlgH - invH, w, h: dlgH },
    inv: { x: 0, y: h - invH, w, h: invH },
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function pill(ctx, x, y, text, font, fg, bg) {
  ctx.font = font;
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = bg;
  rr(ctx, x - w / 2, y - 11, w, 22, 11);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
}

function sky(ctx, s, colors, t) {
  const g = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.55, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.fillRect(s.x, s.y, s.w, s.h);
  // Stars, steady in the upper sky.
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  for (let i = 0; i < 45; i += 1) {
    const sx = s.x + STARS[i * 2] * s.w;
    const sy = s.y + STARS[i * 2 + 1] * s.h * 0.42;
    const tw = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.7);
    ctx.globalAlpha = 0.25 + 0.55 * tw;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function sunOrMoon(ctx, s, kind, t) {
  if (kind === 'moon') {
    const x = s.x + s.w * 0.56;
    const y = s.y + s.h * 0.16;
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 70);
    glow.addColorStop(0, 'rgba(255,246,220,0.5)');
    glow.addColorStop(1, 'rgba(255,246,220,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 70, y - 70, 140, 140);
    ctx.fillStyle = '#f7efce';
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(200,190,150,0.7)';
    ctx.beginPath();
    ctx.arc(x - 6, y - 4, 4, 0, Math.PI * 2);
    ctx.arc(x + 7, y + 6, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const x = s.x + s.w * 0.5;
    const y = s.y + s.h * 0.24;
    const glow = ctx.createRadialGradient(x, y, 6, x, y, 130);
    glow.addColorStop(0, 'rgba(255,214,140,0.75)');
    glow.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 130, y - 130, 260, 260);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sea(ctx, s, color, t) {
  const y0 = s.y + s.h * 0.62;
  const g = ctx.createLinearGradient(0, y0, 0, s.y + s.h);
  g.addColorStop(0, color);
  g.addColorStop(1, '#141c2e');
  ctx.fillStyle = g;
  ctx.fillRect(s.x, y0, s.w, s.y + s.h - y0);
  ctx.strokeStyle = 'rgba(255,220,170,0.28)';
  ctx.lineWidth = 1.5;
  for (let row = 0; row < 4; row += 1) {
    const y = y0 + 10 + row * 13;
    ctx.beginPath();
    for (let x = 0; x <= s.w; x += 14) {
      const yy = y + Math.sin(x * 0.02 + t * 0.9 + row * 2.1) * 2.5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Sparkles on the water, seeded and steady.
  ctx.fillStyle = 'rgba(255,230,180,0.5)';
  for (let i = 0; i < 24; i += 1) {
    const sx = s.x + SPARKS[i * 2] * s.w;
    const sy = y0 + 6 + SPARKS[i * 2 + 1] * (s.h * 0.34);
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.8 + i));
    ctx.globalAlpha = tw * 0.6;
    ctx.fillRect(sx, sy, 3, 1.5);
  }
  ctx.globalAlpha = 1;
}

// ---- the hero: Nara, keeper of the lamp -----------------------------------
function drawHero(ctx, s, world) {
  const hero = world.hero;
  const groundY = s.y + s.h * world.groundY();
  const hgt = s.h * 0.3;
  const x = s.x + hero.x * s.w;
  const bob = hero.walking ? Math.abs(Math.sin(hero.bob)) * hgt * 0.03 : Math.sin(world.time * 1.4) * hgt * 0.008;
  const y = groundY - bob;
  const dir = hero.facing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Lantern glow in her hand.
  const glow = ctx.createRadialGradient(14, -hgt * 0.42, 2, 14, -hgt * 0.42, hgt * 0.55);
  glow.addColorStop(0, 'rgba(255,214,130,0.55)');
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(14 - hgt * 0.55, -hgt * 0.97, hgt * 1.1, hgt * 1.1);
  // Cloak.
  const cloak = ctx.createLinearGradient(0, -hgt, 0, 0);
  cloak.addColorStop(0, '#2f6f6a');
  cloak.addColorStop(1, '#1d4542');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-hgt * 0.16, -hgt * 0.62);
  ctx.quadraticCurveTo(-hgt * 0.24, -hgt * 0.2, -hgt * 0.2, 0);
  ctx.lineTo(hgt * 0.2, 0);
  ctx.quadraticCurveTo(hgt * 0.24, -hgt * 0.2, hgt * 0.16, -hgt * 0.62);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#2f6f6a';
  ctx.beginPath();
  ctx.arc(0, -hgt * 0.72, hgt * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a22';
  ctx.beginPath();
  ctx.arc(2, -hgt * 0.71, hgt * 0.115, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9c4';
  ctx.beginPath();
  ctx.arc(6, -hgt * 0.73, 1.6, 0, Math.PI * 2);
  ctx.arc(11, -hgt * 0.73, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Scarf.
  ctx.strokeStyle = '#e08a5a';
  ctx.lineWidth = hgt * 0.045;
  ctx.beginPath();
  ctx.moveTo(-hgt * 0.1, -hgt * 0.6);
  ctx.quadraticCurveTo(hgt * 0.12, -hgt * 0.56, hgt * 0.14, -hgt * 0.48);
  ctx.stroke();
  // Arm holding the lantern.
  ctx.strokeStyle = '#1d4542';
  ctx.lineWidth = hgt * 0.05;
  ctx.beginPath();
  ctx.moveTo(hgt * 0.08, -hgt * 0.52);
  ctx.lineTo(hgt * 0.2, -hgt * 0.4);
  ctx.stroke();
  // The lantern itself.
  ctx.fillStyle = '#2a2118';
  rr(ctx, 8, -hgt * 0.5, 13, 16, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(10.5, -hgt * 0.5 + 3, 8, 10);
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(10, -hgt * 0.5 - 2, 9, 3);
  ctx.restore();
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, groundY + 3, hgt * 0.2, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---- scene painters -------------------------------------------------------
function paintCliff(ctx, s, world, t) {
  const sc = SCENES.cliff;
  sky(ctx, s, sc.sky, t);
  sunOrMoon(ctx, s, 'moon', t);
  sea(ctx, s, sc.sea, t);
  // Distant headland.
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.moveTo(s.x, s.y + s.h * 0.62);
  ctx.lineTo(s.x + s.w * 0.3, s.y + s.h * 0.5);
  ctx.lineTo(s.x + s.w * 0.52, s.y + s.h * 0.62);
  ctx.closePath();
  ctx.fill();
  // Cliff ground.
  ctx.fillStyle = sc.ground;
  ctx.beginPath();
  ctx.moveTo(s.x, s.y + s.h * 0.78);
  ctx.quadraticCurveTo(s.x + s.w * 0.3, s.y + s.h * 0.7, s.x + s.w * 0.55, s.y + s.h * 0.8);
  ctx.quadraticCurveTo(s.x + s.w * 0.8, s.y + s.h * 0.88, s.x + s.w, s.y + s.h * 0.82);
  ctx.lineTo(s.x + s.w, s.y + s.h);
  ctx.lineTo(s.x, s.y + s.h);
  ctx.closePath();
  ctx.fill();
  // Winding path.
  ctx.strokeStyle = '#6a5560';
  ctx.lineWidth = Math.max(3, s.h * 0.03);
  ctx.beginPath();
  ctx.moveTo(s.x + s.w * 0.08, s.y + s.h * 0.99);
  ctx.quadraticCurveTo(s.x + s.w * 0.35, s.y + s.h * 0.86, s.x + s.w * 0.62, s.y + s.h * 0.94);
  ctx.quadraticCurveTo(s.x + s.w * 0.82, s.y + s.h * 0.98, s.x + s.w * 0.95, s.y + s.h * 0.9);
  ctx.stroke();
  // Cottage, left.
  const cx = s.x + s.w * 0.05;
  const cy = s.y + s.h * 0.42;
  const cw = s.w * 0.17;
  const ch = s.h * 0.3;
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(cx, cy, cw, ch);
  ctx.fillStyle = '#3a2a22';
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy);
  ctx.lineTo(cx + cw / 2, cy - s.h * 0.12);
  ctx.lineTo(cx + cw + 6, cy);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(cx + cw * 0.16, cy + ch * 0.24, cw * 0.2, ch * 0.26);
  ctx.fillRect(cx + cw * 0.64, cy + ch * 0.24, cw * 0.2, ch * 0.26);
  ctx.strokeStyle = '#2a1c14';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx + cw * 0.16, cy + ch * 0.24, cw * 0.2, ch * 0.26);
  ctx.strokeRect(cx + cw * 0.64, cy + ch * 0.24, cw * 0.2, ch * 0.26);
  ctx.fillStyle = '#2a1c14';
  ctx.fillRect(cx + cw * 0.42, cy + ch * 0.52, cw * 0.18, ch * 0.48);
  // Lighthouse tower, right.
  const tx = s.x + s.w * 0.74;
  const tw = s.w * 0.11;
  const ty = s.y + s.h * 0.06;
  const th = s.h * 0.72;
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath();
  ctx.moveTo(tx, ty + th);
  ctx.lineTo(tx + tw * 0.12, ty);
  ctx.lineTo(tx + tw * 0.88, ty);
  ctx.lineTo(tx + tw, ty + th);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b84a3a';
  ctx.fillRect(tx + tw * 0.06, ty + th * 0.34, tw * 0.88, th * 0.16);
  ctx.fillRect(tx + tw * 0.03, ty + th * 0.68, tw * 0.94, th * 0.16);
  // Lamp room + cap.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(tx - tw * 0.08, ty - s.h * 0.07, tw * 1.16, s.h * 0.08);
  const lampOn = world.flags.lampLit;
  ctx.fillStyle = lampOn ? '#ffe9a8' : '#3a3230';
  ctx.fillRect(tx + tw * 0.08, ty - s.h * 0.06, tw * 0.84, s.h * 0.06);
  if (lampOn) {
    const beam = ctx.createLinearGradient(tx + tw / 2, ty, tx + tw / 2 + s.w * 0.4, ty - s.h * 0.1);
    beam.addColorStop(0, 'rgba(255,233,168,0.5)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(tx + tw / 2, ty - s.h * 0.03);
    ctx.lineTo(tx + tw / 2 + s.w * 0.42, ty - s.h * 0.16);
    ctx.lineTo(tx + tw / 2 + s.w * 0.42, ty + s.h * 0.04);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#b84a3a';
  ctx.beginPath();
  ctx.moveTo(tx - tw * 0.12, ty - s.h * 0.07);
  ctx.lineTo(tx + tw / 2, ty - s.h * 0.15);
  ctx.lineTo(tx + tw * 1.12, ty - s.h * 0.07);
  ctx.closePath();
  ctx.fill();
  // Tower door.
  ctx.fillStyle = '#2a1c14';
  ctx.fillRect(tx + tw * 0.32, ty + th - s.h * 0.14, tw * 0.36, s.h * 0.14);
  // Rowboat on the shore.
  const bx = s.x + s.w * 0.38;
  const by = s.y + s.h * 0.9;
  ctx.fillStyle = '#7a4a30';
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.quadraticCurveTo(bx + s.w * 0.05, by + s.h * 0.05, bx + s.w * 0.1, by);
  ctx.lineTo(bx + s.w * 0.09, by - s.h * 0.03);
  ctx.lineTo(bx + s.w * 0.01, by - s.h * 0.03);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a3420';
  ctx.beginPath();
  ctx.moveTo(bx + s.w * 0.02, by - s.h * 0.03);
  ctx.lineTo(bx + s.w * 0.08, by - s.h * 0.03);
  ctx.stroke();
  // Stone lantern.
  const lx = s.x + s.w * 0.62;
  const ly = s.y + s.h * 0.74;
  ctx.fillStyle = '#8a8578';
  ctx.fillRect(lx - 8, ly, 16, s.h * 0.1);
  ctx.fillRect(lx - 12, ly - 10, 24, 10);
  ctx.fillStyle = '#ffb84d';
  ctx.fillRect(lx - 6, ly - 22, 12, 12);
  ctx.fillStyle = '#8a8578';
  ctx.beginPath();
  ctx.moveTo(lx - 12, ly - 22);
  ctx.lineTo(lx, ly - 32);
  ctx.lineTo(lx + 12, ly - 22);
  ctx.closePath();
  ctx.fill();
  // A gull in the sky.
  const gx = s.x + s.w * 0.3 + Math.sin(t * 0.4) * 12;
  const gy = s.y + s.h * 0.16 + Math.sin(t * 0.7) * 4;
  ctx.strokeStyle = '#1c1c28';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx - 10, gy);
  ctx.quadraticCurveTo(gx - 4, gy - 6, gx, gy);
  ctx.quadraticCurveTo(gx + 4, gy - 6, gx + 10, gy);
  ctx.stroke();
}

function paintCottage(ctx, s, world, t) {
  const sc = SCENES.cottage;
  // Warm wall and floor.
  const wall = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
  wall.addColorStop(0, '#5a3a34');
  wall.addColorStop(1, '#3a2622');
  ctx.fillStyle = wall;
  ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(s.x, s.y + s.h * 0.78, s.w, s.h * 0.22);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 5; i += 1) {
    const y = s.y + s.h * (0.8 + i * 0.045);
    ctx.beginPath();
    ctx.moveTo(s.x, y);
    ctx.lineTo(s.x + s.w, y);
    ctx.stroke();
  }
  // Window with the dusk sea.
  const wx = s.x + s.w * 0.84;
  const wy = s.y + s.h * 0.12;
  const ww = s.w * 0.11;
  const wh = s.h * 0.34;
  const wg = ctx.createLinearGradient(0, wy, 0, wy + wh);
  wg.addColorStop(0, '#2b3a67');
  wg.addColorStop(1, '#e08a5a');
  ctx.fillStyle = wg;
  ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = '#f7efce';
  ctx.beginPath();
  ctx.arc(wx + ww * 0.7, wy + wh * 0.24, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1c14';
  ctx.lineWidth = 4;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();
  // Fireplace, centre.
  const fx = s.x + s.w * 0.42;
  const fy = s.y + s.h * 0.42;
  const fw = s.w * 0.17;
  const fh = s.h * 0.4;
  const fireGlow = ctx.createRadialGradient(fx + fw / 2, fy + fh * 0.7, 4, fx + fw / 2, fy + fh * 0.7, fw);
  const flick = 0.35 + 0.12 * Math.sin(t * 7) + 0.06 * Math.sin(t * 13);
  fireGlow.addColorStop(0, `rgba(255,170,80,${flick})`);
  fireGlow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = fireGlow;
  ctx.fillRect(fx - fw, fy - fh * 0.4, fw * 3, fh * 1.6);
  ctx.fillStyle = '#6a5a4a';
  ctx.fillRect(fx, fy, fw, fh);
  ctx.fillStyle = '#2a1c14';
  ctx.beginPath();
  ctx.arc(fx + fw / 2, fy + fh * 0.68, fw * 0.3, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff9a3a';
  ctx.beginPath();
  ctx.moveTo(fx + fw * 0.32, fy + fh * 0.68);
  ctx.quadraticCurveTo(fx + fw * 0.5, fy + fh * (0.34 + 0.04 * Math.sin(t * 9)), fx + fw * 0.68, fy + fh * 0.68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.moveTo(fx + fw * 0.4, fy + fh * 0.68);
  ctx.quadraticCurveTo(fx + fw * 0.5, fy + fh * (0.48 + 0.03 * Math.sin(t * 11)), fx + fw * 0.6, fy + fh * 0.68);
  ctx.closePath();
  ctx.fill();
  // Mantel with the flint.
  ctx.fillStyle = '#4a3a2c';
  ctx.fillRect(fx - 8, fy - 10, fw + 16, 10);
  if (!world.flags.got_flint) {
    ctx.fillStyle = '#c8ccd2';
    ctx.beginPath();
    ctx.moveTo(fx + fw * 0.7, fy - 16);
    ctx.lineTo(fx + fw * 0.82, fy - 10);
    ctx.lineTo(fx + fw * 0.7, fy - 10);
    ctx.closePath();
    ctx.fill();
  }
  // Drawer cabinet, left.
  const dx = s.x + s.w * 0.12;
  const dy = s.y + s.h * 0.44;
  ctx.fillStyle = '#6a4a30';
  ctx.fillRect(dx, dy, s.w * 0.13, s.h * 0.36);
  ctx.fillStyle = '#7a5a3a';
  ctx.fillRect(dx + 6, dy + 8, s.w * 0.13 - 12, s.h * 0.14);
  ctx.fillRect(dx + 6, dy + s.h * 0.18, s.w * 0.13 - 12, s.h * 0.14);
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.arc(dx + s.w * 0.065, dy + s.h * 0.11, 3.5, 0, Math.PI * 2);
  ctx.arc(dx + s.w * 0.065, dy + s.h * 0.27, 3.5, 0, Math.PI * 2);
  ctx.fill();
  if (!world.flags.got_key) {
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.arc(dx + s.w * 0.1, dy - 6, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Oil shelf, right.
  const sx = s.x + s.w * 0.66;
  const sy = s.y + s.h * 0.3;
  ctx.fillStyle = '#4a3a2c';
  ctx.fillRect(sx, sy, s.w * 0.14, 8);
  if (!world.flags.got_oil) {
    ctx.fillStyle = '#7a5a2a';
    rr(ctx, sx + s.w * 0.05, sy - 26, 16, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(sx + s.w * 0.05 + 5, sy - 32, 6, 7);
  }
  ctx.fillStyle = '#8a6a4a';
  ctx.beginPath();
  ctx.arc(sx + s.w * 0.1, sy - 8, 7, 0, Math.PI * 2);
  ctx.fill();
  // Rug.
  ctx.fillStyle = '#7a3a3a';
  ctx.beginPath();
  ctx.ellipse(s.x + s.w * 0.5, s.y + s.h * 0.88, s.w * 0.16, s.h * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(s.x + s.w * 0.5, s.y + s.h * 0.88, s.w * 0.13, s.h * 0.045, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Mochi the cat, curled on the rug.
  const catX = s.x + s.w * 0.64;
  const catY = s.y + s.h * 0.86;
  ctx.fillStyle = '#e8a04a';
  ctx.beginPath();
  ctx.ellipse(catX, catY, 20, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(catX + 16, catY - 8, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(catX + 10, catY - 16);
  ctx.lineTo(catX + 13, catY - 24);
  ctx.lineTo(catX + 16, catY - 16);
  ctx.moveTo(catX + 17, catY - 16);
  ctx.lineTo(catX + 20, catY - 24);
  ctx.lineTo(catX + 23, catY - 16);
  ctx.fill();
  ctx.fillStyle = '#2a1c14';
  ctx.beginPath();
  ctx.arc(catX + 19, catY - 9, 1.4, 0, Math.PI * 2);
  ctx.arc(catX + 23, catY - 9, 1.4, 0, Math.PI * 2);
  ctx.fill();
  // Door, far left.
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(s.x + s.w * 0.02, s.y + s.h * 0.34, s.w * 0.06, s.h * 0.48);
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.arc(s.x + s.w * 0.065, s.y + s.h * 0.6, 3, 0, Math.PI * 2);
  ctx.fill();
}

function paintLamp(ctx, s, world, t) {
  const lit = world.flags.lampLit;
  const dawn = world.scene === 'dawn';
  const sc = dawn ? SCENES.dawn : SCENES.lamp;
  // Round room walls.
  const wall = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
  wall.addColorStop(0, dawn ? '#8a5a4a' : '#2c2438');
  wall.addColorStop(1, dawn ? '#e08a5a' : '#1a1426');
  ctx.fillStyle = wall;
  ctx.fillRect(s.x, s.y, s.w, s.h);
  // Arched windows with night sky or dawn.
  for (const wx of [0.08, 0.84]) {
    const x = s.x + s.w * wx;
    const y = s.y + s.h * 0.1;
    const w = s.w * 0.09;
    const h = s.h * 0.52;
    const wg = ctx.createLinearGradient(0, y, 0, y + h);
    if (dawn) {
      wg.addColorStop(0, '#f7c873');
      wg.addColorStop(1, '#e86a6a');
    } else {
      wg.addColorStop(0, '#1c2340');
      wg.addColorStop(1, '#8a5a7a');
    }
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0e0a18';
    ctx.lineWidth = 4;
    ctx.stroke();
    if (!dawn) {
      ctx.fillStyle = '#f7efce';
      ctx.beginPath();
      ctx.arc(x + w * 0.7, y + h * 0.22, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.72, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Floor.
  ctx.fillStyle = dawn ? '#6a4a3a' : '#241c30';
  ctx.fillRect(s.x, s.y + s.h * 0.8, s.w, s.h * 0.2);
  // The great lamp, centre.
  const lx = s.x + s.w * 0.5;
  const ly = s.y + s.h * 0.14;
  const lw = s.w * 0.2;
  const lh = s.h * 0.56;
  if (lit || dawn) {
    const sweep = dawn ? 0 : Math.sin(t * 0.5) * 0.5;
    const glow = ctx.createRadialGradient(lx, ly + lh * 0.45, 6, lx, ly + lh * 0.45, lw * 1.4);
    glow.addColorStop(0, 'rgba(255,220,140,0.8)');
    glow.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - lw * 1.4, ly - lh * 0.6, lw * 2.8, lh * 2.2);
    // Sweeping beam.
    ctx.save();
    ctx.translate(lx, ly + lh * 0.45);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, s.w * 0.45, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(s.w * 0.45, -s.h * 0.12);
    ctx.lineTo(s.w * 0.45, s.h * 0.12);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Brass pedestal.
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(lx - lw * 0.32, ly + lh * 0.86, lw * 0.64, s.h * 0.08);
  ctx.fillRect(lx - lw * 0.2, ly + lh * 0.72, lw * 0.4, s.h * 0.16);
  // Glass housing.
  ctx.fillStyle = lit || dawn ? 'rgba(255,233,168,0.9)' : 'rgba(160,180,200,0.28)';
  ctx.beginPath();
  ctx.moveTo(lx - lw * 0.3, ly + lh * 0.72);
  ctx.lineTo(lx - lw * 0.22, ly + lh * 0.1);
  ctx.lineTo(lx + lw * 0.22, ly + lh * 0.1);
  ctx.lineTo(lx + lw * 0.3, ly + lh * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Flame.
  if (lit || dawn) {
    const fl = 1 + 0.12 * Math.sin(t * 9);
    ctx.fillStyle = '#ff9a3a';
    ctx.beginPath();
    ctx.moveTo(lx - 10, ly + lh * 0.62);
    ctx.quadraticCurveTo(lx, ly + lh * (0.3 * fl), lx + 10, ly + lh * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(lx - 5, ly + lh * 0.62);
    ctx.quadraticCurveTo(lx, ly + lh * 0.44, lx + 5, ly + lh * 0.62);
    ctx.closePath();
    ctx.fill();
  }
  // Lens rings.
  ctx.strokeStyle = 'rgba(220,200,150,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(lx, ly + lh * (0.24 + i * 0.16), lw * (0.24 + i * 0.02), lh * 0.07, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Cap.
  ctx.fillStyle = '#5a3a2a';
  ctx.beginPath();
  ctx.moveTo(lx - lw * 0.26, ly + lh * 0.1);
  ctx.lineTo(lx, ly - s.h * 0.04);
  ctx.lineTo(lx + lw * 0.26, ly + lh * 0.1);
  ctx.closePath();
  ctx.fill();
  // Crank, right.
  const cx = s.x + s.w * 0.78;
  const cy = s.y + s.h * 0.6;
  ctx.fillStyle = '#6a5a4a';
  ctx.fillRect(cx - 4, cy - 30, 8, 60);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 14, cy - 12);
  ctx.stroke();
  // Wick ledge, left.
  const wx2 = s.x + s.w * 0.12;
  const wy2 = s.y + s.h * 0.5;
  ctx.fillStyle = '#4a3a2c';
  ctx.fillRect(wx2, wy2, s.w * 0.12, 7);
  if (!world.flags.got_wick) {
    ctx.strokeStyle = '#e8ddc0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx2 + 10, wy2 - 2);
    ctx.quadraticCurveTo(wx2 + 30, wy2 - 14, wx2 + 50, wy2 - 4);
    ctx.stroke();
  }
  // Stairs down, far right.
  ctx.fillStyle = '#3a2c44';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(s.x + s.w * (0.88 + i * 0.025), s.y + s.h * (0.82 - i * 0.05), s.w * 0.03, s.h * 0.03);
  }
}

// ---- hotspot markers ------------------------------------------------------
function drawHotspots(ctx, s, world, t) {
  const list = world.hotspots();
  const scale = Math.min(s.w, 900) / 900;
  list.forEach((hs, i) => {
    const x = s.x + hs.x * s.w;
    const y = s.y + hs.y * s.h;
    const focused = world.focusIndex === i;
    const hovered = world.hover === hs.id;
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.4 + i * 1.3);
    const r = 13 + pulse * 4;
    ctx.save();
    ctx.strokeStyle = hovered || focused ? '#ffe9a8' : `rgba(255,214,130,${0.55 + 0.4 * pulse})`;
    ctx.lineWidth = hovered || focused ? 3 : 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = hovered || focused ? '#ffe9a8' : 'rgba(255,214,130,0.9)';
    ctx.beginPath();
    ctx.moveTo(x, y - 6);
    ctx.lineTo(x + 5, y);
    ctx.lineTo(x, y + 6);
    ctx.lineTo(x - 5, y);
    ctx.closePath();
    ctx.fill();
    // Label pill, always visible so the scene reads as a point-and-click game.
    const label = hovered || focused ? `${hs.verb} — ${hs.label}` : hs.label;
    pill(ctx, x, y - r - 14, label, `600 ${Math.round(12 * scale + 3)}px Georgia, serif`, '#2a1c14', 'rgba(255,240,200,0.92)');
    ctx.restore();
  });
}

// ---- inventory icons ------------------------------------------------------
function drawItemIcon(ctx, x, y, size, item) {
  ctx.save();
  ctx.translate(x, y);
  const u = size / 24;
  if (item === 'key') {
    ctx.strokeStyle = '#e8c25a';
    ctx.fillStyle = '#e8c25a';
    ctx.lineWidth = 2.4 * u;
    ctx.beginPath();
    ctx.arc(-4 * u, -4 * u, 4.5 * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1 * u, -1 * u);
    ctx.lineTo(8 * u, 8 * u);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(5 * u, 5 * u);
    ctx.lineTo(8 * u, 2 * u);
    ctx.moveTo(8 * u, 8 * u);
    ctx.lineTo(10 * u, 6 * u);
    ctx.stroke();
  } else if (item === 'oil') {
    ctx.fillStyle = '#7a5a2a';
    rr(ctx, -7 * u, -4 * u, 14 * u, 13 * u, 3 * u);
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(-2 * u, -9 * u, 4 * u, 6 * u);
    ctx.fillStyle = '#e8c25a';
    ctx.fillRect(-5 * u, 1 * u, 10 * u, 3 * u);
  } else if (item === 'flint') {
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath();
    ctx.moveTo(-8 * u, 4 * u);
    ctx.lineTo(-2 * u, -8 * u);
    ctx.lineTo(8 * u, -2 * u);
    ctx.lineTo(2 * u, 8 * u);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.moveTo(-6 * u, -6 * u);
    ctx.lineTo(2 * u, -10 * u);
    ctx.lineTo(6 * u, -2 * u);
    ctx.stroke();
  } else if (item === 'rope') {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    ctx.arc(0, 0, 7 * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 3.5 * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(5 * u, 5 * u);
    ctx.quadraticCurveTo(10 * u, 8 * u, 9 * u, 3 * u);
    ctx.stroke();
  } else if (item === 'wick') {
    ctx.strokeStyle = '#e8ddc0';
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    ctx.moveTo(-8 * u, 6 * u);
    ctx.quadraticCurveTo(0, -10 * u, 8 * u, 4 * u);
    ctx.stroke();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(8 * u, 4 * u, 2.5 * u, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- the whole frame ------------------------------------------------------
export function render(ctx, world, w, h) {
  const L = layout(w, h);
  const t = world.time;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#14101c';
  ctx.fillRect(0, 0, w, h);

  const s = L.scene;
  if (world.scene === 'cliff') paintCliff(ctx, s, world, t);
  else if (world.scene === 'cottage') paintCottage(ctx, s, world, t);
  else paintLamp(ctx, s, world, t);

  drawHero(ctx, s, world);
  drawHotspots(ctx, s, world, t);

  // Painterly grain, seeded and steady.
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let i = 0; i < 120; i += 1) {
    ctx.fillRect(s.x + GRAIN[i * 2] * s.w, s.y + GRAIN[i * 2 + 1] * s.h, 1.5, 1.5);
  }
  // Vignette.
  const vg = ctx.createRadialGradient(w / 2, s.y + s.h / 2, Math.min(w, s.h) * 0.45, w / 2, s.y + s.h / 2, Math.max(w, s.h) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = vg;
  ctx.fillRect(s.x, s.y, s.w, s.h);

  // Top bar.
  ctx.fillStyle = '#1a1426';
  ctx.fillRect(0, 0, w, L.top);
  ctx.fillStyle = '#e8c25a';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(GAME_TITLE, 14, L.top / 2 + 1);
  ctx.fillStyle = '#c9b8a0';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Objective: ${world.objective}`, w / 2, L.top / 2 + 1);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9a8fa8';
  ctx.fillText(`${SCENES[world.scene].name}  ·  ${fmtTime(world.playTime)}`, w - 14, L.top / 2 + 1);

  // Dialogue bar.
  const d = L.dlg;
  ctx.fillStyle = '#241c2e';
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.fillStyle = '#3a2c44';
  ctx.fillRect(d.x, d.y, d.w, 2);
  const dlg = world.dialogue;
  if (dlg.text) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e8c25a';
    ctx.font = '700 14px Georgia, serif';
    ctx.fillText(dlg.speaker, 16, d.y + 20);
    ctx.fillStyle = '#f2e8d8';
    ctx.font = '15px Georgia, serif';
    const shown = dlg.text.slice(0, Math.floor(dlg.shown));
    ctx.fillText(shown, 16, d.y + 42);
    if (dlg.done) {
      ctx.fillStyle = '#e8c25a';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('▼', w - 16, d.y + 42);
      ctx.textAlign = 'left';
    }
  } else {
    ctx.fillStyle = '#9a8fa8';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Click a glowing hotspot — or walk with the arrow keys. Tab cycles hotspots, H for help.', 16, d.y + d.h / 2);
  }

  // Inventory strip.
  const inv = L.inv;
  ctx.fillStyle = '#171019';
  ctx.fillRect(inv.x, inv.y, inv.w, inv.h);
  ctx.fillStyle = '#3a2c44';
  ctx.fillRect(inv.x, inv.y, inv.w, 2);
  ctx.fillStyle = '#c9b8a0';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SATCHEL', 16, inv.y + 22);
  ctx.fillStyle = '#9a8fa8';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(world.selected ? `Using: ${ITEMS[world.selected].name} — click a hotspot` : 'Click an object, then a hotspot', 16, inv.y + 62);
  const slot = 58;
  const gap = 10;
  const startX = 320;
  for (let i = 0; i < 6; i += 1) {
    const x = startX + i * (slot + gap);
    const y = inv.y + 12;
    const item = world.inventory[i];
    const selected = item && world.selected === item;
    ctx.fillStyle = selected ? '#3a2c10' : '#241c2e';
    rr(ctx, x, y, slot, slot, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8c25a' : '#4a3a55';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, x + slot / 2, y + slot / 2 - 4, 26, item);
      ctx.fillStyle = selected ? '#ffe9a8' : '#d8cbb8';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[item].short, x + slot / 2, y + slot - 6);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#4a3a55';
      ctx.font = '16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('·', x + slot / 2, y + slot / 2 + 5);
      ctx.textAlign = 'left';
    }
    // Keyboard shortcut number.
    ctx.fillStyle = '#6a5a7a';
    ctx.font = '10px Georgia, serif';
    ctx.fillText(String(i + 1), x + 6, y + 12);
  }
  // Hint of the goal, right side.
  ctx.fillStyle = '#9a8fa8';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  const goal = world.flags.lampLit ? 'The lamp burns!'
    : world.flags.lampOiled ? 'Strike the flint'
    : world.flags.doorUnlocked ? 'Oil the lamp'
    : world.has('key') ? 'Unlock the lighthouse door'
    : 'Find the key';
  ctx.fillText(`Next: ${goal}`, w - 16, inv.y + 22);
  ctx.textAlign = 'left';

  // Overlays.
  if (world.screen === 'title') drawTitle(ctx, world, w, h);
  else if (world.screen === 'help') drawHelp(ctx, world, w, h);
  else if (world.screen === 'won') drawWon(ctx, world, w, h);

  // Screen-reader status (also drawn nowhere; the DOM #status mirrors it).
  return world.status;
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function overlay(ctx, w, h, alpha) {
  ctx.fillStyle = `rgba(10,8,18,${alpha})`;
  ctx.fillRect(0, 0, w, h);
}

function drawTitle(ctx, world, w, h) {
  overlay(ctx, w, h, 0.62);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8c25a';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText(GAME_TITLE, w / 2, h * 0.24);
  ctx.fillStyle = '#f2e8d8';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText(GAME_SUBTITLE, w / 2, h * 0.24 + 36);
  ctx.fillStyle = '#d8cbb8';
  ctx.font = '16px Georgia, serif';
  const lines = [
    'Dusk on Pulau Senja. The great lamp has gone dark, and the fishing fleet',
    'comes home at dawn. You are Nara, the keeper — find what the lamp needs,',
    'climb the tower, and strike the light before morning.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, w / 2, h * 0.42 + i * 24));
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 18px Georgia, serif';
  ctx.fillText('Click to begin — or press Enter', w / 2, h * 0.6);
  ctx.fillStyle = '#9a8fa8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Mouse: click to walk, click glowing hotspots · 1–6: pick an object · Tab: next hotspot · H: help · M: mute', w / 2, h * 0.68);
  ctx.textAlign = 'left';
}

function drawHelp(ctx, world, w, h) {
  overlay(ctx, w, h, 0.7);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8c25a';
  ctx.font = '700 28px Georgia, serif';
  ctx.fillText('How to play', w / 2, h * 0.24);
  ctx.fillStyle = '#f2e8d8';
  ctx.font = '16px Georgia, serif';
  const lines = [
    'Click the ground to walk. Click a glowing hotspot to use it.',
    'Click an object in your satchel, then a hotspot, to use the object there.',
    'Arrow keys / A D walk · Tab cycles hotspots · Enter uses the focused one',
    '1–6 select a satchel object · Esc closes this help · M mutes the sound',
    '',
    'Your task: oil the great lamp and light it before dawn.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, w / 2, h * 0.36 + i * 26));
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('Press Esc or H to return to the game', w / 2, h * 0.36 + lines.length * 26 + 10);
  ctx.textAlign = 'left';
}

function drawWon(ctx, world, w, h) {
  overlay(ctx, w, h, 0.45);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('The light is back.', w / 2, h * 0.32);
  ctx.fillStyle = '#f2e8d8';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('Dawn breaks over Senja, and the lamp’s beam sweeps the harbour.', w / 2, h * 0.32 + 38);
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`The fleet is home. Finished in ${fmtTime(world.playTime)} with ${world.clicks} clicks.`, w / 2, h * 0.5);
  ctx.fillStyle = '#e8c25a';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('Press R to play again', w / 2, h * 0.62);
  ctx.textAlign = 'left';
}
