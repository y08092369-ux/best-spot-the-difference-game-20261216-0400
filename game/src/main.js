// A Century in Two Pictures — the game shell.
//
// Eight places, each shown twice: as it was a century ago and as it is today.
// Twelve differences hide in every pair, and each one you find tells a
// one-line story of what changed. 8 eras, 96 differences, 800 years.
//
// Click or tap either picture. Hold Shift (or press L) for the magnifier,
// H for a hint, arrows + Enter to play by keyboard, M to mute, R to restart,
// Esc for the menu. Progress, stars and best scores live in localStorage.

import { PW, PH, roundRect, ellipse } from './paint.js';
import { SCENES, TOTAL_DIFFS } from './scenes.js';
import { CenturyAudio } from './audio.js';
import { TAU, clamp, lerp, mulberry32 } from './rng.js';

const STAGE_W = 1280;
const STAGE_H = 800;
const PIC_Y = 84;
const PIC_LEFT_X = 22;
const PIC_RIGHT_X = 646;
const SS = 1.6; // supersample factor for the painted pictures
const SAVE_KEY = 'century-in-two-pictures-v1';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = new CenturyAudio();

const picCanvases = [document.createElement('canvas'), document.createElement('canvas')];
for (const c of picCanvases) { c.width = PW * SS; c.height = PH * SS; }
const previewCache = new Map();

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const frozenTime = shotMode ? 12.34 : null;

let save = loadSave();
let screen = 'menu'; // 'menu' | 'play'
let sceneIndex = 0;
let found = new Set();
let foundOrder = [];
let score = 0;
let mistakes = 0;
let hintsLeft = 3;
let hintsUsed = 0;
let combo = 0;
let lastFindAt = -99;
let startedAt = 0;
let penaltySeconds = 0;
let finishedAt = null;
let toast = null; // { text, until }
let hintPulse = null; // { index, until }
let wrongMark = null; // { side, x, y, until }
let shake = null; // { side, until }
let floaters = []; // { x, y, text, colour, born }
let lensOn = false;
let pointer = { x: -99, y: -99, down: false, shift: false };
let kbCursor = { side: 0, x: PW / 2, y: PH / 2, visible: false };
let buttons = [];
let hoverButton = null;
let storyScroll = 0;
let winScroll = 0;
let nowSeconds = 0;

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { stars: {}, best: {}, muted: false, ...JSON.parse(raw) };
  } catch { /* private mode etc. — play without saving */ }
  return { stars: {}, best: {}, muted: false };
}

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ }
}

function sceneUnlocked(i) {
  return i === 0 || (save.stars[SCENES[i - 1].id] || 0) > 0 || shotMode;
}

function totalStoriesFound() {
  return SCENES.reduce((sum, s) => sum + ((save.stars[s.id] || 0) > 0 ? s.diffs.length : 0), 0);
}

function startScene(i) {
  sceneIndex = i;
  found = new Set();
  foundOrder = [];
  score = 0;
  mistakes = 0;
  hintsLeft = 3;
  hintsUsed = 0;
  combo = 0;
  lastFindAt = -99;
  penaltySeconds = 0;
  finishedAt = null;
  toast = null;
  hintPulse = null;
  wrongMark = null;
  floaters = [];
  storyScroll = 0;
  winScroll = 0;
  startedAt = nowSeconds;
  screen = 'play';
  announce(`${SCENES[i].name}, ${SCENES[i].pastYear} and ${SCENES[i].presentYear}. Find ${SCENES[i].diffs.length} differences.`);
}

