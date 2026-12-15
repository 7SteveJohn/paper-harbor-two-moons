// Paper-cut harbor scenes. Each scene is drawn by one function; the right-hand
// panel passes variant=1 and the listed differences flip. Everything else is
// drawn identically (seeded pseudo-random, reset per draw), so the two panels
// match pixel for pixel apart from the differences.

export const PANEL_W = 610;
export const PANEL_H = 620;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const INK = '#232a4d';
const PAPER = '#f6ecd8';
const VERMILION = '#d64533';
const APRICOT = '#f2a65a';
const JADE = '#2e7d6b';
const GOLD = '#e9b44c';

function sky(c, top, mid, low) {
  const g = c.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  c.fillStyle = g;
  c.fillRect(0, 0, PANEL_W, PANEL_H);
}

function stars(c, seed, n, ymax) {
  const r = rng(seed);
  c.fillStyle = 'rgba(246,236,216,0.85)';
  for (let i = 0; i < n; i++) {
    const x = r() * PANEL_W;
    const y = r() * ymax;
    const s = 1 + r() * 2;
    c.beginPath();
    c.arc(x, y, s, 0, Math.PI * 2);
    c.fill();
  }
}

function moon(c, x, y, r, twin) {
  c.fillStyle = PAPER;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(35,42,77,0.16)';
  c.beginPath(); c.arc(x - r * 0.3, y + r * 0.15, r * 0.16, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x + r * 0.35, y - r * 0.3, r * 0.11, 0, Math.PI * 2); c.fill();
  if (twin) {
    c.fillStyle = '#f3d9b0';
    c.beginPath(); c.arc(x + r * 2.1, y + r * 0.7, r * 0.55, 0, Math.PI * 2); c.fill();
  }
}

function lantern(c, x, y, s, color) {
  c.strokeStyle = 'rgba(35,42,77,0.7)';
  c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(x, y - s * 1.5); c.lineTo(x, y - s * 0.8); c.stroke();
  c.fillStyle = color;
  c.beginPath(); c.ellipse(x, y, s * 0.72, s * 0.85, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(120,40,25,0.55)';
  c.lineWidth = 1;
  for (const k of [-0.45, 0, 0.45]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(s * 0.72 * Math.cos(k * 1.9)) + 0.5, s * 0.85, 0, 0, Math.PI * 2); c.stroke();
  }
  c.fillStyle = GOLD;
  c.fillRect(x - s * 0.3, y - s * 0.98, s * 0.6, s * 0.18);
  c.fillRect(x - s * 0.3, y + s * 0.8, s * 0.6, s * 0.18);
  c.strokeStyle = VERMILION;
  c.beginPath(); c.moveTo(x, y + s * 0.98); c.lineTo(x, y + s * 1.45); c.stroke();
}

function lanternString(c, x0, y0, x1, y1, n, colors, skip = -1) {
  c.strokeStyle = 'rgba(35,42,77,0.65)';
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(x0, y0);
  c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 34, x1, y1);
  c.stroke();
  for (let i = 0; i < n; i++) {
    if (i === skip) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + 34) + t * t * y1;
    lantern(c, x, y + 16, 13, colors[i % colors.length]);
  }
}

function roof(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - w * 0.08, y);
  c.quadraticCurveTo(x + w * 0.5, y - h * 1.25, x + w * 1.08, y);
  c.lineTo(x + w * 0.92, y + h * 0.28);
  c.lineTo(x + w * 0.08, y + h * 0.28);
  c.closePath();
  c.fill();
}

function house(c, x, y, w, h, wall, roofColor, litWindows, seed) {
  c.fillStyle = wall;
  c.fillRect(x, y, w, h);
  roof(c, x, y, w, h * 0.34, roofColor);
  const r = rng(seed);
  const cols = Math.max(2, Math.floor(w / 26));
  const rows = Math.max(1, Math.floor(h / 34));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const wx = x + 8 + i * ((w - 16) / cols);
      const wy = y + 12 + j * ((h - 18) / rows);
      const lit = r() < litWindows;
      c.fillStyle = lit ? '#ffd98a' : 'rgba(35,42,77,0.55)';
      c.fillRect(wx, wy, 11, 14);
      c.strokeStyle = 'rgba(35,42,77,0.6)';
      c.lineWidth = 1;
      c.strokeRect(wx, wy, 11, 14);
    }
  }
}

