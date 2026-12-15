// Two Moons over Paper Harbor — a spot-the-difference game in three scenes.
// Click a difference on either panel; both panels ring it. Wrong clicks cost
// five seconds, hints cost 100 points. Find every difference before the
// lanterns burn down.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';

const W = 1280;
const H = 720;
const HUD_H = 64;
const MARGIN = 20;
const GAP = 20;
const PANEL_Y = HUD_H + 16;
const LEFT_X = MARGIN;
const RIGHT_X = MARGIN + PANEL_W + GAP;
const SCENE_TIME = 180;
const HINTS_PER_SCENE = 2;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const game = {
  screen: 'title', // title | playing | paused | sceneDone | victory | failed
  scene: 0,
  found: new Set(),
  score: 0,
  hintsLeft: HINTS_PER_SCENE,
  timeLeft: SCENE_TIME,
  mistakes: 0,
  combo: 0,
  lastFindAt: -Infinity,
  hintPulse: null, // {diff, until}
  shakeUntil: 0,
  message: '',
  messageUntil: 0,
  ledger: [], // per-scene {name, seconds, mistakes, points}
  scenePoints: 0,
  sceneMistakes: 0,
  frozen: false, // shot mode: timer does not run
};

function scene() {
  return SCENES[game.scene];
}

function startScene(index) {
  game.scene = index;
  game.found = new Set();
  game.hintsLeft = HINTS_PER_SCENE;
  game.timeLeft = SCENE_TIME;
  game.combo = 0;
  game.lastFindAt = -Infinity;
  game.hintPulse = null;
  game.scenePoints = 0;
  game.sceneMistakes = 0;
  game.screen = 'playing';
  game.message = `${scene().name} — find ${scene().diffs.length} differences`;
  game.messageUntil = performance.now() + 2600;
}

function startGame() {
  game.score = 0;
  game.mistakes = 0;
  game.ledger = [];
  startScene(0);
}

function finishScene() {
  game.ledger.push({
    name: scene().name,
    seconds: Math.round(SCENE_TIME - game.timeLeft),
    mistakes: game.sceneMistakes,
    points: game.scenePoints,
  });
  game.screen = game.scene === SCENES.length - 1 ? 'victory' : 'sceneDone';
}

// The one legal way a difference gets found: scoring, combo and completion
// all flow through here, for real clicks and shot replays alike.
function findDifference(index, now) {
  if (game.found.has(index)) return false;
  game.found.add(index);
  game.combo = now - game.lastFindAt <= 10000 ? game.combo + 1 : 0;
  game.lastFindAt = now;
  const points = 150 + game.combo * 25;
  game.score += points;
  game.scenePoints += points;
  game.message = `Found ${scene().diffs[index].label}  +${points}`;
  game.messageUntil = now + 2200;
  if (game.hintPulse && game.hintPulse.diff === index) game.hintPulse = null;
  if (game.found.size === scene().diffs.length) finishScene();
  return true;
}

function missClick(now) {
  game.mistakes += 1;
  game.sceneMistakes += 1;
  game.combo = 0;
  game.timeLeft = Math.max(0, game.timeLeft - 5);
  game.shakeUntil = now + 320;
  game.message = 'Nothing there — five seconds gone';
  game.messageUntil = now + 1800;
  if (game.timeLeft <= 0 && game.screen === 'playing') game.screen = 'failed';
}

function useHint(now) {
  if (game.screen !== 'playing' || game.hintsLeft <= 0) return;
  const remaining = scene().diffs.map((d, i) => i).filter((i) => !game.found.has(i));
  if (!remaining.length) return;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 100);
  game.scenePoints -= 100;
  game.hintPulse = { diff: remaining[0], until: now + 3200 };
  game.message = 'A lantern leans toward something…  −100';
  game.messageUntil = now + 2200;
}

function panelClick(px, py, now) {
  if (game.screen !== 'playing') return;
  let local = null;
  if (px >= LEFT_X && px < LEFT_X + PANEL_W) local = { x: px - LEFT_X, y: py - PANEL_Y };
  if (px >= RIGHT_X && px < RIGHT_X + PANEL_W) local = { x: px - RIGHT_X, y: py - PANEL_Y };
  if (!local || local.y < 0 || local.y > PANEL_H) return;
  const idx = scene().diffs.findIndex(
    (d, i) => !game.found.has(i) && Math.hypot(d.x - local.x, d.y - local.y) <= d.r,
  );
  if (idx >= 0) findDifference(idx, now);
  else missClick(now);
}

canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const px = ((ev.clientX - rect.left) / rect.width) * W;
  const py = ((ev.clientY - rect.top) / rect.height) * H;
  const now = performance.now();
  if (game.screen === 'title') { startGame(); return; }
  if (game.screen === 'sceneDone') { startScene(game.scene + 1); return; }
  if (game.screen === 'victory' || game.screen === 'failed') { startGame(); return; }
  if (game.screen === 'paused') { game.screen = 'playing'; return; }
  panelClick(px, py, now);
});

window.addEventListener('keydown', (ev) => {
  const now = performance.now();
  const key = ev.key.toLowerCase();
  if (game.screen === 'title' && (key === 'enter' || key === ' ')) startGame();
  else if (game.screen === 'playing') {
    if (key === 'h') useHint(now);
    else if (key === 'p' || key === 'escape') game.screen = 'paused';
    else if (key === 'r') startScene(game.scene);
  } else if (game.screen === 'paused' && (key === 'p' || key === 'escape' || key === 'enter')) {
    game.screen = 'playing';
  } else if (game.screen === 'sceneDone' && key === 'enter') startScene(game.scene + 1);
  else if ((game.screen === 'victory' || game.screen === 'failed') && key === 'enter') startGame();
});

// ------------------------------------------------------------------ drawing
function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHud(now) {
  ctx.fillStyle = '#141a33';
  ctx.fillRect(0, 0, W, HUD_H);
  ctx.fillStyle = '#f6ecd8';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const total = scene().diffs.length;
  const items = [
    `Scene ${game.scene + 1}/3 · ${scene().name}`,
    `Found ${game.found.size}/${total}`,
    `Remaining ${total - game.found.size}`,
    `Time ${fmtTime(game.timeLeft)}`,
    `Score ${game.score}`,
    `Hints ${game.hintsLeft} (H)`,
  ];
  let x = 24;
  for (const item of items) {
    if (item.startsWith('Time') && game.timeLeft <= 30 && game.screen === 'playing') {
      ctx.fillStyle = '#ff8a75';
    } else if (item.startsWith('Remaining')) {
      ctx.fillStyle = '#ffd98a';
    } else {
      ctx.fillStyle = '#f6ecd8';
    }
    ctx.fillText(item, x, HUD_H / 2);
    x += ctx.measureText(item).width + 34;
  }
  if (now < game.messageUntil && game.message) {
    ctx.fillStyle = 'rgba(20,26,51,0.88)';
    const w = ctx.measureText(game.message).width + 36;
    ctx.beginPath();
    ctx.roundRect((W - w) / 2, HUD_H + 6, w, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'center';
    ctx.fillText(game.message, W / 2, HUD_H + 24);
    ctx.textAlign = 'left';
  }
}

function drawPanel(originX, variant, now) {
  ctx.save();
  const shake = now < game.shakeUntil ? Math.sin(now / 28) * 4 : 0;
  ctx.translate(originX + shake, PANEL_Y);
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  scene().draw(ctx, variant);
  // found rings, numbered in the order they were found, on both panels
  let n = 0;
  for (const idx of game.found) {
    n += 1;
    const d = scene().diffs[idx];
    ctx.strokeStyle = '#d64533';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 4, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(246,236,216,0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#d64533';
    ctx.beginPath(); ctx.arc(d.x + d.r + 2, d.y - d.r - 2, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f6ecd8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), d.x + d.r + 2, d.y - d.r - 1);
  }
  if (game.hintPulse && now < game.hintPulse.until) {
    const d = scene().diffs[game.hintPulse.diff];
    const pulse = 1 + Math.sin(now / 160) * 0.16;
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(d.x, d.y, (d.r + 14) * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(246,236,216,0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(originX, PANEL_Y, PANEL_W, PANEL_H);
}

function overlay(title, lines, footer) {
  ctx.fillStyle = 'rgba(16,20,42,0.72)';
  ctx.fillRect(0, HUD_H, W, H - HUD_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f6ecd8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(title, W / 2, 240);
  ctx.font = '23px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 310 + i * 38));
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(footer, W / 2, 310 + lines.length * 38 + 44);
  ctx.textAlign = 'left';
}

function draw(now) {
  ctx.fillStyle = '#1b2347';
  ctx.fillRect(0, 0, W, H);
  drawPanel(LEFT_X, 0, now);
  drawPanel(RIGHT_X, 1, now);
  drawHud(now);
  if (game.screen === 'title') {
    overlay('Two Moons over Paper Harbor', [
      'Two paper harbors, almost the same. Find every difference.',
      'Click a difference on either side — both sides ring it.',
      'Wrong clicks cost 5 seconds. H spends a hint for 100 points.',
      'Three scenes: Paper Harbor, Night Market, Clockwork Garden.',
    ], 'Click or press Enter to begin');
  } else if (game.screen === 'paused') {
    overlay('Paused', ['The lanterns wait.'], 'Press P or click to continue');
  } else if (game.screen === 'sceneDone') {
    const row = game.ledger[game.ledger.length - 1];
    overlay(`${row.name} restored`, [
      `Time ${fmtTime(row.seconds)} · Mistakes ${row.mistakes} · Points ${row.points}`,
      `Score so far ${game.score}`,
    ], 'Press Enter for the next scene');
  } else if (game.screen === 'victory') {
    ctx.fillStyle = 'rgba(16,20,42,0.78)';
    ctx.fillRect(0, HUD_H, W, H - HUD_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.fillText('HARBOR RESTORED', W / 2, 210);
    ctx.fillStyle = '#f6ecd8';
    ctx.font = '24px Georgia, serif';
    game.ledger.forEach((row, i) => {
      ctx.fillText(
        `${row.name} — time ${fmtTime(row.seconds)} · mistakes ${row.mistakes} · points ${row.points}`,
        W / 2, 290 + i * 42,
      );
    });
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText(`Total score ${game.score}`, W / 2, 290 + game.ledger.length * 42 + 26);
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 23px Georgia, serif';
    ctx.fillText('Every difference found. Press Enter to play again', W / 2, 290 + game.ledger.length * 42 + 84);
    ctx.textAlign = 'left';
  } else if (game.screen === 'failed') {
    overlay('The lanterns went out', [
      `${scene().name} still hides ${scene().diffs.length - game.found.size} differences.`,
      `Score ${game.score}`,
    ], 'Press Enter to try again');
  }
}

let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (game.screen === 'playing' && !game.frozen) {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.screen = 'failed';
    }
  }
  draw(now);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------- shot replays
// Screenshot states are reached by playing: the same findDifference /
// missClick / useHint functions a player's clicks call, in order, with the
// clock then frozen at the moment the shot represents.
function replayFinds(count, spacingMs) {
  let t = performance.now() - count * spacingMs;
  for (let i = 0; i < count; i++) {
    findDifference(i, t);
    t += spacingMs;
  }
}

function setupShot(name) {
  game.frozen = true;
  if (name === 'cover') {
    startGame();
    replayFinds(3, 20000); // spaced out: no combo, 3 × 150 = 450
    game.timeLeft = 161; // 2:41 on the clock
    game.message = '';
    game.messageUntil = 0;
  } else if (name === 'market') {
    startGame();
    replayFinds(SCENES[0].diffs.length, 20000);
    startScene(1);
    replayFinds(5, 20000);
    useHint(performance.now());
    game.hintPulse.until = performance.now() + 60000;
    game.timeLeft = 118;
    game.message = '';
    game.messageUntil = 0;
  } else if (name === 'garden') {
    startGame();
    replayFinds(SCENES[0].diffs.length, 20000);
    startScene(1);
    replayFinds(SCENES[1].diffs.length, 20000);
    startScene(2);
    replayFinds(7, 20000);
    game.timeLeft = 74;
    game.message = '';
    game.messageUntil = 0;
  } else if (name === 'victory') {
    startGame();
    for (let s = 0; s < SCENES.length; s++) {
      if (s > 0) startScene(s);
      if (s === 1) { missClick(performance.now()); missClick(performance.now()); }
      game.timeLeft = [96, 71, 58][s];
      replayFinds(SCENES[s].diffs.length, 20000);
    }
    game.message = '';
    game.messageUntil = 0;
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) setupShot(shot);
requestAnimationFrame(frame);
