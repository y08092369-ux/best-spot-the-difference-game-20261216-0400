// The painter's box: every primitive the eight century scenes are built from.
// All art is procedural canvas work — gradients, soft shadows, seeded texture
// speckle and a final vignette + grain pass give the hand-painted postcard
// feel. Animated pieces (birds, smoke, shimmer, flags) take the same clock on
// both pictures, so motion never leaks a difference.

import { TAU, clamp, lerp, mulberry32, shade, withAlpha } from './rng.js';

export const PW = 612; // picture width, logical units
export const PH = 470; // picture height

export function verticalGradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  return g;
}

export function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

export function softShadow(ctx, x, y, rx, ry, alpha = 0.22) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, rx);
  g.addColorStop(0, `rgba(20,16,40,${alpha})`);
  g.addColorStop(1, 'rgba(20,16,40,0)');
  ctx.fillStyle = g;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  ctx.translate(-x, -y);
  ctx.beginPath();
  ctx.arc(x, y, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function sunDisc(ctx, x, y, r, core = '#fff3c4', halo = '#ffd76e') {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.4);
  g.addColorStop(0, withAlpha(halo, 0.85));
  g.addColorStop(0.35, withAlpha(halo, 0.32));
  g.addColorStop(1, withAlpha(halo, 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, TAU); ctx.fill();
  ellipse(ctx, x, y, r, r, core);
  ellipse(ctx, x - r * 0.25, y - r * 0.25, r * 0.55, r * 0.55, 'rgba(255,255,255,0.65)');
}

export function moonDisc(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3);
  g.addColorStop(0, 'rgba(220,232,255,0.5)');
  g.addColorStop(1, 'rgba(220,232,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 3, 0, TAU); ctx.fill();
  ellipse(ctx, x, y, r, r, '#f4f0dc');
  ellipse(ctx, x - r * 0.35, y - r * 0.2, r * 0.16, r * 0.16, '#ddd6ba');
  ellipse(ctx, x + r * 0.3, y + r * 0.35, r * 0.12, r * 0.12, '#e3dcC2');
  ellipse(ctx, x + r * 0.45, y - r * 0.45, r * 0.09, r * 0.09, '#ddd6ba');
}

export function starField(ctx, stars, t, colour = '#ffffff') {
  for (const s of stars) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.9 + s.r * TAU));
    ctx.globalAlpha = tw * (0.35 + s.s * 0.65);
    ellipse(ctx, s.x, s.y, 0.8 + s.s * 1.5, 0.8 + s.s * 1.5, colour);
  }
  ctx.globalAlpha = 1;
}

export function cloud(ctx, x, y, scale, colour, alpha = 0.9) {
  ctx.globalAlpha = alpha;
  const puffs = [[0, 0, 30], [-26, 6, 21], [26, 6, 23], [-8, -11, 22], [13, -8, 18]];
  for (const [dx, dy, r] of puffs) ellipse(ctx, x + dx * scale, y + dy * scale, r * scale, r * 0.62 * scale, colour);
  ctx.globalAlpha = 1;
}

export function birds(ctx, t, count, yBase, colour = 'rgba(40,44,70,0.8)') {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const speed = 14 + i * 3;
    const x = ((t * speed + i * 173) % (PW + 160)) - 80;
    const y = yBase + Math.sin(t * 0.7 + i * 2.1) * 9 + i * 13;
    const flap = Math.sin(t * 7 + i * 1.7) * 4.5;
    ctx.beginPath();
    ctx.moveTo(x - 9, y + flap);
    ctx.quadraticCurveTo(x - 3, y - 3, x, y);
    ctx.quadraticCurveTo(x + 3, y - 3, x + 9, y + flap);
    ctx.stroke();
  }
}