function elapsed() {
  const end = finishedAt ?? nowSeconds;
  return Math.max(0, end - startedAt) + penaltySeconds;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

// ------------------------------------------------------------- game actions
// A difference may live in two spots at once (a pair of lamps, two flower
// boxes); `also` lists the extra centres that count and get ringed.
function diffCentres(d) {
  return d.also ? [{ x: d.x, y: d.y }, ...d.also] : [{ x: d.x, y: d.y }];
}

function diffDistance(d, px, py) {
  return Math.min(...diffCentres(d).map((c) => Math.hypot(px - c.x, py - c.y)));
}

function pickAt(side, px, py) {
  if (screen !== 'play' || finishedAt !== null) return;
  const scene = SCENES[sceneIndex];
  let best = -1;
  let bestDist = Infinity;
  scene.diffs.forEach((d, i) => {
    if (found.has(i)) return;
    const dist = diffDistance(d, px, py);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    found.add(best);
    foundOrder.push(best);
    combo = (nowSeconds - lastFindAt <= 7) ? combo + 1 : 0;
    lastFindAt = nowSeconds;
    const gained = 100 + combo * 25;
    score += gained;
    const d = scene.diffs[best];
    toast = { text: d.story, until: nowSeconds + 6.5 };
    storyScroll = 0;
    floaters.push({ x: (side === 0 ? PIC_LEFT_X : PIC_RIGHT_X) + d.x, y: PIC_Y + d.y - 34, text: `+${gained}`, colour: '#ffd76e', born: nowSeconds });
    audio.found(combo);
    announce(`Found. ${d.story} ${scene.diffs.length - found.size} left.`);
    if (found.size === scene.diffs.length) finishScene();
  } else {
    // Tapping an already-found difference is free; anything else costs.
    const already = scene.diffs.some((d, i) => found.has(i) && diffDistance(d, px, py) <= d.r);
    if (already) return;
    mistakes++;
    combo = 0;
    score = Math.max(0, score - 50);
    penaltySeconds += 3;
    wrongMark = { side, x: px, y: py, until: nowSeconds + 0.7 };
    shake = { side, until: nowSeconds + 0.38 };
    floaters.push({ x: (side === 0 ? PIC_LEFT_X : PIC_RIGHT_X) + px, y: PIC_Y + py - 26, text: '−50 · +3s', colour: '#ff8a7a', born: nowSeconds });
    audio.wrong();
    announce('Not a difference. Fifty points and three seconds lost.');
  }
}

function useHint() {
  if (screen !== 'play' || finishedAt !== null || hintsLeft <= 0) return;
  const scene = SCENES[sceneIndex];
  const remaining = scene.diffs.map((d, i) => i).filter((i) => !found.has(i));
  if (!remaining.length) return;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  hintsLeft--;
  hintsUsed++;
  score = Math.max(0, score - 75);
  hintPulse = { index: pick, until: nowSeconds + 2.6 };
  audio.hint();
  announce(`Hint: look near the pulsing ring. ${hintsLeft} hints left.`);
}

function starsForResult() {
  if (mistakes <= 1 && hintsUsed === 0) return 3;
  if (mistakes <= 4 && hintsUsed <= 1) return 2;
  return 1;
}

function finishScene() {
  finishedAt = nowSeconds;
  const scene = SCENES[sceneIndex];
  const stars = starsForResult();
  const timeBonus = Math.max(0, 600 - Math.floor(elapsed()) * 2);
  score += timeBonus;
  if (!shotMode) {
    save.stars[scene.id] = Math.max(save.stars[scene.id] || 0, stars);
    save.best[scene.id] = Math.max(save.best[scene.id] || 0, score);
    persist();
  }
  audio.fanfare();
  announce(`${scene.name} complete. ${stars} stars. Score ${score}.`);
}

// ------------------------------------------------------------------ drawing
function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function stageTransform() {
  const scale = Math.min(canvas.width / STAGE_W, canvas.height / STAGE_H);
  return {
    scale,
    ox: (canvas.width - STAGE_W * scale) / 2,
    oy: (canvas.height - STAGE_H * scale) / 2,
  };
}

function toStage(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const { scale, ox, oy } = stageTransform();
  const px = (clientX - rect.left) * (canvas.width / rect.width);
  const py = (clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - ox) / scale, y: (py - oy) / scale };
}

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', system-ui, -apple-system, sans-serif";

function text(str, x, y, { font = `16px ${SANS}`, colour = '#f2ead8', align = 'left', baseline = 'middle' } = {}) {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

function wrapText(str, maxWidth, font) {
  ctx.font = font;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

function panel(x, y, w, h, fill = 'rgba(24,26,52,0.82)', stroke = 'rgba(217,164,65,0.45)') {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
}

function button(x, y, w, h, label, action, { primary = false, disabled = false, fontPx = 17 } = {}) {
  const id = label + x + y;
  const hovered = !disabled && hoverButton === id;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (disabled) { g.addColorStop(0, '#3a3f5c'); g.addColorStop(1, '#2c3049'); }
  else if (primary) { g.addColorStop(0, hovered ? '#f2c14e' : '#e0a83c'); g.addColorStop(1, hovered ? '#d99a2e' : '#c98a24'); }
  else { g.addColorStop(0, hovered ? '#454b78' : '#363c66'); g.addColorStop(1, hovered ? '#363c66' : '#2a2f52'); }
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = primary ? 'rgba(255,230,170,0.8)' : 'rgba(180,190,230,0.4)';
  ctx.lineWidth = 1.4;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, {
    font: `700 ${fontPx}px ${SANS}`,
    colour: disabled ? '#8a90b0' : primary ? '#3a2a10' : '#eef0ff',
    align: 'center',
  });
  if (!disabled) buttons.push({ id, x, y, w, h, action });
}

function drawBackdrop(t) {
  const g = ctx.createRadialGradient(STAGE_W / 2, 300, 120, STAGE_W / 2, 420, 900);
  g.addColorStop(0, '#2b2f5e');
  g.addColorStop(0.55, '#1b1e42');
  g.addColorStop(1, '#10122b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const rand = mulberry32(4242);
  for (let i = 0; i < 130; i++) {
    const x = rand() * STAGE_W, y = rand() * STAGE_H;
    const tw = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.8 + i * 1.9));
    ctx.globalAlpha = tw * 0.5;
    ellipse(ctx, x, y, 1.3, 1.3, '#dfe6ff');
  }
  ctx.globalAlpha = 1;
}

function paintPicture(side, scene, t) {
  const c = picCanvases[side];
  const pctx = c.getContext('2d');
  pctx.setTransform(SS, 0, 0, SS, 0, 0);
  scene.paint(pctx, side, t);
  return c;
}

function drawPicture(side, scene, t) {
  const x = side === 0 ? PIC_LEFT_X : PIC_RIGHT_X;
  let dx = 0;
  if (shake && shake.side === side && nowSeconds < shake.until) {
    dx = Math.sin((shake.until - nowSeconds) * 46) * 6 * ((shake.until - nowSeconds) / 0.38);
  }
  // frame + shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#14162e';
  roundRect(ctx, x - 5 + dx, PIC_Y - 5, PW + 10, PH + 10, 16);
  ctx.fill();
  ctx.restore();
  const pic = paintPicture(side, scene, t);
  ctx.save();
  roundRect(ctx, x + dx, PIC_Y, PW, PH, 12);
  ctx.clip();
  ctx.drawImage(pic, x + dx, PIC_Y, PW, PH);
  ctx.restore();
  ctx.strokeStyle = 'rgba(217,164,65,0.85)';
  ctx.lineWidth = 2.4;
  roundRect(ctx, x + dx, PIC_Y, PW, PH, 12);
  ctx.stroke();
  // year plaque
  const year = side === 0 ? scene.pastYear : scene.presentYear;
  const label = side === 0 ? 'THEN' : 'NOW';
  ctx.fillStyle = 'rgba(16,18,43,0.78)';
  roundRect(ctx, x + 14 + dx, PIC_Y + 14, 128, 46, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.7)';
  ctx.lineWidth = 1.4;
  roundRect(ctx, x + 14 + dx, PIC_Y + 14, 128, 46, 10);
  ctx.stroke();
  text(String(year), x + 28 + dx, PIC_Y + 38, { font: `700 30px ${SERIF}`, colour: '#ffd76e' });
  text(label, x + 96 + dx, PIC_Y + 39, { font: `700 13px ${SANS}`, colour: '#c9cfef' });
  return dx;
}

function drawMarkers(scene, t) {
  for (const side of [0, 1]) {
    const ox = side === 0 ? PIC_LEFT_X : PIC_RIGHT_X;
    scene.diffs.forEach((d, i) => {
      for (const centre of diffCentres(d)) {
      const cx = ox + centre.x, cy = PIC_Y + centre.y;
      if (found.has(i)) {
        const recent = foundOrder[foundOrder.length - 1] === i;
        const pulse = recent ? 1 + Math.sin(t * 5) * 0.07 : 1;
        const r = Math.max(24, d.r * 0.82) * pulse;
        ctx.save();
        ctx.shadowColor = 'rgba(255,205,90,0.9)';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = '#ffd76e';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.95)';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(cx, cy, r - 4.4, 0, TAU); ctx.stroke();
        // check badge
        const bx = cx + r * 0.72, by = cy - r * 0.72;
        ellipse(ctx, bx, by, 11, 11, '#3f9e57');
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - 5, by);
        ctx.lineTo(bx - 1.4, by + 4);
        ctx.lineTo(bx + 5.4, by - 4.4);
        ctx.stroke();
      } else if (hintPulse && hintPulse.index === i && nowSeconds < hintPulse.until) {
        const remain = hintPulse.until - nowSeconds;
        const r = 30 + Math.sin(t * 6) * 6;
        ctx.save();
        ctx.globalAlpha = clamp(remain, 0, 1);
        ctx.strokeStyle = '#7fe6ff';
        ctx.lineWidth = 3.4;
        ctx.setLineDash([9, 7]);
        ctx.lineDashOffset = -t * 26;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      }
    });
    if (wrongMark && wrongMark.side === side && nowSeconds < wrongMark.until) {
      const cx = ox + wrongMark.x, cy = PIC_Y + wrongMark.y;
      const a = clamp((wrongMark.until - nowSeconds) / 0.7, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#ff5a4a';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy - 13); ctx.lineTo(cx + 13, cy + 13);
      ctx.moveTo(cx + 13, cy - 13); ctx.lineTo(cx - 13, cy + 13);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawLens(scene) {
  const active = lensOn || pointer.shift;
  if (!active || screen !== 'play') return;
  let cx = pointer.x, cy = pointer.y, side = -1;
  if (kbCursor.visible && !pointerInPictures()) {
    side = kbCursor.side;
    cx = (side === 0 ? PIC_LEFT_X : PIC_RIGHT_X) + kbCursor.x;
    cy = PIC_Y + kbCursor.y;
  } else {
    if (cx >= PIC_LEFT_X && cx < PIC_LEFT_X + PW) side = 0;
    else if (cx >= PIC_RIGHT_X && cx < PIC_RIGHT_X + PW) side = 1;
    else return;
    if (cy < PIC_Y || cy > PIC_Y + PH) return;
  }
  const ox = side === 0 ? PIC_LEFT_X : PIC_RIGHT_X;
  const px = cx - ox, py = cy - PIC_Y;
  const R = 112, zoom = 2.15;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 22;
  ellipse(ctx, cx, cy, R, R, '#10122b');
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R - 3, 0, TAU); ctx.clip();
  const srcR = (R / zoom) * SS;
  ctx.drawImage(
    picCanvases[side],
    px * SS - srcR, py * SS - srcR, srcR * 2, srcR * 2,
    cx - R, cy - R, R * 2, R * 2,
  );
  // markers inside the lens, magnified
  scene.diffs.forEach((d, i) => {
    if (!found.has(i)) return;
    const mx = cx + (d.x - px) * zoom, my = cy + (d.y - py) * zoom;
    if (Math.hypot(mx - cx, my - cy) > R) return;
    ctx.strokeStyle = '#ffd76e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(mx, my, Math.max(24, d.r * 0.82) * zoom, 0, TAU); ctx.stroke();
  });
  ctx.restore();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,0.75)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(cx, cy, R - 5, 0, TAU); ctx.stroke();
  // handle
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + R * 0.7, cy + R * 0.7);
  ctx.lineTo(cx + R * 0.7 + 44, cy + R * 0.7 + 44);
  ctx.stroke();
  text('2.2×', cx, cy + R - 18, { font: `700 15px ${SANS}`, colour: '#ffd76e', align: 'center' });
}

function pointerInPictures() {
  return pointer.y >= PIC_Y && pointer.y <= PIC_Y + PH &&
    ((pointer.x >= PIC_LEFT_X && pointer.x < PIC_LEFT_X + PW) ||
     (pointer.x >= PIC_RIGHT_X && pointer.x < PIC_RIGHT_X + PW));
}

function drawPlay(t) {
  const scene = SCENES[sceneIndex];
  const remaining = scene.diffs.length - found.size;
  // top bar
  text('A CENTURY IN TWO PICTURES', 24, 24, { font: `700 15px ${SANS}`, colour: '#9aa3d0' });
  const title = `${scene.name} — ${scene.place}`;
  let titlePx = 27;
  ctx.font = `700 ${titlePx}px ${SERIF}`;
  while (ctx.measureText(title).width > 452 && titlePx > 17) {
    titlePx -= 1;
    ctx.font = `700 ${titlePx}px ${SERIF}`;
  }
  text(title, 24, 54, { font: `700 ${titlePx}px ${SERIF}`, colour: '#fdf6e0' });
  // remaining counter, big and unmissable
  const pillW = 300;
  const pillX = STAGE_W / 2 - pillW / 2;
  const g = ctx.createLinearGradient(pillX, 10, pillX, 72);
  g.addColorStop(0, '#3a2f16');
  g.addColorStop(1, '#241c0c');
  ctx.fillStyle = g;
  roundRect(ctx, pillX, 10, pillW, 62, 31);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.2;
  roundRect(ctx, pillX, 10, pillW, 62, 31);
  ctx.stroke();
  text(remaining === 0 ? 'COMPLETE!' : `${remaining} LEFT`, STAGE_W / 2, 34, {
    font: `800 34px ${SANS}`, colour: '#ffd76e', align: 'center',
  });
  // found pips
  const pipGap = 17;
  const pipStart = STAGE_W / 2 - ((scene.diffs.length - 1) * pipGap) / 2;
  scene.diffs.forEach((d, i) => {
    const x = pipStart + i * pipGap;
    if (found.has(i)) ellipse(ctx, x, 60, 5.4, 5.4, '#ffd76e');
    else {
      ctx.strokeStyle = 'rgba(220,228,255,0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, 60, 5, 0, TAU); ctx.stroke();
    }
  });
  // score / time / combo
  text(`SCORE ${score}`, STAGE_W - 24, 26, { font: `800 24px ${SANS}`, colour: '#fdf6e0', align: 'right' });
  const comboText = combo >= 1 && nowSeconds - lastFindAt <= 7 ? `  ·  COMBO ×${combo + 1}` : '';
  text(`⏱ ${formatTime(elapsed())}${comboText}`, STAGE_W - 24, 56, {
    font: `700 18px ${SANS}`, colour: comboText ? '#ffb84d' : '#c9cfef', align: 'right',
  });

  drawPicture(0, scene, t);
  drawPicture(1, scene, t);
  // 100-years medallion between the pictures
  const mx = STAGE_W / 2, my = PIC_Y + PH / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 16;
  ellipse(ctx, mx, my, 37, 37, '#241c0c');
  ctx.restore();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(mx, my, 37, 0, TAU); ctx.stroke();
  text('100', mx, my - 11, { font: `800 25px ${SERIF}`, colour: '#ffd76e', align: 'center' });
  text('YEARS', mx, my + 13, { font: `700 12px ${SANS}`, colour: '#f2ead8', align: 'center' });
  text('⟶', mx, my + 27, { font: `700 14px ${SANS}`, colour: '#d9a441', align: 'center' });

  drawMarkers(scene, t);
  drawLens(scene);

  // keyboard cursor
  if (kbCursor.visible && finishedAt === null) {
    const ox = kbCursor.side === 0 ? PIC_LEFT_X : PIC_RIGHT_X;
    const cx = ox + kbCursor.x, cy = PIC_Y + kbCursor.y;
    ctx.strokeStyle = '#7fe6ff';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, TAU); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy); ctx.lineTo(cx - 9, cy);
    ctx.moveTo(cx + 9, cy); ctx.lineTo(cx + 24, cy);
    ctx.moveTo(cx, cy - 24); ctx.lineTo(cx, cy - 9);
    ctx.moveTo(cx, cy + 9); ctx.lineTo(cx, cy + 24);
    ctx.stroke();
    ellipse(ctx, cx, cy, 2.6, 2.6, '#7fe6ff');
  }

  // story ribbon between the pictures and the panel: the latest find, big
  // and readable, never covering a marker.
  const ribbonY = PIC_Y + PH + 8;
  if (toast && nowSeconds < toast.until) {
    const alpha = clamp((toast.until - nowSeconds) / 0.8, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    panel(22, ribbonY, STAGE_W - 44, 42, 'rgba(36,28,12,0.92)', 'rgba(255,215,110,0.9)');
    let px = 20.5;
    ctx.font = `italic 600 ${px}px ${SERIF}`;
    while (ctx.measureText(`✦ ${toast.text}`).width > STAGE_W - 110 && px > 14) {
      px -= 0.5;
      ctx.font = `italic 600 ${px}px ${SERIF}`;
    }
    text(`✦ ${toast.text}`, STAGE_W / 2, ribbonY + 22, {
      font: `italic 600 ${px}px ${SERIF}`, colour: '#ffe9b0', align: 'center',
    });
    ctx.restore();
  } else {
    panel(22, ribbonY, STAGE_W - 44, 42, 'rgba(24,26,52,0.55)', 'rgba(217,164,65,0.28)');
    text(remaining === 0
      ? '✦ A hundred years, fully told.'
      : `✦ ${remaining} ${remaining === 1 ? 'story' : 'stories'} still hiding — click anything a century changed`,
    STAGE_W / 2, ribbonY + 22, { font: `italic 600 18px ${SERIF}`, colour: '#9aa3d0', align: 'center' });
  }

  drawBottomPanel(scene);
  drawFloaters();
  if (finishedAt !== null) drawWinOverlay(scene, t);
}