function boat(c, x, y, s, sailColor, flag) {
  c.fillStyle = '#5a3d2b';
  c.beginPath();
  c.moveTo(x - 46 * s, y);
  c.lineTo(x + 46 * s, y);
  c.lineTo(x + 32 * s, y + 16 * s);
  c.lineTo(x - 30 * s, y + 16 * s);
  c.closePath();
  c.fill();
  c.strokeStyle = '#3d2a1c';
  c.lineWidth = 3 * s;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 78 * s); c.stroke();
  c.fillStyle = sailColor;
  c.beginPath();
  c.moveTo(x + 3 * s, y - 76 * s);
  c.quadraticCurveTo(x + 40 * s, y - 44 * s, x + 34 * s, y - 6 * s);
  c.lineTo(x + 3 * s, y - 6 * s);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(246,236,216,0.92)';
  c.beginPath();
  c.moveTo(x - 3 * s, y - 68 * s);
  c.quadraticCurveTo(x - 30 * s, y - 42 * s, x - 26 * s, y - 6 * s);
  c.lineTo(x - 3 * s, y - 6 * s);
  c.closePath();
  c.fill();
  if (flag) {
    c.fillStyle = VERMILION;
    c.beginPath();
    c.moveTo(x, y - 78 * s);
    c.lineTo(x + 20 * s, y - 72 * s);
    c.lineTo(x, y - 65 * s);
    c.closePath();
    c.fill();
  }
  lantern(c, x - 38 * s, y - 12 * s, 8 * s, VERMILION);
}

function water(c, y0, color, seed, reflections) {
  c.fillStyle = color;
  c.fillRect(0, y0, PANEL_W, PANEL_H - y0);
  const r = rng(seed);
  for (let i = 0; i < 90; i++) {
    const x = r() * PANEL_W;
    const y = y0 + 6 + r() * (PANEL_H - y0 - 12);
    const w = 12 + r() * 42;
    c.strokeStyle = `rgba(246,236,216,${0.10 + r() * 0.22})`;
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
  }
  for (const [x, col] of reflections) {
    const rr = rng(seed + Math.floor(x));
    for (let i = 0; i < 16; i++) {
      const y = y0 + 8 + i * 7 + rr() * 3;
      const w = 8 + rr() * 26;
      c.strokeStyle = col;
      c.globalAlpha = 0.32 - i * 0.016;
      c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - w / 2 + (rr() - 0.5) * 8, y); c.lineTo(x + w / 2, y); c.stroke();
    }
    c.globalAlpha = 1;
  }
}

function gull(c, x, y, s) {
  c.strokeStyle = 'rgba(246,236,216,0.9)';
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(x - 11 * s, y);
  c.quadraticCurveTo(x - 4 * s, y - 6 * s, x, y);
  c.quadraticCurveTo(x + 4 * s, y - 6 * s, x + 11 * s, y);
  c.stroke();
}