// A ridge of mountains/hills from a seeded silhouette, with a snow or light rim.
export function ridge(ctx, seed, baseY, amp, colour, rim = null) {
  const rand = mulberry32(seed);
  const peaks = [];
  const steps = 9;
  for (let i = 0; i <= steps; i++) peaks.push({ x: (PW / steps) * i, y: baseY - rand() * amp });
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(-4, PH + 4);
  ctx.lineTo(-4, peaks[0].y);
  for (let i = 1; i <= steps; i++) {
    const p = peaks[i], q = peaks[i - 1];
    ctx.quadraticCurveTo(q.x + (p.x - q.x) / 2, Math.min(q.y, p.y) - amp * 0.18, p.x, p.y);
  }
  ctx.lineTo(PW + 4, PH + 4);
  ctx.closePath();
  ctx.fill();
  if (rim) {
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(-4, peaks[0].y);
    for (let i = 1; i <= steps; i++) {
      const p = peaks[i], q = peaks[i - 1];
      ctx.quadraticCurveTo(q.x + (p.x - q.x) / 2, Math.min(q.y, p.y) - amp * 0.18, p.x, p.y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  return peaks;
}

export function waterBand(ctx, y0, y1, deep, light, t, sparkleSeed = 7) {
  verticalGradient(ctx, 0, y0, PW, y1 - y0, [[0, light], [0.25, shade(light, -0.08)], [1, deep]]);
  const rand = mulberry32(sparkleSeed);
  ctx.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const x = rand() * PW;
    const y = lerp(y0 + 6, y1 - 6, Math.pow(rand(), 1.4));
    const w = 8 + rand() * 30 * ((y - y0) / (y1 - y0) + 0.3);
    const shimmer = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 2.39);
    ctx.strokeStyle = `rgba(255,255,255,${0.10 + shimmer * 0.30})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }
}

export function groundTexture(ctx, pts, colours, maxR = 3) {
  for (const p of pts) {
    ctx.globalAlpha = 0.16 + p.s * 0.3;
    ellipse(ctx, p.x, p.y, 1 + p.r * maxR, 0.7 + p.r * maxR * 0.55, colours[Math.floor(p.s * colours.length) % colours.length]);
  }
  ctx.globalAlpha = 1;
}

export function grassTufts(ctx, pts, colour, t) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  for (const p of pts) {
    const sway = Math.sin(t * 1.8 + p.x * 0.05) * 1.6;
    const h = 6 + p.s * 8;
    ctx.globalAlpha = 0.5 + p.r * 0.5;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(p.x - 3, p.y - h * 0.6, p.x - 4 + sway, p.y - h);
    ctx.moveTo(p.x + 2, p.y);
    ctx.quadraticCurveTo(p.x + 2, p.y - h * 0.7, p.x + 3 + sway, p.y - h * 1.1);
    ctx.moveTo(p.x + 4, p.y);
    ctx.quadraticCurveTo(p.x + 6, p.y - h * 0.5, p.x + 8 + sway, p.y - h * 0.8);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function flowerPatch(ctx, pts, petalColours) {
  for (const p of pts) {
    const c = petalColours[Math.floor(p.s * petalColours.length) % petalColours.length];
    ctx.strokeStyle = 'rgba(46,110,52,0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 6 - p.r * 5); ctx.stroke();
    const fy = p.y - 8 - p.r * 5;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU + p.r;
      ellipse(ctx, p.x + Math.cos(a) * 3.2, fy + Math.sin(a) * 3.2, 2.8, 2.8, c);
    }
    ellipse(ctx, p.x, fy, 2.1, 2.1, '#ffe08a');
  }
}

export function pineTree(ctx, x, y, h, colour = '#2e6b46', snow = false) {
  softShadow(ctx, x, y, h * 0.34, h * 0.09, 0.18);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - h * 0.035, y - h * 0.16, h * 0.07, h * 0.16);
  for (let i = 0; i < 4; i++) {
    const w = h * (0.46 - i * 0.09);
    const ty = y - h * (0.10 + i * 0.22);
    ctx.fillStyle = shade(colour, i * 0.05);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, ty);
    ctx.lineTo(x, ty - h * 0.34);
    ctx.lineTo(x + w / 2, ty);
    ctx.closePath();
    ctx.fill();
    if (snow) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(x - w * 0.22, ty - h * 0.17);
      ctx.lineTo(x, ty - h * 0.34);
      ctx.lineTo(x + w * 0.22, ty - h * 0.17);
      ctx.quadraticCurveTo(x, ty - h * 0.11, x - w * 0.22, ty - h * 0.17);
      ctx.fill();
    }
  }
}

export function leafTree(ctx, x, y, h, leaf = '#4d944f', fruit = null, seed = 3) {
  softShadow(ctx, x, y, h * 0.42, h * 0.10, 0.20);
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineCap = 'round';
  ctx.lineWidth = h * 0.075;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + h * 0.03, y - h * 0.3, x - h * 0.02, y - h * 0.52);
  ctx.stroke();
  ctx.lineWidth = h * 0.04;
  ctx.beginPath();
  ctx.moveTo(x, y - h * 0.42);
  ctx.quadraticCurveTo(x - h * 0.18, y - h * 0.55, x - h * 0.26, y - h * 0.68);
  ctx.moveTo(x, y - h * 0.46);
  ctx.quadraticCurveTo(x + h * 0.16, y - h * 0.58, x + h * 0.24, y - h * 0.72);
  ctx.stroke();
  const rand = mulberry32(seed);
  const blobs = [[0, -0.78, 0.34], [-0.26, -0.66, 0.25], [0.26, -0.68, 0.26], [-0.12, -0.92, 0.24], [0.14, -0.94, 0.23], [0, -0.60, 0.26]];
  for (const [dx, dy, r] of blobs) {
    const g = ctx.createRadialGradient(x + dx * h - r * h * 0.3, y + dy * h - r * h * 0.3, r * h * 0.2, x + dx * h, y + dy * h, r * h);
    g.addColorStop(0, shade(leaf, 0.22));
    g.addColorStop(1, shade(leaf, -0.18));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x + dx * h, y + dy * h, r * h, 0, TAU); ctx.fill();
  }
  // dappled leaf speckle
  for (let i = 0; i < 46; i++) {
    const a = rand() * TAU, d = Math.sqrt(rand()) * h * 0.36;
    ctx.globalAlpha = 0.25 + rand() * 0.4;
    ellipse(ctx, x + Math.cos(a) * d, y - h * 0.76 + Math.sin(a) * d * 0.8, 2.4, 1.8, rand() > 0.5 ? shade(leaf, 0.35) : shade(leaf, -0.3));
  }
  ctx.globalAlpha = 1;
  if (fruit) {
    for (let i = 0; i < 14; i++) {
      const a = rand() * TAU, d = (0.35 + rand() * 0.6) * h * 0.36;
      const fx = x + Math.cos(a) * d, fy = y - h * 0.76 + Math.sin(a) * d * 0.8;
      ellipse(ctx, fx, fy, 3.4, 3.4, fruit);
      ellipse(ctx, fx - 1.1, fy - 1.1, 1.2, 1.2, 'rgba(255,255,255,0.7)');
    }
  }
}

export function palmTree(ctx, x, y, h, lean = 0.22, t = 0) {
  softShadow(ctx, x + h * lean * 0.4, y, h * 0.4, h * 0.08, 0.18);
  const topX = x + h * lean, topY = y - h;
  ctx.strokeStyle = '#8a6844';
  ctx.lineWidth = h * 0.055;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + h * lean * 0.25, y - h * 0.55, topX, topY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,60,35,0.55)';
  ctx.lineWidth = 1.6;
  for (let i = 1; i < 6; i++) {
    const f = i / 6;
    const px = lerp(x, topX, f * f * 0.6 + f * 0.4), py = lerp(y, topY, f);
    ctx.beginPath(); ctx.moveTo(px - 4, py); ctx.lineTo(px + 4, py - 2); ctx.stroke();
  }
  const sway = Math.sin(t * 1.3 + x) * 0.03;
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI * 0.95 + (i / 7) * Math.PI * 0.95 + sway;
    const len = h * (0.42 + (i % 3) * 0.05);
    const ex = topX + Math.cos(a) * len, ey = topY + Math.sin(a) * len * 0.55 + len * 0.34;
    ctx.strokeStyle = i % 2 ? '#3f9e57' : '#2f8547';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + Math.cos(a) * len * 0.55, topY + Math.sin(a) * len * 0.5 - len * 0.12, ex, ey);
    ctx.stroke();
  }
  ellipse(ctx, topX - 5, topY + 6, 5, 5, '#7a5a34');
  ellipse(ctx, topX + 6, topY + 7, 5, 5, '#8a6844');
}

// A house with lit windows, roof shading, chimney and optional smoke.
export function house(ctx, x, y, w, h, opt = {}) {
  const wall = opt.wall || '#f2e3c6';
  const roof = opt.roof || '#b5523c';
  const lit = opt.lit !== false;
  softShadow(ctx, x + w / 2, y, w * 0.62, h * 0.12, 0.20);
  const g = ctx.createLinearGradient(x, y - h, x + w, y);
  g.addColorStop(0, shade(wall, 0.08));
  g.addColorStop(1, shade(wall, -0.14));
  ctx.fillStyle = g;
  ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.fillRect(x + w * 0.82, y - h, w * 0.18, h);
  // stone courses
  ctx.strokeStyle = 'rgba(120,90,60,0.18)';
  ctx.lineWidth = 1;
  for (let ry = y - h + 12; ry < y - 4; ry += 13) {
    ctx.beginPath(); ctx.moveTo(x + 3, ry); ctx.lineTo(x + w - 3, ry); ctx.stroke();
  }
  // roof
  const rh = opt.roofH || h * 0.52;
  ctx.fillStyle = shade(roof, -0.12);
  ctx.beginPath();
  ctx.moveTo(x - w * 0.09, y - h);
  ctx.lineTo(x + w * 0.5, y - h - rh);
  ctx.lineTo(x + w * 1.09, y - h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.09, y - h);
  ctx.lineTo(x + w * 0.5, y - h - rh);
  ctx.lineTo(x + w * 0.5, y - h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = withAlpha('#000000', 0.16);
  ctx.lineWidth = 1.2;
  for (let i = 1; i < 5; i++) {
    const f = i / 5;
    ctx.beginPath();
    ctx.moveTo(lerp(x - w * 0.09, x + w * 0.5, f), lerp(y - h, y - h - rh, f));
    ctx.lineTo(lerp(x + w * 1.09, x + w * 0.5, f), lerp(y - h, y - h - rh, f));
    ctx.stroke();
  }
  if (opt.chimney !== false) {
    ctx.fillStyle = '#9a6a55';
    ctx.fillRect(x + w * 0.68, y - h - rh * 0.86, w * 0.13, rh * 0.62);
    ctx.fillStyle = '#7c5340';
    ctx.fillRect(x + w * 0.66, y - h - rh * 0.9, w * 0.17, 5);
    if (opt.smoke) smokePuffs(ctx, x + w * 0.745, y - h - rh * 0.92, opt.t || 0, opt.smokeColour);
  }
  // door
  const dw = w * 0.2, dh = h * 0.52, dx = x + w * (opt.doorAt ?? 0.4);
  ctx.fillStyle = opt.door || '#7a4a2e';
  ctx.beginPath();
  ctx.moveTo(dx, y);
  ctx.lineTo(dx, y - dh + dw / 2);
  ctx.arc(dx + dw / 2, y - dh + dw / 2, dw / 2, Math.PI, 0);
  ctx.lineTo(dx + dw, y);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, dx + dw * 0.78, y - dh * 0.45, 2.2, 2.2, '#ffd76e');
  // windows
  const wins = opt.windows || [[0.14, 0.62], [0.68, 0.62]];
  for (const [fx, fy] of wins) {
    windowPane(ctx, x + w * fx, y - h * fy, w * 0.17, h * 0.26, lit, opt.curtain);
  }
  return { roofPeakY: y - h - rh };
}

export function windowPane(ctx, x, y, w, h, lit = true, curtain = null) {
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (lit) { g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#ffb84d'); }
  else { g.addColorStop(0, '#bcd9e8'); g.addColorStop(1, '#7fa8c4'); }
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  if (curtain) {
    ctx.fillStyle = curtain;
    ctx.fillRect(x, y, w * 0.3, h);
    ctx.fillRect(x + w * 0.7, y, w * 0.3, h);
  }
  ctx.strokeStyle = '#5d4630';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(x + 2, y + h - 3);
  ctx.lineTo(x + w * 0.45, y + 2);
  ctx.lineTo(x + w * 0.65, y + 2);
  ctx.lineTo(x + w * 0.22, y + h - 3);
  ctx.closePath(); ctx.fill();
}

export function smokePuffs(ctx, x, y, t, colour = 'rgba(245,245,250,') {
  for (let i = 0; i < 6; i++) {
    const f = ((t * 0.14 + i / 6) % 1);
    const px = x + f * 26 + Math.sin(t + i * 2) * 3;
    const py = y - f * 52;
    const r = 4 + f * 13;
    ctx.fillStyle = `${colour}${0.5 * (1 - f)})`;
    ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
  }
}

// A charming little person. pose: 'stand' | 'walk' | 'wave' | 'sit'
export function person(ctx, x, y, h, opt = {}) {
  const coat = opt.coat || '#c9503f';
  const skin = opt.skin || '#f2c49b';
  const hat = opt.hat || null;
  const pose = opt.pose || 'stand';
  const flip = opt.flip ? -1 : 1;
  softShadow(ctx, x, y, h * 0.3, h * 0.07, 0.22);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  const legSwing = pose === 'walk' ? Math.sin((opt.t || 0) * 6 + x) * h * 0.1 : 0;
  // legs / skirt
  if (opt.skirt) {
    ctx.fillStyle = opt.skirt;
    ctx.beginPath();
    ctx.moveTo(-h * 0.09, -h * 0.52);
    ctx.lineTo(h * 0.09, -h * 0.52);
    ctx.lineTo(h * 0.19, -h * 0.06);
    ctx.lineTo(-h * 0.19, -h * 0.06);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.strokeStyle = opt.trousers || '#3c4a63';
    ctx.lineWidth = h * 0.085;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.5);
    ctx.lineTo(-h * 0.08 + legSwing, -h * 0.02);
    ctx.moveTo(0, -h * 0.5);
    ctx.lineTo(h * 0.08 - legSwing, -h * 0.02);
    ctx.stroke();
  }
  // torso
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-h * 0.13, -h * 0.48);
  ctx.quadraticCurveTo(-h * 0.16, -h * 0.78, -h * 0.1, -h * 0.82);
  ctx.lineTo(h * 0.1, -h * 0.82);
  ctx.quadraticCurveTo(h * 0.16, -h * 0.78, h * 0.13, -h * 0.48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(coat, -0.16);
  ctx.fillRect(h * 0.05, -h * 0.8, h * 0.07, h * 0.32);
  // arms
  ctx.strokeStyle = shade(coat, -0.08);
  ctx.lineWidth = h * 0.07;
  ctx.beginPath();
  ctx.moveTo(-h * 0.11, -h * 0.78);
  ctx.quadraticCurveTo(-h * 0.2, -h * 0.62, -h * 0.17 - legSwing * 0.5, -h * 0.46);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(h * 0.11, -h * 0.78);
  if (pose === 'wave') {
    const wob = Math.sin((opt.t || 0) * 5 + x) * h * 0.04;
    ctx.quadraticCurveTo(h * 0.22, -h * 0.92, h * 0.2 + wob, -h * 1.06);
  } else if (pose === 'point') {
    ctx.quadraticCurveTo(h * 0.24, -h * 0.8, h * 0.34, -h * 0.86);
  } else {
    ctx.quadraticCurveTo(h * 0.2, -h * 0.62, h * 0.17 + legSwing * 0.5, -h * 0.46);
  }
  ctx.stroke();
  // head
  ellipse(ctx, 0, -h * 0.92, h * 0.105, h * 0.115, skin);
  if (opt.hair) {
    ctx.fillStyle = opt.hair;
    ctx.beginPath();
    ctx.arc(0, -h * 0.95, h * 0.11, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(h * 0.12, -h * 0.8, h * 0.09, -h * 0.78);
    ctx.lineTo(-h * 0.09, -h * 0.78);
    ctx.quadraticCurveTo(-h * 0.12, -h * 0.8, -h * 0.11, -h * 0.95);
    ctx.fill();
  }
  ellipse(ctx, h * 0.035, -h * 0.92, h * 0.014, h * 0.02, '#33302e');
  ctx.strokeStyle = 'rgba(150,80,60,0.8)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(h * 0.03, -h * 0.885, h * 0.035, 0.2, Math.PI * 0.75);
  ctx.stroke();
  if (hat) {
    ctx.fillStyle = hat;
    ellipse(ctx, 0, -h * 1.0, h * 0.17, h * 0.045, hat);
    ctx.beginPath();
    ctx.arc(0, -h * 1.0, h * 0.105, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(hat, -0.25);
    ctx.fillRect(-h * 0.105, -h * 1.02, h * 0.21, h * 0.035);
  }
  ctx.restore();
}

export function cat(ctx, x, y, s, colour = '#e8913a', t = 0) {
  softShadow(ctx, x, y, s * 1.1, s * 0.25, 0.2);
  ctx.fillStyle = colour;
  ellipse(ctx, x, y - s * 0.45, s * 0.95, s * 0.55, colour);
  ellipse(ctx, x + s * 0.85, y - s * 0.85, s * 0.5, s * 0.48, colour);
  // ears
  ctx.beginPath();
  ctx.moveTo(x + s * 0.5, y - s * 1.2); ctx.lineTo(x + s * 0.58, y - s * 1.55); ctx.lineTo(x + s * 0.82, y - s * 1.28);
  ctx.moveTo(x + s * 0.95, y - s * 1.28); ctx.lineTo(x + s * 1.18, y - s * 1.52); ctx.lineTo(x + s * 1.22, y - s * 1.15);
  ctx.closePath(); ctx.fill();
  // tail, gently waving
  ctx.strokeStyle = colour;
  ctx.lineWidth = s * 0.28;
  ctx.lineCap = 'round';
  const wag = Math.sin(t * 2.2 + x) * s * 0.18;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.85, y - s * 0.55);
  ctx.quadraticCurveTo(x - s * 1.5, y - s * 0.9, x - s * 1.35 + wag, y - s * 1.6);
  ctx.stroke();
  // stripes + face
  ctx.strokeStyle = shade(colour, -0.25);
  ctx.lineWidth = s * 0.14;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * s * 0.4, y - s * 0.95);
    ctx.lineTo(x + i * s * 0.4, y - s * 0.62);
    ctx.stroke();
  }
  ellipse(ctx, x + s * 1.02, y - s * 0.9, s * 0.07, s * 0.1, '#2c2c34');
  ctx.fillStyle = '#c95f6e';
  ctx.beginPath();
  ctx.moveTo(x + s * 1.3, y - s * 0.78);
  ctx.lineTo(x + s * 1.42, y - s * 0.72);
  ctx.lineTo(x + s * 1.3, y - s * 0.66);
  ctx.closePath(); ctx.fill();
}

export function dog(ctx, x, y, s, colour = '#a9744f') {
  softShadow(ctx, x, y, s * 1.2, s * 0.25, 0.2);
  ctx.fillStyle = colour;
  ellipse(ctx, x, y - s * 0.62, s * 1.05, s * 0.55, colour);
  ellipse(ctx, x + s * 1.05, y - s * 1.0, s * 0.52, s * 0.5, colour);
  ellipse(ctx, x + s * 1.5, y - s * 0.88, s * 0.3, s * 0.22, shade(colour, 0.15)); // muzzle
  ellipse(ctx, x + s * 0.82, y - s * 1.05, s * 0.2, s * 0.42, shade(colour, -0.3)); // ear
  ctx.strokeStyle = colour;
  ctx.lineWidth = s * 0.22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.95, y - s * 0.8);
  ctx.quadraticCurveTo(x - s * 1.5, y - s * 1.1, x - s * 1.45, y - s * 1.5);
  ctx.stroke();
  ctx.lineWidth = s * 0.3;
  for (const dx of [-0.7, -0.35, 0.55, 0.85]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y - s * 0.5);
    ctx.lineTo(x + dx * s, y - s * 0.02);
    ctx.stroke();
  }
  ellipse(ctx, x + s * 1.18, y - s * 1.08, s * 0.08, s * 0.1, '#2c2c34');
  ellipse(ctx, x + s * 1.76, y - s * 0.92, s * 0.09, s * 0.08, '#2c2c34');
  ctx.fillStyle = '#c9403d';
  ctx.fillRect(x + s * 0.68, y - s * 1.02, s * 0.16, s * 0.5); // collar
}

export function lampPost(ctx, x, y, h, lit = true, style = 'old') {
  softShadow(ctx, x, y, h * 0.22, h * 0.05, 0.18);
  ctx.strokeStyle = style === 'old' ? '#2f3a44' : '#5a6a78';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
  ctx.fillStyle = ctx.strokeStyle;
  ctx.fillRect(x - 6, y - 4, 12, 5);
  if (lit) {
    const g = ctx.createRadialGradient(x, y - h - 8, 2, x, y - h - 8, 42);
    g.addColorStop(0, 'rgba(255,214,120,0.75)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - h - 8, 42, 0, TAU); ctx.fill();
  }
  if (style === 'old') {
    ctx.fillStyle = lit ? '#ffd76e' : '#cfd8de';
    ctx.beginPath();
    ctx.moveTo(x - 8, y - h + 4);
    ctx.lineTo(x - 6, y - h - 14);
    ctx.lineTo(x + 6, y - h - 14);
    ctx.lineTo(x + 8, y - h + 4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2f3a44';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#2f3a44';
    ctx.beginPath();
    ctx.moveTo(x - 11, y - h - 13);
    ctx.lineTo(x, y - h - 24);
    ctx.lineTo(x + 11, y - h - 13);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.strokeStyle = '#5a6a78';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.quadraticCurveTo(x + 16, y - h - 6, x + 26, y - h - 4);
    ctx.stroke();
    ellipse(ctx, x + 28, y - h - 3, 10, 5, lit ? '#fff2c0' : '#cfd8de');
  }
}

export function flagOnPole(ctx, x, y, h, colour, t, emblem = null) {
  ctx.strokeStyle = '#6e5a44';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
  ellipse(ctx, x, y - h - 3, 3.5, 3.5, '#d9a441');
  const wave = Math.sin(t * 4 + x) * 3;
  const fw = 44, fh = 27;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x + 2, y - h);
  ctx.quadraticCurveTo(x + 2 + fw * 0.5, y - h - 4 + wave, x + 2 + fw, y - h + 3 + wave * 1.4);
  ctx.lineTo(x + 2 + fw, y - h + fh + wave * 1.4);
  ctx.quadraticCurveTo(x + 2 + fw * 0.5, y - h + fh - 4 + wave, x + 2, y - h + fh);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.13)';
  ctx.beginPath();
  ctx.moveTo(x + 2 + fw * 0.55, y - h - 2 + wave);
  ctx.lineTo(x + 2 + fw, y - h + 3 + wave * 1.4);
  ctx.lineTo(x + 2 + fw, y - h + fh + wave * 1.4);
  ctx.lineTo(x + 2 + fw * 0.55, y - h + fh - 3 + wave);
  ctx.closePath(); ctx.fill();
  if (emblem) ellipse(ctx, x + 2 + fw * 0.32, y - h + fh / 2 + wave * 0.4, 6.5, 6.5, emblem);
}

export function fenceRun(ctx, x, y, length, colour = '#8a6844', posts = 6) {
  ctx.strokeStyle = colour;
  ctx.lineCap = 'round';
  ctx.lineWidth = 3.4;
  for (const f of [0.35, 0.75]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 26 * f - 4);
    ctx.lineTo(x + length, y - 26 * f - 4);
    ctx.stroke();
  }
  ctx.fillStyle = colour;
  for (let i = 0; i < posts; i++) {
    const px = x + (length / (posts - 1)) * i;
    ctx.fillRect(px - 2.6, y - 30, 5.2, 30);
    ctx.beginPath();
    ctx.moveTo(px - 2.6, y - 30);
    ctx.lineTo(px, y - 36);
    ctx.lineTo(px + 2.6, y - 30);
    ctx.closePath(); ctx.fill();
  }
}

export function bush(ctx, x, y, r, colour = '#3f7d44', berries = null, seed = 5) {
  const rand = mulberry32(seed);
  for (const [dx, dy, s] of [[-0.55, -0.3, 0.62], [0, -0.55, 0.8], [0.55, -0.3, 0.62], [0, -0.15, 0.7]]) {
    const g = ctx.createRadialGradient(x + dx * r - 4, y + dy * r - 4, 2, x + dx * r, y + dy * r, r * s);
    g.addColorStop(0, shade(colour, 0.2));
    g.addColorStop(1, shade(colour, -0.2));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * s, 0, TAU); ctx.fill();
  }
  if (berries) {
    for (let i = 0; i < 16; i++) {
      const a = rand() * TAU, d = Math.sqrt(rand()) * r * 0.85;
      ellipse(ctx, x + Math.cos(a) * d, y - r * 0.38 + Math.sin(a) * d * 0.6, 2.6, 2.6, berries);
    }
  }
}

export function rock(ctx, x, y, r, colour = '#8d94a0') {
  softShadow(ctx, x, y, r * 1.15, r * 0.3, 0.2);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x - r * 0.55, y - r * 0.72);
  ctx.lineTo(x + r * 0.15, y - r * 0.95);
  ctx.lineTo(x + r * 0.8, y - r * 0.5);
  ctx.lineTo(x + r, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(colour, 0.22);
  ctx.beginPath();
  ctx.moveTo(x - r * 0.55, y - r * 0.72);
  ctx.lineTo(x + r * 0.15, y - r * 0.95);
  ctx.lineTo(x + r * 0.1, y - r * 0.2);
  ctx.lineTo(x - r * 0.5, y - r * 0.15);
  ctx.closePath(); ctx.fill();
}

export function boat(ctx, x, y, s, hull = '#a24a38', sail = '#f6efdd', t = 0, motor = false) {
  const bob = Math.sin(t * 1.4 + x * 0.1) * 2.2;
  const tilt = Math.sin(t * 1.1 + x) * 0.02;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  // reflection
  ctx.globalAlpha = 0.25;
  ellipse(ctx, 0, 16, 52, 6, shade(hull, -0.1));
  ctx.globalAlpha = 1;
  // hull
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.quadraticCurveTo(42, 20, 24, 24);
  ctx.lineTo(-28, 24);
  ctx.quadraticCurveTo(-46, 18, -52, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(hull, -0.22);
  ctx.fillRect(-52, 0, 104, 6);
  ctx.fillStyle = '#e8dcc2';
  ctx.fillRect(-46, -4, 92, 5);
  if (motor) {
    ctx.fillStyle = '#3c4a63';
    ctx.fillRect(-58, -14, 10, 20);
    ctx.fillStyle = '#f2f5f8';
    ctx.fillRect(-16, -26, 40, 22);
    windowPane(ctx, -10, -21, 12, 11, true);
    windowPane(ctx, 8, -21, 12, 11, true);
    ctx.fillStyle = '#c9503f';
    ctx.fillRect(-18, -30, 44, 5);
  } else {
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -78); ctx.stroke();
    ctx.fillStyle = sail;
    ctx.beginPath();
    ctx.moveTo(3, -76);
    ctx.quadraticCurveTo(34, -44, 38, -8);
    ctx.lineTo(3, -8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(sail, -0.1);
    ctx.beginPath();
    ctx.moveTo(-3, -70);
    ctx.quadraticCurveTo(-26, -42, -30, -8);
    ctx.lineTo(-3, -8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9503f';
    ctx.beginPath();
    ctx.moveTo(0, -78);
    ctx.lineTo(16, -73 + Math.sin(t * 5) * 1.5);
    ctx.lineTo(0, -68);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function signBoard(ctx, x, y, w, text, board = '#7a5a38', ink = '#fdf6e0', fontPx = 15) {
  softShadow(ctx, x + w / 2, y + 26, w * 0.55, 6, 0.18);
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(x + w / 2 - 3, y, 6, 28);
  ctx.fillStyle = board;
  roundRect(ctx, x, y - 30, w, 32, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x + 3, y - 27, w - 6, 26, 4);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `700 ${fontPx}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y - 13);
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

// Final postcard pass: warm light wash, vignette, paper grain.
export function postcardFinish(ctx, warm = 'rgba(255,190,110,0.10)', grainSeed = 99) {
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, PW, PH);
  const v = ctx.createRadialGradient(PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PH * 0.95);
  v.addColorStop(0, 'rgba(30,20,50,0)');
  v.addColorStop(1, 'rgba(30,20,50,0.26)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PW, PH);
  const rand = mulberry32(grainSeed);
  for (let i = 0; i < 700; i++) {
    ctx.globalAlpha = rand() * 0.05;
    ellipse(ctx, rand() * PW, rand() * PH, 1.1, 1.1, rand() > 0.5 ? '#ffffff' : '#201838');
  }
  ctx.globalAlpha = 1;
}

export function clockFace(ctx, x, y, r, hourAngle, minuteAngle) {
  ellipse(ctx, x, y, r + 4, r + 4, '#5d4630');
  ellipse(ctx, x, y, r, r, '#fdf8ea');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ellipse(ctx, x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82, i % 3 === 0 ? 2.4 : 1.4, i % 3 === 0 ? 2.4 : 1.4, '#5d4630');
  }
  ctx.strokeStyle = '#33302e';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52);
  ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(minuteAngle) * r * 0.78, y - Math.cos(minuteAngle) * r * 0.78);
  ctx.stroke();
  ellipse(ctx, x, y, 2.6, 2.6, '#c9503f');
}

export { clamp, lerp };