function drawBottomPanel(scene) {
  const y = 608;
  panel(22, y, 836, 176);
  text(`THE CENTURY SO FAR — ${found.size}/${scene.diffs.length} STORIES`, 44, y + 28, {
    font: `800 17px ${SANS}`, colour: '#ffd76e',
  });
  text('every difference you find tells what changed', 836 - 2, y + 28, {
    font: `italic 15px ${SERIF}`, colour: '#9aa3d0', align: 'right',
  });
  ctx.strokeStyle = 'rgba(217,164,65,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(44, y + 46); ctx.lineTo(836, y + 46); ctx.stroke();
  if (foundOrder.length === 0) {
    text('Click anything that changed in a hundred years — a roof, a boat, a cat.', 44, y + 78, {
      font: `italic 19px ${SERIF}`, colour: '#c9cfef',
    });
    text('Twelve small stories are hiding in these two pictures.', 44, y + 108, {
      font: `italic 19px ${SERIF}`, colour: '#9aa3d0',
    });
  } else {
    // newest first, clipped to the panel, wheel-scrollable
    ctx.save();
    roundRect(ctx, 34, y + 52, 812, 116, 8);
    ctx.clip();
    let ly = y + 72 - storyScroll;
    const entries = [...foundOrder].reverse();
    entries.forEach((diffIndex, n) => {
      const story = scene.diffs[diffIndex].story;
      const lines = wrapText(story, 742, `17.5px ${SERIF}`);
      const isNewest = n === 0;
      text(isNewest ? '✦' : '·', 52, ly, { font: `700 17px ${SANS}`, colour: isNewest ? '#ffd76e' : '#7a82b0', align: 'center' });
      lines.forEach((line, li) => {
        text(line, 72, ly + li * 22, {
          font: `${isNewest ? '600 ' : ''}17.5px ${SERIF}`,
          colour: isNewest ? '#ffe9b0' : '#d6daf2',
        });
      });
      ly += lines.length * 22 + 7;
    });
    ctx.restore();
    if (foundOrder.length > 4) {
      text('scroll for earlier stories', 836 - 2, y + 164, {
        font: `italic 13px ${SERIF}`, colour: '#7a82b0', align: 'right',
      });
    }
  }
  // controls
  const cx = 878, cw = 380;
  panel(cx, y, cw, 176);
  const bw = (cw - 44) / 2;
  button(cx + 16, y + 12, bw, 42, `💡 Hint (${hintsLeft})`, useHint, { disabled: hintsLeft <= 0 || finishedAt !== null });
  button(cx + 28 + bw, y + 12, bw, 42, lensOn ? '🔍 Lens ON' : '🔍 Lens', () => { lensOn = !lensOn; audio.click(); });
  button(cx + 16, y + 62, bw, 42, save.muted ? '🔇 Sound off' : '🔊 Sound on', toggleMute);
  button(cx + 28 + bw, y + 62, bw, 42, '↺ Restart', () => { audio.pageTurn(); startScene(sceneIndex); });
  button(cx + 16, y + 112, cw - 32, 38, '☰  All 8 places', () => { audio.pageTurn(); screen = 'menu'; });
  text(`mistakes ${mistakes} · hints used ${hintsUsed} · wrong tap −50 & +3s`, cx + cw / 2, y + 164, {
    font: `14px ${SANS}`, colour: '#9aa3d0', align: 'center',
  });
}