function cat(c, x, y, s, tailUp) {
  c.fillStyle = 'rgba(246,236,216,0.14)';
  c.beginPath(); c.ellipse(x, y + 6 * s, 30 * s, 10 * s, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = INK;
  c.beginPath(); c.ellipse(x, y, 13 * s, 9 * s, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x + 12 * s, y - 8 * s, 7 * s, 0, Math.PI * 2); c.fill();
  c.beginPath();
  c.moveTo(x + 7 * s, y - 13 * s); c.lineTo(x + 9 * s, y - 20 * s); c.lineTo(x + 13 * s, y - 14 * s);
  c.moveTo(x + 14 * s, y - 14 * s); c.lineTo(x + 18 * s, y - 20 * s); c.lineTo(x + 19 * s, y - 12 * s);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 3.4 * s;
  c.beginPath();
  c.moveTo(x - 12 * s, y - 2 * s);
  if (tailUp) c.quadraticCurveTo(x - 22 * s, y - 14 * s, x - 17 * s, y - 24 * s);
  else c.quadraticCurveTo(x - 24 * s, y + 4 * s, x - 28 * s, y - 3 * s);
  c.stroke();
}

function sign(c, x, y, w, h, bg, glyphs) {
  c.fillStyle = bg;
  c.fillRect(x, y, w, h);
  c.strokeStyle = GOLD;
  c.lineWidth = 2;
  c.strokeRect(x + 2, y + 2, w - 4, h - 4);
  c.fillStyle = PAPER;
  c.font = `bold ${Math.floor(h * 0.62)}px Georgia, serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(glyphs, x + w / 2, y + h / 2 + 1);
}

// ---------------------------------------------------------------- scene 1
function drawHarbor(c, v) {
  sky(c, '#232a4d', '#7a4a63', '#e08a5a');
  stars(c, 11, 70, 240);
  moon(c, 500, 78, 34, v === 0); // diff: twin moon missing on right
  gull(c, 120, 90, 1); gull(c, 170, 120, 0.8); gull(c, 420, 60, 0.9);
  if (v === 0) gull(c, 300, 140, 0.75); // diff: gull missing

  // lighthouse
  c.fillStyle = '#3a4066';
  c.beginPath();
  c.moveTo(28, 470); c.lineTo(150, 470); c.lineTo(128, 408); c.lineTo(52, 408);
  c.closePath(); c.fill();
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? VERMILION : PAPER;
    const y = 408 - i * 42;
    const wTop = 44 - i * 3;
    c.beginPath();
    c.moveTo(90 - wTop / 2 - 3, y); c.lineTo(90 + wTop / 2 + 3, y);
    c.lineTo(90 + wTop / 2, y - 42); c.lineTo(90 - wTop / 2, y - 42);
    c.closePath(); c.fill();
  }
  c.fillStyle = INK;
  c.fillRect(72, 168, 36, 30);
  c.fillStyle = '#ffd98a';
  c.fillRect(78, 174, 24, 18);
  roof(c, 66, 168, 48, 22, VERMILION);
  const beam = c.createLinearGradient(108, 183, 330, 150);
  beam.addColorStop(0, 'rgba(255,217,138,0.5)');
  beam.addColorStop(1, 'rgba(255,217,138,0)');
  c.fillStyle = beam;
  c.beginPath();
  c.moveTo(108, 176); c.lineTo(340, 128); c.lineTo(340, 196); c.lineTo(108, 192);
  c.closePath(); c.fill();

  // clock tower + houses
  house(c, 196, 356, 92, 114, '#e8d9bd', '#46508a', 0.75, 21);
  house(c, 300, 386, 76, 84, '#dcc7a8', '#7a4a63', 0.65, 22);
  house(c, 468, 372, 104, 98, '#e2d2b4', '#3f6d63', 0.7, 23);
  c.fillStyle = '#cdbb98';
  c.fillRect(392, 300, 58, 170);
  roof(c, 386, 300, 70, 40, '#46508a');
  c.fillStyle = PAPER;
  c.beginPath(); c.arc(421, 342, 21, 0, Math.PI * 2); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2.4;
  c.beginPath(); c.arc(421, 342, 21, 0, Math.PI * 2); c.stroke();
  const hourA = -Math.PI / 2 + (v === 0 ? 5.6 : 3.1) * (Math.PI / 6); // diff: clock hands
  const minA = -Math.PI / 2 + (v === 0 ? 4.2 : 9.4) * (Math.PI / 30);
  c.beginPath(); c.moveTo(421, 342); c.lineTo(421 + Math.cos(hourA) * 11, 342 + Math.sin(hourA) * 11); c.stroke();
  c.beginPath(); c.moveTo(421, 342); c.lineTo(421 + Math.cos(minA) * 16, 342 + Math.sin(minA) * 16); c.stroke();
  sign(c, 404, 392, 34, 44, VERMILION, v === 0 ? '港' : '湾'); // diff: sign glyph

  // bridge
  c.strokeStyle = '#8a5a3b';
  c.lineWidth = 10;
  c.beginPath(); c.moveTo(150, 486); c.quadraticCurveTo(305, 436, 460, 486); c.stroke();
  c.lineWidth = 3;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 305 + t * t * 460;
    const y = (1 - t) * (1 - t) * 486 + 2 * (1 - t) * t * 436 + t * t * 486;
    c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x, y - 26); c.stroke();
  }
  lanternString(c, 160, 452, 450, 452, 7, [VERMILION, GOLD, APRICOT], v === 0 ? -1 : 3); // diff: lantern missing

  water(c, 492, '#1f5f57', 31, [[90, '#ffd98a'], [305, '#d64533'], [500, '#f6ecd8']]);
  boat(c, 210, 548, 1, v === 0 ? VERMILION : JADE, true); // diff: sail color
  boat(c, 448, 566, 0.72, APRICOT, v === 0); // diff: flag missing
  cat(c, 540, 462, 1, true);
  lantern(c, 52, 500, 12, GOLD);
  lantern(c, 578, 496, 12, VERMILION);
}

// ---------------------------------------------------------------- scene 2
function stall(c, x, y, w, awning, goods, seed) {
  c.fillStyle = '#6b4630';
  c.fillRect(x, y + 44, w, 58);
  c.fillStyle = '#8a5a3b';
  c.fillRect(x - 4, y + 40, w + 8, 8);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? PAPER : awning;
    c.beginPath();
    c.moveTo(x - 6 + i * (w + 12) / 6, y + 42);
    c.lineTo(x - 6 + (i + 1) * (w + 12) / 6, y + 42);
    c.lineTo(x + 8 + (i + 0.5) * (w - 16) / 6, y);
    c.closePath(); c.fill();
  }
  const r = rng(seed);
  for (let i = 0; i < 14; i++) {
    c.fillStyle = goods[i % goods.length];
    c.beginPath();
    c.arc(x + 12 + r() * (w - 24), y + 58 + r() * 30, 6 + r() * 4, 0, Math.PI * 2);
    c.fill();
  }
  lantern(c, x + 10, y + 66, 9, VERMILION);
  lantern(c, x + w - 10, y + 66, 9, GOLD);
}

function drawMarket(c, v) {
  sky(c, '#191f3d', '#3c2f55', '#8a4a52');
  stars(c, 41, 110, 300);
  moon(c, 86, 76, 28, v === 0); // diff: twin moon missing on right
  house(c, 150, 250, 110, 150, '#4a4468', '#2c3157', 0.8, 51);
  house(c, 400, 236, 120, 164, '#54486a', '#33294f', 0.85, 52);
  house(c, 262, 282, 92, 118, '#463e63', '#2c3157', 0.7, 53);
  sign(c, 196, 286, 40, 58, '#8a2f24', v === 0 ? '茶' : '酒'); // diff: sign glyph
  sign(c, 452, 272, 40, 58, '#24504a', '麺');
  lanternString(c, 30, 120, 580, 96, 9, [VERMILION, GOLD, '#e2725b'], v === 0 ? -1 : 5); // diff: lantern missing
  lanternString(c, 60, 196, 550, 178, 8, [GOLD, VERMILION, APRICOT]);

  c.fillStyle = '#2e2a4a';
  c.fillRect(0, 400, PANEL_W, PANEL_H - 400);
  const r = rng(61);
  c.fillStyle = 'rgba(246,236,216,0.10)';
  for (let i = 0; i < 46; i++) c.fillRect(r() * PANEL_W, 408 + r() * 200, 26 + r() * 30, 4);

  stall(c, 36, 408, 150, VERMILION, ['#e2725b', GOLD, '#a3b18a'], 71);
  stall(c, 232, 420, 146, JADE, ['#f2a65a', '#d64533', '#f6ecd8'], 72);
  stall(c, 424, 408, 150, v === 0 ? '#46508a' : '#8a4a7a', ['#a3b18a', '#e9b44c', '#e2725b'], 73); // diff: awning color

  // hanging fish sign / extra lantern / cat / barrels / price board
  if (v === 0) { // diff: paper fish missing
    c.fillStyle = APRICOT;
    c.beginPath(); c.ellipse(306, 356, 26, 12, 0, 0, Math.PI * 2); c.fill();
    c.beginPath();
    c.moveTo(330, 356); c.lineTo(348, 344); c.lineTo(348, 368);
    c.closePath(); c.fill();
    c.fillStyle = INK;
    c.beginPath(); c.arc(292, 352, 3, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(246,236,216,0.7)';
    c.beginPath(); c.moveTo(306, 344); c.lineTo(306, 318); c.stroke();
  }
  cat(c, 118, 556, 1.15, v === 0); // diff: cat tail
  for (const [x, y] of [[520, 548], [552, 548], [536, 516]]) {
    c.fillStyle = '#7a5236';
    c.beginPath(); c.ellipse(x, y, 17, 20, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#54382a'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, y, 17, 20, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(x - 17, y - 6); c.lineTo(x + 17, y - 6); c.stroke();
    c.beginPath(); c.moveTo(x - 17, y + 7); c.lineTo(x + 17, y + 7); c.stroke();
  }
  if (v === 1) lantern(c, 536, 470, 13, '#7ac7b8'); // diff: extra lantern appears
  c.fillStyle = PAPER;
  c.fillRect(196, 528, 52, 64);
  c.strokeStyle = '#8a5a3b'; c.lineWidth = 3; c.strokeRect(196, 528, 52, 64);
  c.fillStyle = INK;
  c.font = 'bold 26px Georgia, serif';
  c.textAlign = 'center';
  c.fillText(v === 0 ? '5' : '8', 222, 562); // diff: price number
  c.font = '13px Georgia, serif';
  c.fillText('coins', 222, 582);
  lantern(c, 36, 330, 14, VERMILION);
  lantern(c, 576, 322, 14, GOLD);
}

// ---------------------------------------------------------------- scene 3
function gear(c, x, y, r, teeth, color, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    c.save();
    c.rotate((i / teeth) * Math.PI * 2);
    c.fillRect(-r * 0.14, -r * 1.18, r * 0.28, r * 0.34);
    c.restore();
  }
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(25,31,61,0.85)';
  c.beginPath(); c.arc(0, 0, r * 0.42, 0, Math.PI * 2); c.fill();
  c.fillStyle = GOLD;
  c.beginPath(); c.arc(0, 0, r * 0.16, 0, Math.PI * 2); c.fill();
  c.restore();
}

function mechFlower(c, x, y, s, petal, center) {
  c.strokeStyle = '#3f6d63';
  c.lineWidth = 4 * s;
  c.beginPath(); c.moveTo(x, y + 74 * s); c.quadraticCurveTo(x - 8 * s, y + 36 * s, x, y); c.stroke();
  c.fillStyle = '#4d8577';
  c.beginPath(); c.ellipse(x - 14 * s, y + 44 * s, 13 * s, 6 * s, -0.6, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(x + 14 * s, y + 56 * s, 13 * s, 6 * s, 0.6, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    c.fillStyle = petal;
    c.beginPath();
    c.ellipse(x + Math.cos(a) * 17 * s, y + Math.sin(a) * 17 * s, 12 * s, 7 * s, a, 0, Math.PI * 2);
    c.fill();
  }
  gear(c, x, y, 10 * s, 8, center, 0.4);
}

function drawGarden(c, v) {
  sky(c, '#1d2748', '#37506b', '#7d9b8a');
  stars(c, 81, 60, 220);
  moon(c, 528, 70, 26, v === 0); // diff: twin moon missing on right
  gear(c, 92, 108, 44, 12, '#8a6d3b', 0.2);
  gear(c, 168, 74, 28, 10, '#6d7f9e', v === 0 ? 0.9 : 1.45); // diff: gear rotated (tooth position)
  gear(c, 452, 150, 34, 11, '#7a5a6e', 0.5);
  if (v === 0) gear(c, 380, 84, 20, 9, '#8a6d3b', 0.1); // diff: small gear missing

  // glass dome arcs
  c.strokeStyle = 'rgba(190,220,225,0.35)';
  c.lineWidth = 3;
  for (const r of [250, 300, 350]) {
    c.beginPath(); c.arc(305, 640, r, Math.PI, Math.PI * 2); c.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    c.beginPath();
    c.moveTo(305 + Math.cos(a) * 180, 640 + Math.sin(a) * 180);
    c.lineTo(305 + Math.cos(a) * 350, 640 + Math.sin(a) * 350);
    c.stroke();
  }

  // central clockwork tree
  c.strokeStyle = '#5a4632';
  c.lineWidth = 16;
  c.beginPath(); c.moveTo(305, 560); c.quadraticCurveTo(296, 440, 305, 340); c.stroke();
  c.lineWidth = 8;
  c.beginPath(); c.moveTo(302, 420); c.quadraticCurveTo(240, 380, 196, 330); c.stroke();
  c.beginPath(); c.moveTo(306, 400); c.quadraticCurveTo(372, 366, 420, 322); c.stroke();
  c.beginPath(); c.moveTo(305, 350); c.quadraticCurveTo(300, 300, 268, 262); c.stroke();
  gear(c, 196, 322, 30, 10, '#a3804d', 0.3);
  gear(c, 424, 314, 36, 12, '#7d8fb0', 0.7);
  gear(c, 268, 252, 24, 9, '#96687e', 0.15);
  gear(c, 342, 268, 20, 9, '#a3804d', 1.1);
  lantern(c, 238, 372, 12, GOLD);
  lantern(c, 378, 356, 12, VERMILION);
  if (v === 0) lantern(c, 305, 452, 13, '#7ac7b8'); // diff: lantern on trunk missing

  // wind-up bird
  const bx = v === 0 ? 470 : 430; // diff: bird moved
  c.fillStyle = '#c96f4a';
  c.beginPath(); c.ellipse(bx, 238, 24, 15, -0.25, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(bx + 22, 226, 10, 0, Math.PI * 2); c.fill();
  c.fillStyle = GOLD;
  c.beginPath();
  c.moveTo(bx + 31, 224); c.lineTo(bx + 44, 228); c.lineTo(bx + 31, 232);
  c.closePath(); c.fill();
  c.fillStyle = INK;
  c.beginPath(); c.arc(bx + 25, 223, 2.6, 0, Math.PI * 2); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3;
  c.beginPath(); c.moveTo(bx - 6, 224); c.lineTo(bx - 6, 208); c.stroke();
  c.beginPath(); c.arc(bx - 6, 202, 7, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#a34d33';
  c.beginPath(); c.ellipse(bx - 2, 236, 14, 8, -0.5, 0, Math.PI * 2); c.fill();

  // ground + flowers
  c.fillStyle = '#2c4a44';
  c.fillRect(0, 548, PANEL_W, PANEL_H - 548);
  const r = rng(91);
  c.fillStyle = 'rgba(163,177,138,0.5)';
  for (let i = 0; i < 60; i++) c.fillRect(r() * PANEL_W, 552 + r() * 60, 3, 8 + r() * 10);
  mechFlower(c, 84, 478, 1, '#e2725b', GOLD);
  mechFlower(c, 168, 502, 0.85, v === 0 ? '#b088c9' : '#e9b44c', '#8a6d3b'); // diff: petal color
  mechFlower(c, 452, 492, 0.95, '#7ac7b8', GOLD);
  mechFlower(c, 540, 466, 1.05, '#e9b44c', '#96687e');
  if (v === 1) mechFlower(c, 252, 516, 0.7, '#e2725b', GOLD); // diff: extra flower appears
  cat(c, 120, 584, 1, v === 0); // diff: cat tail
  sign(c, 486, 540, 76, 34, '#24504a', v === 0 ? 'III' : 'II'); // diff: sign numeral
}

export const SCENES = [
  {
    name: 'Paper Harbor',
    draw: drawHarbor,
    diffs: [
      { x: 572, y: 102, r: 30, label: 'the second moon' },
      { x: 300, y: 140, r: 26, label: 'a gull' },
      { x: 421, y: 342, r: 30, label: 'the clock hands' },
      { x: 421, y: 414, r: 32, label: 'the harbor sign' },
      { x: 305, y: 486, r: 34, label: 'a bridge lantern' },
      { x: 228, y: 512, r: 40, label: 'the red sail' },
      { x: 448, y: 510, r: 30, label: 'the boat flag' },
    ],
  },
  {
    name: 'Night Market',
    draw: drawMarket,
    diffs: [
      { x: 216, y: 315, r: 34, label: 'the tea sign' },
      { x: 386, y: 128, r: 32, label: 'a string lantern' },
      { x: 499, y: 430, r: 42, label: 'the awning' },
      { x: 312, y: 356, r: 36, label: 'the paper fish' },
      { x: 96, y: 548, r: 34, label: 'the cat tail' },
      { x: 536, y: 470, r: 30, label: 'the teal lantern' },
      { x: 222, y: 560, r: 36, label: 'the price board' },
      { x: 145, y: 96, r: 30, label: 'the second moon' },
    ],
  },
  {
    name: 'Clockwork Garden',
    draw: drawGarden,
    diffs: [
      { x: 168, y: 74, r: 36, label: 'the turned gear' },
      { x: 380, y: 84, r: 30, label: 'the small gear' },
      { x: 305, y: 452, r: 30, label: 'the trunk lantern' },
      { x: 450, y: 232, r: 44, label: 'the wind-up bird' },
      { x: 168, y: 502, r: 36, label: 'the violet flower' },
      { x: 252, y: 516, r: 32, label: 'the extra flower' },
      { x: 524, y: 557, r: 42, label: 'the garden sign' },
      { x: 528, y: 70, r: 34, label: 'the twin moons' },
      { x: 120, y: 584, r: 32, label: 'the garden cat' },
    ],
  },
];