function drawFloaters() {
  floaters = floaters.filter((f) => nowSeconds - f.born < 1.25);
  for (const f of floaters) {
    const age = nowSeconds - f.born;
    ctx.save();
    ctx.globalAlpha = clamp(1.25 - age, 0, 1);
    text(f.text, f.x, f.y - age * 44, {
      font: `800 24px ${SANS}`, colour: f.colour, align: 'center',
    });
    ctx.restore();
  }
}

function starRow(x, y, stars, size = 30) {
  for (let i = 0; i < 3; i++) {
    const cx = x + i * (size * 1.24);
    ctx.save();
    ctx.translate(cx, y);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k / 10) * TAU;
      const r = k % 2 === 0 ? size * 0.62 : size * 0.27;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (i < stars) {
      ctx.fillStyle = '#ffd76e';
      ctx.shadowColor = 'rgba(255,205,90,0.85)';
      ctx.shadowBlur = 12;
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(200,210,240,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawWinOverlay(scene, t) {
  ctx.fillStyle = 'rgba(8,10,28,0.62)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const allDone = SCENES.every((s) => (save.stars[s.id] || 0) > 0);
  const w = 760, h = 596, x = STAGE_W / 2 - w / 2, y = 96;
  panel(x, y, w, h, 'rgba(22,24,54,0.97)', 'rgba(255,215,110,0.9)');
  text(allDone ? '✦ 800 YEARS, 96 STORIES ✦' : `${scene.name} — a century, complete`, STAGE_W / 2, y + 44, {
    font: `700 33px ${SERIF}`, colour: '#fdf6e0', align: 'center',
  });
  text(allDone
    ? 'You found every difference in all eight places. The century is yours.'
    : `${scene.pastYear} ⟶ ${scene.presentYear} · all ${scene.diffs.length} stories found`, STAGE_W / 2, y + 78, {
    font: `italic 18px ${SERIF}`, colour: '#c9cfef', align: 'center',
  });
  starRow(STAGE_W / 2 - 62, y + 122, starsForResult(), 34);
  text(`score ${score}   ·   time ${formatTime(elapsed())}   ·   mistakes ${mistakes}   ·   hints ${hintsUsed}`,
    STAGE_W / 2, y + 162, { font: `700 19px ${SANS}`, colour: '#ffe9b0', align: 'center' });
  // story recap
  ctx.save();
  roundRect(ctx, x + 36, y + 186, w - 72, 292, 10);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,246,224,0.05)';
  ctx.fillRect(x + 36, y + 186, w - 72, 292);
  let ly = y + 212 - winScroll;
  scene.diffs.forEach((d, i) => {
    const lines = wrapText(d.story, w - 150, `16.5px ${SERIF}`);
    text(`${i + 1}.`, x + 58, ly, { font: `700 16px ${SANS}`, colour: '#d9a441' });
    lines.forEach((line, li) => {
      text(line, x + 88, ly + li * 22, { font: `16.5px ${SERIF}`, colour: '#e6e2f2' });
    });
    ly += lines.length * 22 + 8;
  });
  ctx.restore();
  text('scroll to re-read the century', STAGE_W / 2, y + 496, {
    font: `italic 13.5px ${SERIF}`, colour: '#7a82b0', align: 'center',
  });
  const nextIndex = sceneIndex + 1;
  if (nextIndex < SCENES.length) {
    button(x + 36, y + 516, 330, 54, `Next: ${SCENES[nextIndex].name} ⟶`, () => { audio.pageTurn(); startScene(nextIndex); }, { primary: true, fontPx: 19 });
  } else {
    button(x + 36, y + 516, 330, 54, '☰  All 8 places', () => { screen = 'menu'; }, { primary: true, fontPx: 19 });
  }
  button(x + 382, y + 516, 160, 54, '↺ Replay', () => startScene(sceneIndex));
  button(x + 558, y + 516, 166, 54, '☰ Menu', () => { screen = 'menu'; });
  void t;
}

function previewFor(scene) {
  if (previewCache.has(scene.id)) return previewCache.get(scene.id);
  const c = document.createElement('canvas');
  c.width = PW * 0.62;
  c.height = PH * 0.62;
  const pctx = c.getContext('2d');
  pctx.setTransform(0.62, 0, 0, 0.62, 0, 0);
  scene.paint(pctx, 1, 7.7);
  previewCache.set(scene.id, c);
  return c;
}

function drawMenu(t) {
  text('A CENTURY IN TWO PICTURES', STAGE_W / 2, 62, {
    font: `700 52px ${SERIF}`, colour: '#fdf6e0', align: 'center',
  });
  text('8 places · 96 differences · every one is 100 years of change', STAGE_W / 2, 104, {
    font: `italic 600 23px ${SERIF}`, colour: '#ffd76e', align: 'center',
  });
  text('Each place is painted twice — then and now. Spot the twelve things a century changed,', STAGE_W / 2, 136, {
    font: `17.5px ${SANS}`, colour: '#c9cfef', align: 'center',
  });
  text('and every find tells you the little story of how it changed.', STAGE_W / 2, 160, {
    font: `17.5px ${SANS}`, colour: '#c9cfef', align: 'center',
  });
  const foundTotal = totalStoriesFound();
  if (foundTotal > 0) {
    text(`✦ ${foundTotal} / ${TOTAL_DIFFS} stories uncovered`, STAGE_W / 2, 188, {
      font: `800 17px ${SANS}`, colour: '#7fe6c8', align: 'center',
    });
  }
  const cardW = 292, cardH = 252, gapX = 18, gapY = 18;
  const gridX = STAGE_W / 2 - (cardW * 4 + gapX * 3) / 2;
  const gridY = 206;
  SCENES.forEach((scene, i) => {
    const x = gridX + (i % 4) * (cardW + gapX);
    const y = gridY + Math.floor(i / 4) * (cardH + gapY);
    const unlocked = sceneUnlocked(i);
    const stars = save.stars[scene.id] || 0;
    const hovered = hoverButton === `card-${scene.id}`;
    panel(x, y, cardW, cardH, hovered && unlocked ? 'rgba(40,44,92,0.95)' : 'rgba(24,26,52,0.88)',
      stars > 0 ? 'rgba(255,215,110,0.9)' : 'rgba(217,164,65,0.4)');
    ctx.save();
    roundRect(ctx, x + 10, y + 10, cardW - 20, 150, 10);
    ctx.clip();
    const preview = previewFor(scene);
    const srcH = preview.width / ((cardW - 20) / 150);
    ctx.drawImage(preview, 0, (preview.height - srcH) / 2, preview.width, srcH, x + 10, y + 10, cardW - 20, 150);
    if (!unlocked) {
      ctx.fillStyle = 'rgba(10,12,34,0.72)';
      ctx.fillRect(x + 10, y + 10, cardW - 20, 150);
    }
    ctx.restore();
    if (!unlocked) {
      text('🔒', x + cardW / 2, y + 72, { font: `40px ${SANS}`, align: 'center' });
      text(`finish ${SCENES[i - 1].name} to unlock`, x + cardW / 2, y + 112, {
        font: `italic 15px ${SERIF}`, colour: '#c9cfef', align: 'center',
      });
    }
    text(scene.name, x + 16, y + 182, { font: `700 21px ${SERIF}`, colour: '#fdf6e0' });
    text(`${scene.pastYear} ⟶ ${scene.presentYear} · 12 differences`, x + 16, y + 206, {
      font: `15px ${SANS}`, colour: '#9aa3d0',
    });
    if (stars > 0) {
      starRow(x + 30, y + 230, stars, 17);
      text(`best ${save.best[scene.id] || 0}`, x + cardW - 16, y + 230, {
        font: `700 15px ${SANS}`, colour: '#ffe9b0', align: 'right',
      });
    } else if (unlocked) {
      text(i === 0 ? '▶ start here' : '▶ play', x + 16, y + 230, {
        font: `700 16px ${SANS}`, colour: '#7fe6c8',
      });
    }
    if (unlocked) buttons.push({ id: `card-${scene.id}`, x, y, w: cardW, h: cardH, action: () => { audio.pageTurn(); startScene(i); } });
  });
  text('Click either picture to claim a difference · hold Shift or press L for the magnifier · H hint · arrows + Enter for keyboard · M mute',
    STAGE_W / 2, 762, { font: `15.5px ${SANS}`, colour: '#8a90b8', align: 'center' });
  void t;
}

function toggleMute() {
  save.muted = !save.muted;
  audio.setMuted(save.muted);
  persist();
  if (!save.muted) audio.click();
}

// ------------------------------------------------------------------- input
canvas.addEventListener('pointermove', (e) => {
  const p = toStage(e.clientX, e.clientY);
  pointer.x = p.x;
  pointer.y = p.y;
  pointer.shift = e.shiftKey;
  const hit = buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  hoverButton = hit ? hit.id : null;
  canvas.style.cursor = hit || pointerInPictures() ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (e) => {
  audio.ensureStarted();
  const p = toStage(e.clientX, e.clientY);
  pointer.x = p.x;
  pointer.y = p.y;
  pointer.down = true;
  pointer.shift = e.shiftKey;
  if (e.button === 2) { lensOn = true; return; }
  const hit = buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { hit.action(); return; }
  if (screen === 'play' && finishedAt === null && !lensOn && !e.shiftKey) {
    if (p.y >= PIC_Y && p.y <= PIC_Y + PH) {
      if (p.x >= PIC_LEFT_X && p.x < PIC_LEFT_X + PW) pickAt(0, p.x - PIC_LEFT_X, p.y - PIC_Y);
      else if (p.x >= PIC_RIGHT_X && p.x < PIC_RIGHT_X + PW) pickAt(1, p.x - PIC_RIGHT_X, p.y - PIC_Y);
    }
  }
});

window.addEventListener('pointerup', () => { pointer.down = false; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (screen !== 'play') return;
  if (finishedAt !== null) winScroll = clamp(winScroll + e.deltaY * 0.6, 0, 420);
  else storyScroll = clamp(storyScroll + e.deltaY * 0.6, 0, Math.max(0, foundOrder.length * 62 - 130));
}, { passive: false });

window.addEventListener('keydown', (e) => {
  audio.ensureStarted();
  const key = e.key.toLowerCase();
  if (key === 'shift') { pointer.shift = true; return; }
  if (key === 'm') { toggleMute(); return; }
  if (screen === 'menu') {
    const n = parseInt(key, 10);
    if (n >= 1 && n <= SCENES.length && sceneUnlocked(n - 1)) startScene(n - 1);
    return;
  }
  if (key === 'escape') { screen = 'menu'; return; }
  if (key === 'h') { useHint(); return; }
  if (key === 'l') { lensOn = !lensOn; return; }
  if (key === 'r') { startScene(sceneIndex); return; }
  if (finishedAt !== null) {
    if (key === 'enter' && sceneIndex + 1 < SCENES.length) startScene(sceneIndex + 1);
    return;
  }
  const step = e.shiftKey ? 3 : 15;
  if (key.startsWith('arrow')) {
    e.preventDefault();
    kbCursor.visible = true;
    if (key === 'arrowleft') kbCursor.x = clamp(kbCursor.x - step, 4, PW - 4);
    if (key === 'arrowright') kbCursor.x = clamp(kbCursor.x + step, 4, PW - 4);
    if (key === 'arrowup') kbCursor.y = clamp(kbCursor.y - step, 4, PH - 4);
    if (key === 'arrowdown') kbCursor.y = clamp(kbCursor.y + step, 4, PH - 4);
  } else if (key === 'tab') {
    e.preventDefault();
    kbCursor.visible = true;
    kbCursor.side = 1 - kbCursor.side;
  } else if (key === 'enter' || key === ' ') {
    e.preventDefault();
    kbCursor.visible = true;
    pickAt(kbCursor.side, kbCursor.x, kbCursor.y);
  }
});
window.addEventListener('keyup', (e) => {
  if (e.key.toLowerCase() === 'shift') pointer.shift = false;
});

// ------------------------------------------------------- screenshot staging
// ?shot=1..4 stages a real mid-game moment for the entry screenshots:
// found markers on both pictures, several differences still hiding, the
// remaining counter up top, and the century story log filling in.
function stageShot(which) {
  const plans = {
    1: { scene: 0, foundIdx: [2, 3, 6, 7, 0, 9, 4], score: 925, combo: 3, time: 187, mistakes: 1, hintsLeft: 2 },
    2: { scene: 6, foundIdx: [0, 2, 4, 6, 10, 7], score: 800, combo: 2, time: 214, mistakes: 0, hintsLeft: 3, hint: 8 },
    3: { scene: 4, foundIdx: [0, 1, 4, 5, 7, 9, 2, 10], score: 1175, combo: 4, time: 243, mistakes: 1, hintsLeft: 2, lens: { x: 976, y: 414 } },
    4: { scene: 7, foundIdx: [2, 5, 6, 0, 10], score: 650, combo: 4, time: 158, mistakes: 0, hintsLeft: 3 },
  };
  const plan = plans[which] || plans[1];
  startScene(plan.scene);
  found = new Set(plan.foundIdx);
  foundOrder = [...plan.foundIdx];
  score = plan.score;
  combo = plan.combo;
  mistakes = plan.mistakes;
  hintsLeft = plan.hintsLeft;
  hintsUsed = 3 - plan.hintsLeft;
  startedAt = nowSeconds - plan.time;
  lastFindAt = nowSeconds;
  const last = SCENES[plan.scene].diffs[plan.foundIdx[plan.foundIdx.length - 1]];
  toast = { text: last.story, until: nowSeconds + 999 };
  if (plan.hint !== undefined) hintPulse = { index: plan.hint, until: nowSeconds + 999 };
  if (plan.lens) {
    lensOn = true;
    pointer.x = plan.lens.x;
    pointer.y = plan.lens.y;
  }
}

// Self-test hook (?selftest=1): verifies the game's own invariants in-page.
function selfTest() {
  const problems = [];
  if (SCENES.length !== 8) problems.push(`scenes=${SCENES.length}`);
  if (TOTAL_DIFFS !== 96) problems.push(`totalDiffs=${TOTAL_DIFFS}`);
  for (const scene of SCENES) {
    if (scene.diffs.length !== 12) problems.push(`${scene.id} diffs=${scene.diffs.length}`);
    if (scene.presentYear - scene.pastYear !== 100) problems.push(`${scene.id} span`);
    for (const d of scene.diffs) {
      if (d.x < 0 || d.x > PW || d.y < 0 || d.y > PH) problems.push(`${scene.id} diff out of bounds`);
      if (!d.story || d.story.length < 20) problems.push(`${scene.id} short story`);
    }
    // both eras must paint without throwing
    const c = document.createElement('canvas');
    c.width = PW; c.height = PH;
    scene.paint(c.getContext('2d'), 0, 3.3);
    scene.paint(c.getContext('2d'), 1, 3.3);
  }
  // hit test + win condition on a fresh scene
  startScene(0);
  const d0 = SCENES[0].diffs[0];
  pickAt(1, d0.x, d0.y);
  if (!found.has(0)) problems.push('hit test failed');
  pickAt(0, 4, 4);
  if (mistakes !== 1) problems.push('wrong tap not counted');
  SCENES[0].diffs.forEach((d, i) => { if (!found.has(i)) pickAt(0, d.x, d.y); });
  if (finishedAt === null) problems.push('win condition failed');
  const result = problems.length ? `SELFTEST FAIL: ${problems.join('; ')}` : 'SELFTEST OK: 8 scenes, 96 differences, hit-test, penalty and win all verified';
  document.title = result;
  announce(result);
  console.log(result);
  return result;
}

audio.setMuted(save.muted);
if (shotMode) {
  nowSeconds = 1000 + frozenTime;
  stageShot(parseInt(shotMode, 10) || 1);
}
if (params.get('selftest')) selfTest();

let startStamp = performance.now();
function frame(stamp) {
  nowSeconds = frozenTime !== null ? 1000 + frozenTime : (stamp - startStamp) / 1000;
  const t = frozenTime !== null ? frozenTime : nowSeconds;
  const { scale, ox, oy } = stageTransform();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0d24';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  buttons = [];
  drawBackdrop(t);
  if (screen === 'menu') drawMenu(t);
  else drawPlay(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__century = { SCENES, TOTAL_DIFFS, selfTest, startScene, pickAt };
