// Eight places, each painted twice from the same code: once as it was a
// century ago, once as it is today. Every scene hides exactly twelve
// differences, and each one is a small true-to-life change — a well that
// became a fountain, a sapling that grew into the village apple tree.
// Finding a difference reveals its one-line story, so finishing a scene
// reads like a hundred years of a place's life in twelve sentences.
//
// The past and present share every seeded scatter (stars, speckles, grass),
// so nothing differs except the twelve authored changes. Animated touches
// (birds, smoke, water shimmer, flags) run on the same clock in both
// pictures and can never leak an answer.

import {
  PW, PH, verticalGradient, ellipse, softShadow, sunDisc, moonDisc, starField,
  cloud, birds, ridge, waterBand, groundTexture, grassTufts, flowerPatch,
  pineTree, leafTree, palmTree, house, windowPane, smokePuffs, person, cat,
  dog, lampPost, flagOnPole, fenceRun, bush, rock, boat, signBoard, roundRect,
  postcardFinish, clockFace,
} from './paint.js';
import { TAU, clamp, lerp, mulberry32, scatter, shade, withAlpha } from './rng.js';

const D = (x, y, r, story, also) => ({ x, y, r, story, also });

// ---------------------------------------------------------------- Gullhaven
const gullStars = scatter(11, 40, 0, 0, PW, 150);
const gullSpeck = scatter(12, 240, 300, 330, PW, PH);
const gullGrass = scatter(13, 46, 330, 350, PW - 8, PH - 8);

function paintGullhaven(ctx, era, t) {
  const now = era === 1;
  verticalGradient(ctx, 0, 0, PW, 300, [[0, '#5d5fa8'], [0.42, '#c97ba0'], [0.75, '#f2a56b'], [1, '#ffd9a0']]);
  starField(ctx, gullStars, t);
  sunDisc(ctx, 148, 282, 30);
  cloud(ctx, 90, 70, 1.05, '#f7c8c0', 0.75);
  cloud(ctx, 300, 46, 0.8, '#eeb4c4', 0.7);
  cloud(ctx, 520, 84, 1.2, '#f9d3b8', 0.8);
  cloud(ctx, 430, 140, 0.62, '#f2b8a8', 0.6);
  birds(ctx, t, 5, 92);
  // distant headland + sea
  ridge(ctx, 21, 296, 46, '#7a6a9e');
  waterBand(ctx, 296, PH, '#2e5f86', '#e8907a', t, 31);
  // sun glitter path
  const rand = mulberry32(41);
  for (let i = 0; i < 46; i++) {
    const y = 302 + rand() * 150;
    const w = 6 + rand() * (10 + (y - 300) * 0.22);
    ctx.strokeStyle = `rgba(255,205,130,${0.25 + rand() * 0.45})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(148 - w / 2 + (rand() - 0.5) * 26, y);
    ctx.lineTo(148 + w / 2 + (rand() - 0.5) * 26, y);
    ctx.stroke();
  }
  // harbour spit of land, right side
  ctx.fillStyle = '#5d7a52';
  ctx.beginPath();
  ctx.moveTo(300, PH);
  ctx.quadraticCurveTo(330, 372, 420, 344);
  ctx.quadraticCurveTo(520, 318, PW, 330);
  ctx.lineTo(PW, PH);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6d8a5c';
  ctx.beginPath();
  ctx.moveTo(330, PH);
  ctx.quadraticCurveTo(360, 392, 450, 362);
  ctx.quadraticCurveTo(540, 340, PW, 352);
  ctx.lineTo(PW, PH);
  ctx.closePath(); ctx.fill();
  groundTexture(ctx, gullSpeck, ['#4d6b42', '#87a06a', '#c9b083']);
  grassTufts(ctx, gullGrass, '#4d7a44', t);
  // rocky shore
  rock(ctx, 318, 452, 30, '#7d8494');
  rock(ctx, 356, 464, 22, '#8d94a4');
  rock(ctx, 286, 466, 18, '#6e7688');
  // pier
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(196, 428, 150, 9);
  for (let i = 0; i < 6; i++) ctx.fillRect(204 + i * 27, 428, 7, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(196, 428, 150, 3);

  // DIFF 1: harbour buoy — plain red can then, lit yellow buoy now.
  const bobY = Math.sin(t * 1.8) * 2.5;
  ellipse(ctx, 86, 352 + bobY, 20, 5, 'rgba(255,255,255,0.3)');
  ctx.fillStyle = now ? '#f2b63c' : '#c9403d';
  ctx.beginPath();
  ctx.moveTo(72, 352 + bobY); ctx.lineTo(78, 330 + bobY); ctx.lineTo(94, 330 + bobY); ctx.lineTo(100, 352 + bobY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  ctx.fillRect(75, 340 + bobY, 22, 6);
  if (now) {
    ellipse(ctx, 86, 324 + bobY, 5, 5, '#fff2c0');
    const g = ctx.createRadialGradient(86, 324 + bobY, 1, 86, 324 + bobY, 26);
    g.addColorStop(0, 'rgba(255,230,150,0.8)'); g.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(86, 324 + bobY, 26, 0, TAU); ctx.fill();
  } else {
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(86, 330 + bobY); ctx.lineTo(86, 318 + bobY); ctx.stroke();
    ellipse(ctx, 86, 315 + bobY, 4, 4, '#5d4630');
  }

  // DIFF 2: the boat — sail then, motor cruiser now.
  boat(ctx, 168, 392, 0.92, now ? '#2e7d8c' : '#a24a38', '#f6efdd', t, now);

  // lighthouse on the point
  const lx = 438, lBase = 352, lTop = 176;
  softShadow(ctx, lx, lBase + 4, 52, 12, 0.25);
  rock(ctx, lx - 34, lBase + 8, 24, '#7d8494');
  rock(ctx, lx + 36, lBase + 10, 20, '#8d94a4');
  // DIFF 3: lighthouse stripes repainted red -> teal in 1978.
  const stripe = now ? '#1f7d84' : '#c9403d';
  for (let i = 0; i < 5; i++) {
    const y1 = lerp(lBase, lTop, i / 5), y0 = lerp(lBase, lTop, (i + 1) / 5);
    const w1 = lerp(30, 19, i / 5), w0 = lerp(30, 19, (i + 1) / 5);
    ctx.fillStyle = i % 2 ? '#fdf6e8' : stripe;
    ctx.beginPath();
    ctx.moveTo(lx - w1, y1); ctx.lineTo(lx - w0, y0); ctx.lineTo(lx + w0, y0); ctx.lineTo(lx + w1, y1);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(60,40,80,0.14)';
    ctx.beginPath();
    ctx.moveTo(lx + w1 * 0.45, y1); ctx.lineTo(lx + w0 * 0.45, y0); ctx.lineTo(lx + w0, y0); ctx.lineTo(lx + w1, y1);
    ctx.closePath(); ctx.fill();
  }
  windowPane(ctx, lx - 6, 268, 12, 17, true);
  windowPane(ctx, lx - 6, 214, 12, 17, now);
  // gallery + lamp room
  ctx.fillStyle = '#33404e';
  ctx.fillRect(lx - 27, lTop - 8, 54, 9);
  for (let i = 0; i < 9; i++) ctx.fillRect(lx - 25 + i * 6, lTop - 20, 2.4, 13);
  ctx.fillRect(lx - 27, lTop - 22, 54, 3.4);
  // DIFF 4: oil lamp -> LED beacon (brighter, cooler, with a light beam).
  const lampColour = now ? '#dff4ff' : '#ffca6a';
  const glow = ctx.createRadialGradient(lx, lTop - 38, 2, lx, lTop - 38, now ? 74 : 46);
  glow.addColorStop(0, now ? 'rgba(200,235,255,0.95)' : 'rgba(255,200,110,0.9)');
  glow.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx, lTop - 38, now ? 74 : 46, 0, TAU); ctx.fill();
  if (now) {
    const sweep = Math.sin(t * 0.45) * 0.5;
    ctx.save();
    ctx.translate(lx, lTop - 38);
    ctx.rotate(-0.32 + sweep);
    const beam = ctx.createLinearGradient(0, 0, -270, 0);
    beam.addColorStop(0, 'rgba(220,242,255,0.5)');
    beam.addColorStop(1, 'rgba(220,242,255,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-270, -34); ctx.lineTo(-270, 40);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = lampColour;
  ctx.fillRect(lx - 13, lTop - 52, 26, 30);
  ctx.strokeStyle = '#33404e'; ctx.lineWidth = 3;
  ctx.strokeRect(lx - 13, lTop - 52, 26, 30);
  ctx.beginPath(); ctx.moveTo(lx, lTop - 52); ctx.lineTo(lx, lTop - 22); ctx.stroke();
  ctx.fillStyle = '#33404e';
  ctx.beginPath();
  ctx.moveTo(lx - 19, lTop - 52); ctx.lineTo(lx, lTop - 76); ctx.lineTo(lx + 19, lTop - 52);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, lx, lTop - 78, 3.4, 3.4, '#d9a441');

  // keeper's cottage + village houses
  house(ctx, 472, 368, 86, 58, { wall: '#f2e3c6', roof: '#8a5a44', smoke: !now, t, doorAt: 0.42, windows: [[0.1, 0.66], [0.72, 0.66]] });
  // DIFF 5: cottage roof re-tiled slate blue.
  house(ctx, 540, 416, 66, 74, { wall: '#f6e8d8', roof: now ? '#3c5a8c' : '#b5523c', door: '#2e6b6b', doorAt: 0.36, windows: [[0.12, 0.74], [0.66, 0.74], [0.12, 0.34]] });
  house(ctx, 352, 436, 62, 48, { wall: '#eed9b8', roof: '#a24a38', doorAt: 0.6, windows: [[0.12, 0.6]], chimney: false });
  // DIFF 6: fish-market sign became the harbour café.
  signBoard(ctx, 452, 446, 104, now ? 'HARBOUR CAFÉ' : 'FISH MARKET', now ? '#2e6b6b' : '#7a5a38', '#fdf6e0', 13.5);
  // DIFF 7: the well became a fountain in 1962.
  if (!now) {
    softShadow(ctx, 530, 452, 30, 8, 0.22);
    ctx.fillStyle = '#9aa0ac';
    ctx.beginPath(); ctx.ellipse(530, 442, 26, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7d8494';
    ctx.fillRect(504, 442, 52, 12);
    ctx.fillStyle = '#5d7a9e';
    ctx.beginPath(); ctx.ellipse(530, 441, 20, 7, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(510, 442); ctx.lineTo(510, 406); ctx.moveTo(550, 442); ctx.lineTo(550, 406); ctx.stroke();
    ctx.fillStyle = '#8a5a44';
    ctx.beginPath(); ctx.moveTo(500, 408); ctx.lineTo(530, 390); ctx.lineTo(560, 408); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(530, 406); ctx.lineTo(530, 428); ctx.stroke();
    ctx.fillStyle = '#7a5a3c';
    ctx.fillRect(522, 428, 16, 12);
  } else {
    softShadow(ctx, 530, 454, 34, 9, 0.22);
    ctx.fillStyle = '#b8c4cc';
    ctx.beginPath(); ctx.ellipse(530, 446, 32, 12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#93a5b0';
    ctx.fillRect(498, 446, 64, 10);
    ctx.fillStyle = '#7fc4d8';
    ctx.beginPath(); ctx.ellipse(530, 445, 26, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#aebcc4';
    ctx.fillRect(526, 416, 8, 30);
    ctx.beginPath(); ctx.ellipse(530, 418, 15, 5.5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(190,235,250,0.95)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (const dx of [-16, -8, 0, 8, 16]) {
      const lift = Math.sin(t * 3.2 + dx) * 2;
      ctx.beginPath();
      ctx.moveTo(530, 404 + lift * 0.4);
      ctx.quadraticCurveTo(530 + dx * 0.7, 408, 530 + dx * 1.35, 442);
      ctx.stroke();
    }
    ellipse(ctx, 530, 402, 4, 6, 'rgba(210,242,252,0.95)');
  }
  // DIFF 8: sapling -> the village apple tree, still bearing.
  if (!now) {
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(398, 452); ctx.quadraticCurveTo(396, 428, 398, 410); ctx.stroke();
    bush(ctx, 398, 416, 17, '#5d9e57', null, 8);
    fenceRun(ctx, 372, 456, 52, '#8a6844', 4);
  } else {
    leafTree(ctx, 398, 454, 104, '#4d944f', '#e05252', 17);
  }
  // DIFF 9: harbour flag — red ensign then, teal gull flag now.
  flagOnPole(ctx, 336, 448, 86, now ? '#1f7d84' : '#c9403d', t, now ? '#ffffff' : '#ffd76e');
  // DIFF 10: lamp post, gas lantern -> modern LED.
  lampPost(ctx, 482, 452, 62, true, now ? 'new' : 'old');
  // DIFF 11: bicycle leaning on the pier -> electric scooter.
  if (!now) {
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 3;
    for (const wx of [238, 272]) { ctx.beginPath(); ctx.arc(wx, 420, 13, 0, TAU); ctx.stroke(); }
    ctx.beginPath();
    ctx.moveTo(238, 420); ctx.lineTo(254, 398); ctx.lineTo(272, 420); ctx.lineTo(250, 420); ctx.lineTo(258, 396);
    ctx.moveTo(250, 392); ctx.lineTo(262, 392);
    ctx.stroke();
    ctx.fillStyle = '#7a4a2e'; ctx.fillRect(246, 390, 13, 4);
  } else {
    ctx.fillStyle = '#e8b13c';
    roundRect(ctx, 232, 406, 46, 13, 6); ctx.fill();
    ctx.fillStyle = '#33404e';
    ellipse(ctx, 240, 422, 10, 10, '#33404e');
    ellipse(ctx, 272, 422, 10, 10, '#33404e');
    ellipse(ctx, 240, 422, 4.4, 4.4, '#cfd8de');
    ellipse(ctx, 272, 422, 4.4, 4.4, '#cfd8de');
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(268, 410); ctx.lineTo(278, 390); ctx.stroke();
    ctx.fillStyle = '#33404e'; ctx.fillRect(244, 398, 22, 6);
    ellipse(ctx, 282, 392, 5, 5, '#fff2c0');
  }
  // DIFF 12: the pier cat — black then, ginger now (descendants, surely).
  cat(ctx, 300, 430, 13, now ? '#e8913a' : '#33333e', t);
  // people strolling
  person(ctx, 430, 458, 52, { coat: now ? '#2e7d8c' : '#7a4a6e', hat: now ? null : '#e8dcc2', hair: '#4a3428', skirt: now ? null : '#5d4a7a', pose: 'walk', t });
  person(ctx, 580, 458, 48, { coat: '#c9503f', hat: '#33404e', pose: 'wave', t });
  bush(ctx, 596, 452, 20, '#3f7d44', '#e05252', 23);
  flowerPatch(ctx, scatter(19, 16, 340, 420, 470, 464), ['#f28bb4', '#ffd76e', '#ffffff']);
  postcardFinish(ctx);
}

const gullhaven = {
  id: 'gullhaven', name: 'Gullhaven Light', place: 'a fishing village at dusk',
  pastYear: 1925, presentYear: 2025, paint: paintGullhaven,
  diffs: [
    D(86, 338, 30, 'The plain red buoy got a solar light in 1989 — no more rowing out with a lantern.'),
    D(168, 372, 52, 'Grandad’s sailboat retired in 1974; the family runs a motor cruiser now.'),
    D(438, 264, 40, 'The lighthouse stripes were repainted teal in 1978, to match the lifeboat.'),
    D(438, 138, 34, 'The oil lamp became an LED beacon in 2016 — it sweeps the bay all night.'),
    D(573, 352, 36, 'Storm damage in 1999: the cottage roof was re-tiled slate blue.'),
    D(494, 432, 32, 'The fish market closed in 2008 and reopened as the Harbour Café.'),
    D(532, 422, 34, 'The village well became a fountain in 1962, the year the pipes arrived.'),
    D(398, 404, 46, 'The sapling the school planted in 1925 is now the village apple tree.'),
    D(360, 376, 34, 'The harbour flag changed in 1985 — red ensign out, teal gull flag in.'),
    D(482, 398, 34, 'The gas lamp was the last in the county; LED replaced it in 2019.'),
    D(255, 408, 34, 'The postman’s bicycle gave way to an electric scooter in 2021.'),
    D(300, 416, 28, 'The pier cat is ginger now. The black one’s great-grandkittens run the harbour.'),
  ],
};

// ---------------------------------------------------------------- Pinewood
const pineStars = scatter(51, 26, 0, 0, PW, 110);
const pineSpeck = scatter(52, 220, 0, 356, PW, PH);
const pineGrass = scatter(53, 40, 0, 380, PW, PH);

function paintPinewood(ctx, era, t) {
  const now = era === 1;
  verticalGradient(ctx, 0, 0, PW, 330, [[0, '#8fc3e8'], [0.55, '#cfe8f4'], [1, '#fdeecb']]);
  starField(ctx, pineStars, t, '#ffffff');
  sunDisc(ctx, 540, 66, 26, '#fff6d8', '#ffe29a');
  cloud(ctx, 120, 62, 1.1, '#ffffff', 0.95);
  cloud(ctx, 330, 40, 0.8, '#ffffff', 0.9);
  cloud(ctx, 470, 110, 0.66, '#fdf4e4', 0.85);
  birds(ctx, t, 4, 70, 'rgba(50,70,100,0.75)');
  ridge(ctx, 61, 300, 150, '#7d9bb8', '#ffffff');
  ridge(ctx, 67, 322, 108, '#5d8468', 'rgba(255,255,255,0.7)');
  // pine forest band
  const forest = mulberry32(71);
  for (let i = 0; i < 26; i++) {
    const x = forest() * PW, y = 318 + forest() * 34, h = 44 + forest() * 42;
    if (x > 150 && x < 470 && y > 330) continue;
    pineTree(ctx, x, y, h, i % 3 ? '#2e6b46' : '#35754e');
  }
  // meadow + platform
  verticalGradient(ctx, 0, 344, PW, PH - 344, [[0, '#8ab86a'], [1, '#5d8a4a']]);
  groundTexture(ctx, pineSpeck, ['#4d7a3e', '#a4c47e', '#e8d9a8']);
  grassTufts(ctx, pineGrass, '#4d7a3e', t);
  flowerPatch(ctx, scatter(73, 22, 8, 420, 150, 464), ['#ffffff', '#ffd76e', '#f28bb4']);
  // tracks
  ctx.fillStyle = '#8d8578';
  ctx.fillRect(0, 424, PW, 26);
  const gravel = mulberry32(79);
  for (let i = 0; i < 160; i++) {
    ctx.globalAlpha = 0.3 + gravel() * 0.5;
    ellipse(ctx, gravel() * PW, 426 + gravel() * 22, 2.2, 1.5, gravel() > 0.5 ? '#6e675c' : '#a89e8e');
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#6b4a2f';
  for (let x = 6; x < PW; x += 26) ctx.fillRect(x, 430, 15, 5);
  ctx.fillStyle = '#c8ccd2';
  ctx.fillRect(0, 428, PW, 3.4);
  ctx.fillRect(0, 441, PW, 3.4);
  // platform
  ctx.fillStyle = '#c9b490';
  ctx.fillRect(120, 398, 380, 28);
  ctx.fillStyle = '#e8dcc2';
  ctx.fillRect(120, 398, 380, 6);
  ctx.strokeStyle = 'rgba(120,95,60,0.35)';
  ctx.lineWidth = 1.4;
  for (let x = 140; x < 500; x += 34) { ctx.beginPath(); ctx.moveTo(x, 404); ctx.lineTo(x, 424); ctx.stroke(); }

  // station building
  house(ctx, 216, 400, 190, 96, {
    wall: '#f2e0bc', roof: '#7a4a3a', smoke: !now, t, roofH: 44,
    doorAt: 0.44, windows: [[0.08, 0.66], [0.78, 0.66], [0.08, 0.28], [0.78, 0.28]],
  });
  // canopy over platform
  ctx.fillStyle = now ? '#3c5a6e' : '#8a5a44';
  ctx.beginPath();
  ctx.moveTo(196, 344); ctx.lineTo(426, 344); ctx.lineTo(442, 362); ctx.lineTo(180, 362);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(196, 344, 230, 4);
  ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 4;
  for (const px of [196, 426]) { ctx.beginPath(); ctx.moveTo(px, 362); ctx.lineTo(px, 400); ctx.stroke(); }
  // DIFF 1: station sign — hand-painted then, enamel now (and renamed).
  signBoard(ctx, 252, 352, 118, now ? 'PINEWOOD' : 'PINE WOOD HALT', now ? '#1f4a5e' : '#5d4630', '#fdf6e0', now ? 17 : 13);
  // DIFF 2: clock — the old one stopped at ten past ten for years.
  clockFace(ctx, 311, 282, 19, now ? (2.6 / 12) * TAU : (10.17 / 12) * TAU, now ? (38 / 60) * TAU : (10 / 60) * TAU);
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(303, 256, 16, 10);
  // DIFF 3: water tower for steam engines -> solar canopy + battery hut.
  if (!now) {
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const [x1, x2] of [[66, 58], [96, 104]]) { ctx.beginPath(); ctx.moveTo(x1, 402); ctx.lineTo(x2, 318); ctx.stroke(); }
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(62, 372); ctx.lineTo(100, 344); ctx.moveTo(100, 372); ctx.lineTo(62, 344); ctx.stroke();
    ctx.fillStyle = '#8a5a44';
    roundRect(ctx, 46, 272, 70, 50, 8); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(46, 292, 70, 5); ctx.fillRect(46, 308, 70, 5);
    ctx.fillStyle = '#6e4634';
    ctx.beginPath(); ctx.moveTo(42, 274); ctx.lineTo(81, 248); ctx.lineTo(120, 274); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(104, 318); ctx.quadraticCurveTo(128, 330, 126, 356); ctx.stroke();
  } else {
    ctx.strokeStyle = '#5a6a78'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const px of [58, 104]) { ctx.beginPath(); ctx.moveTo(px, 402); ctx.lineTo(px, 322); ctx.stroke(); }
    ctx.save();
    ctx.translate(81, 306);
    ctx.rotate(-0.32);
    ctx.fillStyle = '#24425e';
    roundRect(ctx, -52, -30, 104, 58, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(150,200,240,0.8)'; ctx.lineWidth = 1.6;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-52 + i * 21, -30); ctx.lineTo(-52 + i * 21, 28); ctx.stroke(); }
    for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-52, -30 + i * 19); ctx.lineTo(52, -30 + i * 19); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.moveTo(-52, 28); ctx.lineTo(-6, -30); ctx.lineTo(16, -30); ctx.lineTo(-30, 28); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#dfe6ea';
    roundRect(ctx, 52, 366, 58, 36, 4); ctx.fill();
    ctx.fillStyle = '#3f9e57';
    ellipse(ctx, 68, 384, 7, 7, '#3f9e57');
    ctx.fillStyle = '#5a6a78';
    ctx.font = '700 11px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('kWh', 79, 385);
  }
  // DIFF 4: semaphore signal -> colour-light signal.
  if (!now) {
    ctx.strokeStyle = '#e8e4da'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(528, 424); ctx.lineTo(528, 330); ctx.stroke();
    ctx.fillStyle = '#c9403d';
    ctx.save(); ctx.translate(528, 342); ctx.rotate(-0.7);
    ctx.fillRect(0, -6, 44, 12);
    ctx.fillStyle = '#fdf6e0'; ctx.fillRect(30, -6, 9, 12);
    ctx.restore();
    ellipse(ctx, 528, 342, 6, 6, '#33404e');
    ellipse(ctx, 528, 362, 6, 6, '#c9403d');
  } else {
    ctx.strokeStyle = '#5a6a78'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(528, 424); ctx.lineTo(528, 338); ctx.stroke();
    ctx.fillStyle = '#232a32';
    roundRect(ctx, 514, 300, 28, 46, 6); ctx.fill();
    ellipse(ctx, 528, 313, 7, 7, '#5a2020');
    ellipse(ctx, 528, 333, 7, 7, '#3fe07a');
    const g = ctx.createRadialGradient(528, 333, 1, 528, 333, 24);
    g.addColorStop(0, 'rgba(80,255,150,0.65)'); g.addColorStop(1, 'rgba(80,255,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(528, 333, 24, 0, TAU); ctx.fill();
  }
  // DIFF 5: the train itself — steam then, sleek electric now.
  if (!now) {
    // tender + cab + boiler
    ctx.fillStyle = '#33404e';
    roundRect(ctx, 330, 384, 66, 34, 4); ctx.fill();
    ctx.fillStyle = '#232a32';
    ellipse(ctx, 363, 384, 30, 9, '#232a32');
    ctx.fillStyle = '#2e4a3e';
    roundRect(ctx, 268, 362, 62, 56, 4); ctx.fill();
    windowPane(ctx, 282, 372, 26, 24, true);
    ctx.fillStyle = '#22382e';
    ctx.fillRect(262, 356, 74, 9);
    const boiler = ctx.createLinearGradient(0, 380, 0, 418);
    boiler.addColorStop(0, '#4a5a66'); boiler.addColorStop(0.5, '#2e3a44'); boiler.addColorStop(1, '#1e262e');
    ctx.fillStyle = boiler;
    roundRect(ctx, 150, 382, 122, 36, 16); ctx.fill();
    ellipse(ctx, 152, 400, 10, 18, '#232a32');
    ctx.fillStyle = '#c9403d';
    ctx.fillRect(140, 412, 16, 10);
    ctx.fillStyle = '#33404e';
    ctx.fillRect(176, 360, 15, 26);
    ctx.beginPath(); ctx.moveTo(172, 362); ctx.lineTo(195, 362); ctx.lineTo(190, 352); ctx.lineTo(177, 352); ctx.closePath(); ctx.fill();
    ellipse(ctx, 216, 378, 12, 10, '#b08a4a');
    ellipse(ctx, 244, 380, 9, 8, '#b08a4a');
    smokePuffs(ctx, 184, 350, t, 'rgba(240,242,246,');
    for (const [wx, wr] of [[176, 15], [216, 15], [256, 15], [300, 12], [368, 12]]) {
      ellipse(ctx, wx, 424 - wr + 8, wr, wr, '#232a32');
      ellipse(ctx, wx, 424 - wr + 8, wr * 0.45, wr * 0.45, '#8d94a0');
    }
    ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(176, 417); ctx.lineTo(256, 417); ctx.stroke();
    ellipse(ctx, 146, 392, 6, 6, '#ffd76e');
  } else {
    const body = ctx.createLinearGradient(0, 366, 0, 420);
    body.addColorStop(0, '#f2f6f8'); body.addColorStop(0.6, '#c9d8e2'); body.addColorStop(1, '#93a9ba');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(132, 418);
    ctx.quadraticCurveTo(128, 388, 168, 374);
    ctx.lineTo(396, 368);
    ctx.lineTo(396, 418);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1f7d84';
    ctx.beginPath();
    ctx.moveTo(136, 404);
    ctx.quadraticCurveTo(210, 392, 396, 390);
    ctx.lineTo(396, 404);
    ctx.quadraticCurveTo(220, 406, 140, 414);
    ctx.closePath(); ctx.fill();
    // window band
    ctx.fillStyle = '#24425e';
    roundRect(ctx, 186, 378, 196, 17, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    for (let i = 0; i < 7; i++) ctx.fillRect(196 + i * 27, 380, 15, 4);
    ctx.fillStyle = '#16283c';
    ctx.beginPath();
    ctx.moveTo(150, 392);
    ctx.quadraticCurveTo(160, 378, 182, 376);
    ctx.lineTo(182, 394);
    ctx.closePath(); ctx.fill();
    ellipse(ctx, 146, 406, 7, 5, '#fff2c0');
    // pantograph + wire
    ctx.strokeStyle = 'rgba(60,70,84,0.75)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(PW, 330); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(300, 368); ctx.lineTo(322, 340); ctx.lineTo(344, 368);
    ctx.moveTo(306, 332); ctx.lineTo(338, 332);
    ctx.stroke();
    ctx.fillStyle = '#33404e';
    roundRect(ctx, 176, 416, 70, 12, 4); ctx.fill();
    roundRect(ctx, 316, 416, 70, 12, 4); ctx.fill();
  }
  // DIFF 6: horse cart waiting -> electric shuttle bus.
  if (!now) {
    ctx.fillStyle = '#7a5a3c';
    roundRect(ctx, 452, 384, 62, 22, 3); ctx.fill();
    ctx.fillStyle = '#a8845c';
    ctx.fillRect(452, 376, 62, 10);
    for (const wx of [464, 502]) {
      ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(wx, 414, 13, 0, TAU); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(wx - Math.cos(a) * 12, 414 - Math.sin(a) * 12);
        ctx.lineTo(wx + Math.cos(a) * 12, 414 + Math.sin(a) * 12);
        ctx.stroke();
      }
    }
    // horse
    ctx.fillStyle = '#7a5238';
    ellipse(ctx, 548, 388, 30, 15, '#7a5238');
    ctx.save(); ctx.translate(572, 374); ctx.rotate(0.6);
    ellipse(ctx, 0, 0, 17, 8.5, '#7a5238');
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(560, 380); ctx.lineTo(578, 356); ctx.lineTo(588, 362); ctx.lineTo(572, 388);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a3428';
    ctx.beginPath();
    ctx.moveTo(556, 382); ctx.quadraticCurveTo(570, 356, 580, 352); ctx.lineTo(576, 384);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a5238'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const dx of [-20, -10, 14, 24]) { ctx.beginPath(); ctx.moveTo(548 + dx, 398); ctx.lineTo(548 + dx, 426); ctx.stroke(); }
    ctx.strokeStyle = '#4a3428'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(520, 382); ctx.quadraticCurveTo(508, 400, 512, 420); ctx.stroke();
    ellipse(ctx, 584, 362, 2.4, 2.4, '#2c2c34');
  } else {
    ctx.fillStyle = '#f2b63c';
    roundRect(ctx, 448, 362, 140, 52, 12); ctx.fill();
    ctx.fillStyle = '#24425e';
    roundRect(ctx, 458, 370, 104, 20, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 4; i++) ctx.fillRect(464 + i * 26, 373, 16, 5);
    ctx.fillStyle = '#fdf6e0';
    roundRect(ctx, 500, 394, 44, 13, 3); ctx.fill();
    ctx.fillStyle = '#5d4630';
    ctx.font = '700 10px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('SHUTTLE', 522, 401);
    ellipse(ctx, 478, 416, 13, 13, '#232a32');
    ellipse(ctx, 556, 416, 13, 13, '#232a32');
    ellipse(ctx, 478, 416, 5.5, 5.5, '#cfd8de');
    ellipse(ctx, 556, 416, 5.5, 5.5, '#cfd8de');
    ellipse(ctx, 584, 398, 5, 6, '#fff2c0');
  }
  // DIFF 7: poster board — seaside excursion then, trail map now.
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(150, 356, 44, 46);
  ctx.fillStyle = now ? '#eaf4ea' : '#f6e3c0';
  ctx.fillRect(154, 360, 36, 38);
  if (!now) {
    sunDisc(ctx, 172, 374, 8, '#ffe9a8', '#ffb84d');
    ctx.fillStyle = '#2e7d9e';
    ctx.beginPath();
    ctx.moveTo(154, 390);
    for (let i = 0; i <= 6; i++) ctx.lineTo(154 + i * 6, 390 + Math.sin(i * 1.7) * 2.4);
    ctx.lineTo(190, 398); ctx.lineTo(154, 398);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a24a38';
    ctx.font = '700 8px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('SEASIDE', 172, 366);
  } else {
    ctx.strokeStyle = '#3f9e57'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(158, 394);
    ctx.quadraticCurveTo(166, 378, 176, 384);
    ctx.quadraticCurveTo(184, 388, 186, 368);
    ctx.stroke();
    ellipse(ctx, 158, 394, 3.4, 3.4, '#c9403d');
    ellipse(ctx, 186, 368, 3.4, 3.4, '#1f7d84');
    pineTree(ctx, 164, 380, 20, '#2e6b46');
    ctx.fillStyle = '#2e6b46';
    ctx.font = '700 8px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('TRAILS', 172, 366);
  }
  // DIFF 8: platform lamp, oil -> LED.
  lampPost(ctx, 436, 400, 56, true, now ? 'new' : 'old');
  // DIFF 9: the big pine by the fence — felled in a storm, bench + sapling now.
  if (!now) pineTree(ctx, 52, 462, 128, '#2e6b46');
  else {
    ctx.fillStyle = '#a8845c';
    ctx.fillRect(36, 448, 34, 14);
    ellipse(ctx, 53, 448, 17, 6, '#c9a878');
    ellipse(ctx, 53, 448, 10, 3.6, '#a8845c');
    pineTree(ctx, 96, 464, 44, '#35754e');
    ctx.fillStyle = '#7a5a3c';
    ctx.fillRect(66, 440, 46, 6);
    ctx.fillRect(66, 428, 46, 5);
    ctx.fillRect(70, 446, 6, 14); ctx.fillRect(102, 446, 6, 14);
  }
  fenceRun(ctx, 8, 470, 110, '#8a6844', 5);
  // DIFF 10: luggage — steamer trunk then, rolling case + backpack now.
  person(ctx, 412, 400, 50, { coat: now ? '#e07b39' : '#3c4a63', hat: now ? null : '#33404e', hair: '#2c2c34', pose: 'stand', t });
  if (!now) {
    ctx.fillStyle = '#7a4a2e';
    roundRect(ctx, 424, 378, 34, 22, 3); ctx.fill();
    ctx.fillStyle = '#5d4630';
    ctx.fillRect(424, 387, 34, 4);
    ctx.fillRect(436, 378, 5, 22);
    ellipse(ctx, 441, 389, 3, 3, '#d9a441');
  } else {
    ctx.fillStyle = '#1f7d84';
    roundRect(ctx, 426, 372, 22, 28, 5); ctx.fill();
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(432, 372); ctx.lineTo(432, 360); ctx.lineTo(442, 360); ctx.lineTo(442, 372); ctx.stroke();
    ellipse(ctx, 431, 402, 3.4, 3.4, '#232a32');
    ellipse(ctx, 443, 402, 3.4, 3.4, '#232a32');
  }
  // DIFF 11: milk churns -> vending machine.
  if (!now) {
    for (const cx of [228, 252]) {
      ctx.fillStyle = '#b8c4cc';
      ctx.beginPath();
      ctx.moveTo(cx - 10, 400); ctx.lineTo(cx - 7, 374); ctx.lineTo(cx + 7, 374); ctx.lineTo(cx + 10, 400);
      ctx.closePath(); ctx.fill();
      ellipse(ctx, cx, 373, 8, 3.4, '#93a5b0');
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(cx - 6, 378, 3.4, 18);
    }
  } else {
    ctx.fillStyle = '#c9403d';
    roundRect(ctx, 222, 352, 36, 50, 4); ctx.fill();
    ctx.fillStyle = '#24425e';
    roundRect(ctx, 227, 358, 20, 30, 3); ctx.fill();
    const cans = ['#f2b63c', '#3f9e57', '#e07b39', '#7fc4d8', '#f28bb4', '#ffd76e'];
    cans.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(230 + (i % 3) * 6, 362 + Math.floor(i / 3) * 12, 4.4, 8); });
    ctx.fillStyle = '#fdf6e0';
    ctx.fillRect(227, 392, 20, 6);
    ellipse(ctx, 252, 366, 3, 3, '#ffd76e');
  }
  // DIFF 12: station cat on the bench — tabby then, white now.
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(300, 388, 56, 6);
  ctx.fillRect(300, 376, 56, 5);
  ctx.fillRect(304, 394, 6, 8); ctx.fillRect(346, 394, 6, 8);
  cat(ctx, 328, 388, 10.5, now ? '#f2ede2' : '#8a7a6a', t);
  person(ctx, 196, 400, 46, { coat: '#7a4a6e', skirt: '#4a5a7a', hair: '#6b4a2f', pose: 'wave', t });
  bush(ctx, 584, 458, 22, '#3f7d44', null, 83);
  postcardFinish(ctx, 'rgba(255,220,150,0.08)');
}

const pinewood = {
  id: 'pinewood', name: 'Pinewood Station', place: 'a mountain railway halt',
  pastYear: 1928, presentYear: 2028, paint: paintPinewood,
  diffs: [
    D(311, 336, 38, '“Pine Wood Halt” became plain “Pinewood” when the enamel sign went up in 1963.'),
    D(311, 282, 28, 'The old clock stopped at ten past ten in 1951. The new one actually tells time.'),
    D(81, 316, 52, 'Steam engines drank from the water tower; the solar canopy powers the station now.'),
    D(528, 352, 38, 'The semaphore arm came down in 1998 — colour lights do the job today.'),
    D(282, 400, 62, 'Steam gave way to a quiet electric train in 2011. No more soot on the washing.'),
    D(518, 396, 58, 'Old Bess the cart-horse retired in 1955; an electric shuttle meets every train.'),
    D(172, 379, 30, 'Seaside excursion posters became a trail map when the hikers discovered Pinewood.'),
    D(436, 352, 34, 'The platform oil lamp burned until 1972. Its LED grandchild sips power.'),
    D(64, 414, 52, 'The great pine fell in the storm of 2009. A bench and its sapling mark the spot.'),
    D(441, 386, 30, 'Steamer trunks became rolling cases — the platform is kinder to backs now.'),
    D(240, 382, 32, 'Milk churns for the morning train became a vending machine in 2005.'),
    D(328, 376, 28, 'There has always been a station cat. This one is white; the last was tabby.'),
  ],
};

// --------------------------------------------------------------- Riverbend
const riverSpeck = scatter(91, 200, 0, 330, PW, 420);
const riverGrass = scatter(92, 34, 0, 350, PW, 420);

function marketStall(ctx, x, y, awningA, awningB, goods, t) {
  softShadow(ctx, x + 52, y, 62, 10, 0.2);
  ctx.fillStyle = '#8a6844';
  ctx.fillRect(x, y - 44, 104, 44);
  ctx.fillStyle = '#6e5234';
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 4 + i * 21, y - 44, 3, 44);
  ctx.fillStyle = '#a8845c';
  ctx.fillRect(x - 4, y - 50, 112, 8);
  // goods on the counter
  const rand = mulberry32(x * 3 + 7);
  for (let i = 0; i < 22; i++) {
    const gx = x + 6 + rand() * 92, gy = y - 54 - rand() * 10;
    ellipse(ctx, gx, gy, 5.5, 4.6, goods[i % goods.length]);
    ellipse(ctx, gx - 1.6, gy - 1.6, 1.8, 1.4, 'rgba(255,255,255,0.55)');
  }
  // striped awning with scalloped edge
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? awningB : awningA;
    const ax = x - 10 + i * 15.5;
    ctx.beginPath();
    ctx.moveTo(ax, y - 96);
    ctx.lineTo(ax + 15.5, y - 96);
    ctx.lineTo(ax + 18, y - 66);
    ctx.arc(ax + 8, y - 66, 8, 0, Math.PI);
    ctx.lineTo(ax - 2.5, y - 66);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 66); ctx.lineTo(x - 4, y);
  ctx.moveTo(x + 108, y - 66); ctx.lineTo(x + 108, y);
  ctx.stroke();
  // hanging sign dot + bunting under awning handled by caller
  void t;
}

function paintRiverbend(ctx, era, t) {
  const now = era === 1;
  verticalGradient(ctx, 0, 0, PW, 300, [[0, '#6fb6e0'], [0.6, '#bfe4f2'], [1, '#fdf0d0']]);
  sunDisc(ctx, 88, 70, 27);
  cloud(ctx, 250, 58, 1.0, '#ffffff', 0.95);
  cloud(ctx, 470, 44, 0.78, '#ffffff', 0.9);
  cloud(ctx, 560, 118, 0.6, '#fdf6e8', 0.85);
  birds(ctx, t, 4, 84, 'rgba(50,70,100,0.7)');
  ridge(ctx, 97, 268, 74, '#8ab89a', 'rgba(255,255,255,0.5)');
  // old town rooftops behind the market
  const roofs = [[6, 268, 74, 66, '#e8d3ac', '#a24a38'], [86, 276, 62, 54, '#f2e0bc', '#8a5a44'], [452, 272, 70, 60, '#eed9b8', '#96503e'], [528, 264, 78, 72, '#f6e8d0', '#7a4a3a']];
  for (const [x, y, w, h, wall, roof] of roofs) {
    house(ctx, x, y, w, h, { wall, roof, chimney: false, doorAt: 0.42, windows: [[0.14, 0.62], [0.62, 0.62]] });
  }
  // church tower centre-back
  ctx.fillStyle = '#e3d3ae';
  ctx.fillRect(282, 150, 52, 122);
  ctx.fillStyle = 'rgba(0,0,0,0.1)';
  ctx.fillRect(318, 150, 16, 122);
  ctx.fillStyle = '#4a6a7a';
  ctx.beginPath();
  ctx.moveTo(274, 152); ctx.lineTo(308, 84); ctx.lineTo(342, 152);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, 308, 80, 4.5, 4.5, '#d9a441');
  ctx.fillStyle = '#33404e';
  ctx.beginPath();
  ctx.moveTo(298, 196); ctx.lineTo(298, 168); ctx.arc(308, 168, 10, Math.PI, 0); ctx.lineTo(318, 196);
  ctx.closePath(); ctx.fill();
  // DIFF 1: church clock — painted hands then, working clock now.
  clockFace(ctx, 308, 226, 17, now ? (11.05 / 12) * TAU : (6 / 12) * TAU, now ? (4 / 60) * TAU : 0);
  // market square ground
  verticalGradient(ctx, 0, 268, PW, 152, [[0, '#d9bd8e'], [1, '#b89468']]);
  groundTexture(ctx, riverSpeck, ['#a8845c', '#e8d3ac', '#96754e'], 4);
  // cobble arcs
  ctx.strokeStyle = 'rgba(130,100,64,0.3)';
  ctx.lineWidth = 1.6;
  for (let r = 40; r < 340; r += 34) {
    ctx.beginPath(); ctx.ellipse(306, 430, r, r * 0.34, 0, Math.PI, TAU); ctx.stroke();
  }
  // DIFF 2: left stall — fish then (blue awning), flowers now (pink).
  marketStall(ctx, 28, 392, now ? '#e56a9a' : '#2e6b9e', '#fdf6e0',
    now ? ['#f28bb4', '#e05252', '#ffd76e', '#b48ce0', '#ffffff'] : ['#9fc8dc', '#7fb2cc', '#c8dde8', '#e8b13c'], t);
  // DIFF 3: right stall — bread then, pottery now (awning stripes swap).
  marketStall(ctx, 472, 392, now ? '#3f9e57' : '#c9503f', '#fdf6e0',
    now ? ['#2e7d8c', '#e07b39', '#b5523c', '#3c5a8c'] : ['#e0a458', '#c98a3e', '#f0c078', '#a87434'], t);
  // centre stall (shared): vegetables
  marketStall(ctx, 252, 404, '#e8b13c', '#fdf6e0', ['#e05252', '#3f9e57', '#e07b39', '#8ab86a'], t);
  person(ctx, 306, 404, 44, { coat: '#7a4a6e', skirt: '#5d4a7a', hair: '#33302e', pose: 'stand', t });
  // DIFF 4: bunting across the square changed colours for the centenary fair.
  const buntCols = now ? ['#1f7d84', '#f2b63c', '#e56a9a', '#3f9e57'] : ['#c9403d', '#fdf6e0', '#2e6b9e', '#e8b13c'];
  for (const [x0, y0, x1, y1] of [[20, 262, 300, 238], [316, 238, 596, 262]]) {
    ctx.strokeStyle = 'rgba(90,70,50,0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 34, x1, y1);
    ctx.stroke();
    for (let i = 1; i < 12; i++) {
      const f = i / 12;
      const bx = lerp(lerp(x0, (x0 + x1) / 2, f), lerp((x0 + x1) / 2, x1, f), f);
      const by = lerp(lerp(y0, Math.max(y0, y1) + 34, f), lerp(Math.max(y0, y1) + 34, y1, f), f);
      ctx.fillStyle = buntCols[i % 4];
      ctx.beginPath();
      ctx.moveTo(bx - 8, by); ctx.lineTo(bx + 8, by); ctx.lineTo(bx, by + 17);
      ctx.closePath(); ctx.fill();
    }
  }
  // river foreground
  waterBand(ctx, 420, PH, '#2e6b8c', '#7fc4d8', t, 101);
  ctx.fillStyle = '#a8845c';
  ctx.fillRect(0, 414, PW, 8);
  // DIFF 5: the bridge — timber footbridge then, stone arch with lamps now.
  if (!now) {
    ctx.fillStyle = '#7a5a3c';
    ctx.beginPath();
    ctx.moveTo(150, 448);
    ctx.quadraticCurveTo(306, 408, 462, 448);
    ctx.lineTo(462, 460);
    ctx.quadraticCurveTo(306, 424, 150, 460);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(150, 436);
    ctx.quadraticCurveTo(306, 396, 462, 436);
    ctx.stroke();
    for (let i = 0; i <= 8; i++) {
      const f = i / 8;
      const bx = lerp(150, 462, f);
      const by = 448 - Math.sin(f * Math.PI) * 26;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 14); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#b8b0a0';
    ctx.beginPath();
    ctx.moveTo(142, 470);
    ctx.lineTo(142, 446);
    ctx.quadraticCurveTo(306, 404, 470, 446);
    ctx.lineTo(470, 470);
    ctx.lineTo(398, 470);
    ctx.quadraticCurveTo(306, 428, 214, 470);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(110,100,84,0.5)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 9; i++) {
      const bx = 162 + i * 36;
      ctx.beginPath(); ctx.moveTo(bx, 452 - Math.sin((i / 8) * Math.PI) * 18); ctx.lineTo(bx, 470); ctx.stroke();
    }
    ctx.fillStyle = '#cfc6b2';
    ctx.beginPath();
    ctx.moveTo(142, 446);
    ctx.quadraticCurveTo(306, 404, 470, 446);
    ctx.lineTo(470, 454);
    ctx.quadraticCurveTo(306, 414, 142, 454);
    ctx.closePath(); ctx.fill();
    lampPost(ctx, 196, 436, 40, true, 'old');
    lampPost(ctx, 416, 436, 40, true, 'old');
  }
  // DIFF 6: river boat — cargo barge then, tour boat now.
  if (!now) {
    ctx.fillStyle = '#6e4a34';
    ctx.beginPath();
    ctx.moveTo(28, 448); ctx.lineTo(138, 448); ctx.lineTo(126, 464); ctx.lineTo(42, 464);
    ctx.closePath(); ctx.fill();
    const rand = mulberry32(103);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = ['#a8845c', '#8a6844', '#c9a878'][i % 3];
      ctx.fillRect(40 + i * 10.5, 436 - rand() * 4, 10, 12);
    }
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(122, 448); ctx.lineTo(140, 424); ctx.stroke();
  } else {
    ctx.fillStyle = '#fdf6e8';
    ctx.beginPath();
    ctx.moveTo(24, 450); ctx.lineTo(144, 450); ctx.lineTo(132, 466); ctx.lineTo(38, 466);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1f7d84';
    ctx.fillRect(24, 450, 120, 6);
    for (let i = 0; i < 5; i++) windowPane(ctx, 40 + i * 20, 436, 13, 12, true);
    ctx.fillStyle = '#c9503f';
    ctx.beginPath();
    ctx.moveTo(32, 436); ctx.lineTo(136, 436); ctx.lineTo(126, 426); ctx.lineTo(44, 426);
    ctx.closePath(); ctx.fill();
  }
  // DIFF 7: market sign — "MARKET DAY" then, "RIVERBEND MARKET" now.
  signBoard(ctx, 160, 330, 128, now ? 'RIVERBEND MARKET' : 'MARKET DAY · SAT', now ? '#2e6b6b' : '#7a5a38', '#fdf6e0', now ? 12 : 12.5);
  // DIFF 8: barrels of apples -> crates with the co-op logo.
  if (!now) {
    for (const bx of [404, 434]) {
      ctx.fillStyle = '#8a5a3c';
      ctx.beginPath();
      ctx.moveTo(bx - 13, 410); ctx.lineTo(bx - 10, 378); ctx.lineTo(bx + 10, 378); ctx.lineTo(bx + 13, 410);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5d4630';
      ctx.fillRect(bx - 12, 388, 24, 4); ctx.fillRect(bx - 13, 402, 26, 4);
      for (let i = 0; i < 5; i++) ellipse(ctx, bx - 8 + i * 4.4, 376, 4, 4, '#e05252');
    }
  } else {
    for (const [bx, by] of [[392, 386], [424, 386], [408, 360]]) {
      ctx.fillStyle = '#3f9e57';
      roundRect(ctx, bx, by, 30, 26, 3); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
      ctx.strokeRect(bx + 3, by + 3, 24, 20);
      ellipse(ctx, bx + 15, by + 13, 6, 6, '#fdf6e0');
      ellipse(ctx, bx + 15, by + 13, 3.4, 3.4, '#e05252');
    }
  }
  // DIFF 9: the square's tree — pollarded then, in full leaf with a swing now.
  if (!now) {
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(168, 404); ctx.lineTo(168, 348); ctx.stroke();
    ctx.lineWidth = 5;
    for (const [dx, dy] of [[-26, -34], [0, -44], [26, -34], [-14, -50], [14, -50]]) {
      ctx.beginPath();
      ctx.moveTo(168, 356);
      ctx.quadraticCurveTo(168 + dx * 0.5, 356 + dy * 0.6, 168 + dx, 356 + dy);
      ctx.stroke();
      bush(ctx, 168 + dx, 352 + dy, 15, '#5d9e57', null, dx + 40);
    }
  } else {
    leafTree(ctx, 168, 406, 118, '#4d944f', null, 107);
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 2.2;
    const sway = Math.sin(t * 1.1) * 4;
    ctx.beginPath();
    ctx.moveTo(196, 330); ctx.lineTo(202 + sway, 378);
    ctx.moveTo(212, 334); ctx.lineTo(216 + sway, 378);
    ctx.stroke();
    ctx.fillStyle = '#8a5a3c';
    ctx.fillRect(198 + sway, 378, 22, 5);
  }
  // DIFF 10: bicycle with basket -> cargo e-bike.
  if (!now) {
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 3;
    for (const wx of [516, 552]) { ctx.beginPath(); ctx.arc(wx, 404, 14, 0, TAU); ctx.stroke(); }
    ctx.beginPath();
    ctx.moveTo(516, 404); ctx.lineTo(534, 380); ctx.lineTo(552, 404); ctx.lineTo(528, 404); ctx.lineTo(538, 378);
    ctx.stroke();
    ctx.fillStyle = '#c9a878';
    ctx.beginPath();
    ctx.moveTo(548, 376); ctx.lineTo(570, 376); ctx.lineTo(566, 392); ctx.lineTo(552, 392);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 4; i++) ellipse(ctx, 553 + i * 5, 375, 3.6, 3.6, '#f28bb4');
  } else {
    ctx.strokeStyle = '#1f7d84'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    for (const wx of [512, 560]) { ctx.beginPath(); ctx.arc(wx, 406, 13, 0, TAU); ctx.stroke(); }
    ctx.beginPath();
    ctx.moveTo(512, 406); ctx.lineTo(534, 384); ctx.lineTo(560, 406);
    ctx.moveTo(534, 384); ctx.lineTo(548, 384);
    ctx.stroke();
    ctx.fillStyle = '#33404e';
    roundRect(ctx, 524, 392, 20, 11, 3); ctx.fill();
    ellipse(ctx, 534, 397, 3.4, 3.4, '#3fe07a');
    ctx.fillStyle = '#e07b39';
    roundRect(ctx, 486, 378, 30, 24, 4); ctx.fill();
    ctx.fillStyle = '#fdf6e0';
    ctx.font = '700 9px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('FRESH', 501, 390);
  }
  // DIFF 11: swan on the river then, duck family now.
  if (!now) {
    const bob = Math.sin(t * 1.3) * 2;
    ellipse(ctx, 520, 452 + bob, 26, 6, 'rgba(255,255,255,0.35)');
    ellipse(ctx, 520, 446 + bob, 24, 12, '#fdfbf4');
    ctx.strokeStyle = '#fdfbf4'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(538, 444 + bob);
    ctx.quadraticCurveTo(552, 428 + bob, 546, 414 + bob);
    ctx.stroke();
    ellipse(ctx, 546, 412 + bob, 7, 6, '#fdfbf4');
    ctx.fillStyle = '#e8913a';
    ctx.beginPath();
    ctx.moveTo(552, 412 + bob); ctx.lineTo(564, 415 + bob); ctx.lineTo(552, 418 + bob);
    ctx.closePath(); ctx.fill();
    ellipse(ctx, 548, 410 + bob, 1.8, 1.8, '#2c2c34');
    ctx.fillStyle = 'rgba(200,210,220,0.7)';
    ellipse(ctx, 512, 442 + bob, 15, 8, 'rgba(205,215,225,0.8)');
  } else {
    const bob = Math.sin(t * 1.3) * 2;
    const duck = (x, y, s, body, head) => {
      ellipse(ctx, x, y, 17 * s, 9 * s, body);
      ellipse(ctx, x + 14 * s, y - 9 * s, 7 * s, 6.4 * s, head);
      ctx.fillStyle = '#e8b13c';
      ctx.beginPath();
      ctx.moveTo(x + 19 * s, y - 10 * s); ctx.lineTo(x + 28 * s, y - 7 * s); ctx.lineTo(x + 19 * s, y - 5 * s);
      ctx.closePath(); ctx.fill();
      ellipse(ctx, x + 16 * s, y - 11 * s, 1.6 * s, 1.6 * s, '#2c2c34');
    };
    duck(508, 450 + bob, 1, '#8a7a6a', '#2e7d5e');
    duck(478, 456 + bob, 0.55, '#f2d06b', '#f2d06b');
    duck(452, 452 + bob, 0.55, '#f2d06b', '#f2d06b');
    duck(430, 458 + bob, 0.55, '#f2d06b', '#f2d06b');
  }
  // DIFF 12: window flower boxes appeared (and the curtains changed).
  windowPane(ctx, 44, 226, 20, 26, true, now ? '#e56a9a' : '#7a9ec4');
  if (now) {
    ctx.fillStyle = '#7a4a2e';
    ctx.fillRect(40, 252, 28, 8);
    for (let i = 0; i < 6; i++) ellipse(ctx, 44 + i * 4.6, 250, 3.6, 3.6, ['#e05252', '#f28bb4', '#ffd76e'][i % 3]);
  }
  person(ctx, 120, 406, 48, { coat: '#2e6b9e', hat: '#e8dcc2', pose: 'walk', t });
  person(ctx, 452, 408, 46, { coat: '#c9503f', hair: '#6b4a2f', pose: 'point', t, flip: true });
  cat(ctx, 386, 416, 11, '#8a7a6a', t);
  grassTufts(ctx, riverGrass, '#6d9e57', t);
  postcardFinish(ctx, 'rgba(255,225,160,0.07)');
}

const riverbend = {
  id: 'riverbend', name: 'Riverbend Market', place: 'market day by the river',
  pastYear: 1924, presentYear: 2024, paint: paintRiverbend,
  diffs: [
    D(308, 226, 28, 'The church clock had painted hands until 1987. Now it keeps real time.'),
    D(80, 330, 52, 'The fish stall became a flower stall when the river fleet retired in 1994.'),
    D(524, 330, 52, 'Bread out, pottery in — the bakers’ grandchildren throw pots now.'),
    D(306, 256, 46, 'New bunting for the centenary fair in 2024, in the town’s new colours.'),
    D(306, 436, 56, 'The timber footbridge washed away in 1968; the stone arch replaced it.'),
    D(84, 442, 50, 'Cargo barges gave way to the tour boat — same river, slower cargo: people.'),
    D(224, 316, 44, '“Market Day” became “Riverbend Market” when it went year-round in 2001.'),
    D(420, 388, 40, 'Apple barrels became co-op crates, logo and all, in 2015.'),
    D(168, 336, 52, 'The pollarded square tree was left to grow in 1970. It holds a swing now.'),
    D(536, 392, 42, 'The flower bicycle became a cargo e-bike — still delivering, just faster.'),
    D(516, 440, 46, 'The old swan’s territory belongs to a duck family these days.'),
    D(54, 240, 30, 'Flower boxes appeared in 1999, the year Riverbend won “prettiest town”.'),
  ],
};

// ------------------------------------------------------------------- Oasis
const oasisStars = scatter(111, 30, 0, 0, PW, 130);
const oasisSpeck = scatter(112, 260, 0, 320, PW, PH);

function adobeHouse(ctx, x, y, w, h, wall, domeColour, doorColour, lit = true) {
  softShadow(ctx, x + w / 2, y, w * 0.6, h * 0.11, 0.2);
  const g = ctx.createLinearGradient(x, y - h, x + w, y);
  g.addColorStop(0, shade(wall, 0.07));
  g.addColorStop(1, shade(wall, -0.15));
  ctx.fillStyle = g;
  roundRect(ctx, x, y - h, w, h, 7);
  ctx.fill();
  // dome
  const dg = ctx.createRadialGradient(x + w * 0.38, y - h - w * 0.2, 4, x + w / 2, y - h, w * 0.52);
  dg.addColorStop(0, shade(domeColour, 0.25));
  dg.addColorStop(1, shade(domeColour, -0.18));
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.arc(x + w / 2, y - h + 2, w * 0.42, Math.PI, 0);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, x + w / 2, y - h - w * 0.42 - 3, 3.6, 3.6, '#d9a441');
  // arched door + windows
  ctx.fillStyle = doorColour;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.4, y);
  ctx.lineTo(x + w * 0.4, y - h * 0.42);
  ctx.arc(x + w * 0.5, y - h * 0.42, w * 0.1, Math.PI, 0);
  ctx.lineTo(x + w * 0.6, y);
  ctx.closePath(); ctx.fill();
  for (const fx of [0.14, 0.72]) {
    ctx.fillStyle = lit ? '#ffd76e' : '#7fa8c4';
    ctx.beginPath();
    const wx = x + w * fx;
    ctx.moveTo(wx, y - h * 0.34);
    ctx.lineTo(wx, y - h * 0.58);
    ctx.arc(wx + w * 0.07, y - h * 0.58, w * 0.07, Math.PI, 0);
    ctx.lineTo(wx + w * 0.14, y - h * 0.34);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,40,0.6)'; ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function paintOasis(ctx, era, t) {
  const now = era === 1;
  verticalGradient(ctx, 0, 0, PW, 330, [[0, '#3d4a8c'], [0.45, '#b45a7a'], [0.78, '#f08a4b'], [1, '#ffd9a0']]);
  starField(ctx, oasisStars, t);
  sunDisc(ctx, 470, 268, 34, '#fff0c0', '#ff9e57');
  cloud(ctx, 130, 84, 1.0, '#e8a0a8', 0.65);
  cloud(ctx, 350, 52, 0.75, '#d98ca4', 0.6);
  birds(ctx, t, 3, 110, 'rgba(60,40,70,0.75)');
  // dunes
  const dune = (yBase, amp, colour, seed) => {
    const rand = mulberry32(seed);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(-4, PH + 4);
    ctx.lineTo(-4, yBase);
    for (let i = 1; i <= 4; i++) {
      const x = (PW / 4) * i;
      ctx.quadraticCurveTo(x - PW / 8, yBase - amp * (0.5 + rand()), x, yBase - rand() * amp * 0.5);
    }
    ctx.lineTo(PW + 4, PH + 4);
    ctx.closePath(); ctx.fill();
  };
  dune(322, 56, '#d98e5a', 121);
  dune(356, 40, '#e8a868', 127);
  verticalGradient(ctx, 0, 372, PW, PH - 372, [[0, '#f0bc7e'], [1, '#d99a5c']]);
  groundTexture(ctx, oasisSpeck, ['#c98a4e', '#f6d09a', '#b87a44'], 3.4);
  // oasis pool
  ellipse(ctx, 118, 438, 104, 26, '#c98a4e');
  const pool = ctx.createRadialGradient(100, 430, 8, 118, 438, 104);
  pool.addColorStop(0, '#a8e0e8');
  pool.addColorStop(0.7, '#4fa8c4');
  pool.addColorStop(1, '#2e7d9e');
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.ellipse(118, 438, 96, 22, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  const prand = mulberry32(131);
  for (let i = 0; i < 16; i++) {
    const x = 44 + prand() * 150, y = 426 + prand() * 22;
    const shimmer = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.7 + i * 2.1));
    ctx.globalAlpha = shimmer * 0.8;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12 + prand() * 18, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // reeds
  ctx.strokeStyle = '#3f8a57'; ctx.lineWidth = 2.4;
  const reeds = mulberry32(137);
  for (let i = 0; i < 26; i++) {
    const x = 26 + reeds() * 186;
    const y = 446 + reeds() * 14;
    const sway = Math.sin(t * 1.6 + x * 0.1) * 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway * 0.5, y - 14, x + sway, y - 24 - reeds() * 12);
    ctx.stroke();
  }
  palmTree(ctx, 216, 446, 128, 0.24, t);
  palmTree(ctx, 36, 420, 96, -0.18, t);
  // DIFF 1: the great palm by the pool — storm-felled, replanted young.
  if (!now) palmTree(ctx, 150, 428, 150, 0.16, t);
  else palmTree(ctx, 150, 432, 74, 0.16, t);
  // town: adobe domes
  adobeHouse(ctx, 262, 404, 92, 78, '#e8c49a', '#c97a4a', '#2e6b6b');
  adobeHouse(ctx, 446, 396, 84, 68, '#e0b88c', '#b56a42', '#7a4a2e');
  adobeHouse(ctx, 368, 430, 76, 62, '#eecfa8', '#d98e5a', '#a24a38');
  // DIFF 2: watchtower — mud-brick then, whitewashed with a beacon now.
  ctx.fillStyle = now ? '#f2ead8' : '#d9a878';
  ctx.beginPath();
  ctx.moveTo(556, 404); ctx.lineTo(562, 268); ctx.lineTo(592, 268); ctx.lineTo(598, 404);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.beginPath();
  ctx.moveTo(582, 404); ctx.lineTo(584, 268); ctx.lineTo(592, 268); ctx.lineTo(598, 404);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = now ? '#1f7d84' : '#a87444';
  ctx.fillRect(556, 254, 42, 16);
  for (let i = 0; i < 4; i++) ctx.fillRect(558 + i * 11, 244, 7, 12);
  windowPane(ctx, 570, 292, 14, 20, true);
  windowPane(ctx, 570, 336, 14, 20, now);
  if (now) {
    const g = ctx.createRadialGradient(577, 238, 1, 577, 238, 30);
    g.addColorStop(0, 'rgba(255,120,110,0.9)'); g.addColorStop(1, 'rgba(255,120,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(577, 238, 30, 0, TAU); ctx.fill();
    ellipse(ctx, 577, 238, 4.6, 4.6, '#ff6a5e');
  }
  // DIFF 3: satellite dish on the middle house roof (now) vs clay pots (then).
  if (!now) {
    for (const [px, s] of [[292, 1], [314, 0.8], [332, 0.65]]) {
      ctx.fillStyle = '#b5523c';
      ctx.beginPath();
      ctx.moveTo(px - 9 * s, 330);
      ctx.quadraticCurveTo(px - 12 * s, 312, px - 5 * s, 306);
      ctx.lineTo(px + 5 * s, 306);
      ctx.quadraticCurveTo(px + 12 * s, 312, px + 9 * s, 330);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8a3e2c';
      ctx.fillRect(px - 6 * s, 302, 12 * s, 5);
    }
  } else {
    ctx.strokeStyle = '#5a6a78'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(312, 332); ctx.lineTo(312, 306); ctx.stroke();
    ctx.fillStyle = '#e8eef2';
    ctx.beginPath();
    ctx.ellipse(312, 296, 30, 13, -0.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c4d2da';
    ctx.beginPath();
    ctx.ellipse(312, 296, 30, 13, -0.5, Math.PI * 0.1, Math.PI * 0.9);
    ctx.fill();
    ctx.strokeStyle = '#5a6a78'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(312, 296); ctx.lineTo(330, 282); ctx.stroke();
    ellipse(ctx, 332, 281, 3.4, 3.4, '#33404e');
  }
  // DIFF 4: solar panels on the right house (now) vs drying rugs (then).
  if (!now) {
    const rugCols = ['#c9403d', '#2e6b9e', '#e8b13c'];
    rugCols.forEach((c, i) => {
      const rx = 458 + i * 24;
      ctx.fillStyle = c;
      ctx.fillRect(rx, 336, 20, 30);
      ctx.strokeStyle = 'rgba(253,246,224,0.8)'; ctx.lineWidth = 1.6;
      ctx.strokeRect(rx + 3, 339, 14, 24);
      ellipse(ctx, rx + 10, 351, 4.4, 6, 'rgba(253,246,224,0.85)');
    });
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(454, 336); ctx.lineTo(532, 336); ctx.stroke();
  } else {
    ctx.save();
    ctx.translate(488, 352);
    ctx.rotate(-0.28);
    ctx.fillStyle = '#24425e';
    roundRect(ctx, -40, -17, 80, 34, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(150,200,240,0.85)'; ctx.lineWidth = 1.5;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-40 + i * 20, -17); ctx.lineTo(-40 + i * 20, 17); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.moveTo(-40, 17); ctx.lineTo(-8, -17); ctx.lineTo(8, -17); ctx.lineTo(-24, 17); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // market awning + crates centre
  ctx.fillStyle = '#a24a38';
  ctx.beginPath();
  ctx.moveTo(330, 440); ctx.lineTo(436, 440); ctx.lineTo(424, 414); ctx.lineTo(342, 414);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let i = 0; i < 5; i++) ctx.fillRect(344 + i * 19, 416, 8, 22);
  ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(340, 440); ctx.lineTo(340, 462);
  ctx.moveTo(426, 440); ctx.lineTo(426, 462);
  ctx.stroke();
  // DIFF 5: market goods — spice sacks then, bottled drinks in a cooler now.
  if (!now) {
    const sacks = [['#e8b13c', 352], ['#c9503f', 378], ['#e07b39', 404]];
    for (const [c, sx] of sacks) {
      ctx.fillStyle = '#c9a878';
      ctx.beginPath();
      ctx.moveTo(sx - 13, 464);
      ctx.quadraticCurveTo(sx - 15, 442, sx - 8, 440);
      ctx.lineTo(sx + 8, 440);
      ctx.quadraticCurveTo(sx + 15, 442, sx + 13, 464);
      ctx.closePath(); ctx.fill();
      ellipse(ctx, sx, 441, 10, 4.6, c);
    }
  } else {
    ctx.fillStyle = '#e8eef2';
    roundRect(ctx, 344, 438, 80, 26, 4); ctx.fill();
    ctx.fillStyle = '#1f7d84';
    ctx.fillRect(344, 438, 80, 7);
    const bottleCols = ['#c9403d', '#3f9e57', '#e8b13c', '#2e6b9e', '#e56a9a', '#e07b39'];
    bottleCols.forEach((c, i) => {
      ctx.fillStyle = c;
      roundRect(ctx, 352 + i * 12, 420, 7, 19, 3); ctx.fill();
      ctx.fillRect(354 + i * 12, 416, 3.4, 5);
    });
  }
  // DIFF 6: camels resting then, a 4x4 now.
  if (!now) {
    const camel = (x, y, s, colour) => {
      softShadow(ctx, x, y, 44 * s, 8 * s, 0.2);
      ctx.fillStyle = colour;
      ellipse(ctx, x, y - 34 * s, 34 * s, 17 * s, colour);
      ellipse(ctx, x - 12 * s, y - 52 * s, 13 * s, 12 * s, colour);
      ellipse(ctx, x + 12 * s, y - 52 * s, 13 * s, 12 * s, colour);
      ctx.strokeStyle = colour; ctx.lineWidth = 11 * s; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 28 * s, y - 42 * s);
      ctx.quadraticCurveTo(x + 44 * s, y - 66 * s, x + 52 * s, y - 72 * s);
      ctx.stroke();
      ellipse(ctx, x + 58 * s, y - 74 * s, 11 * s, 7 * s, colour);
      ellipse(ctx, x + 60 * s, y - 77 * s, 2 * s, 2 * s, '#2c2c34');
      ctx.lineWidth = 7 * s;
      for (const dx of [-22, -12, 16, 26]) {
        ctx.beginPath(); ctx.moveTo(x + dx * s, y - 22 * s); ctx.lineTo(x + dx * s, y - 2 * s); ctx.stroke();
      }
      ctx.fillStyle = '#c9403d';
      roundRect(ctx, x - 16 * s, y - 66 * s, 32 * s, 12 * s, 3); ctx.fill();
      ctx.fillStyle = '#e8b13c';
      ctx.fillRect(x - 16 * s, y - 58 * s, 32 * s, 3.4 * s);
    };
    camel(300, 468, 0.92, '#c98e5a');
    camel(168, 470, 0.7, '#b87f4e');
  } else {
    softShadow(ctx, 268, 468, 84, 10, 0.22);
    ctx.fillStyle = '#e8e2d4';
    roundRect(ctx, 196, 420, 148, 34, 9); ctx.fill();
    ctx.fillStyle = '#d9d0bc';
    roundRect(ctx, 224, 396, 88, 30, 8); ctx.fill();
    ctx.fillStyle = '#24425e';
    roundRect(ctx, 232, 401, 34, 20, 4); ctx.fill();
    roundRect(ctx, 272, 401, 32, 20, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(236, 404, 14, 5); ctx.fillRect(276, 404, 14, 5);
    ctx.fillStyle = '#33404e';
    ctx.fillRect(196, 444, 148, 8);
    for (const wx of [228, 314]) {
      ellipse(ctx, wx, 456, 16, 16, '#232a32');
      ellipse(ctx, wx, 456, 7.5, 7.5, '#c8ccd2');
      ellipse(ctx, wx, 456, 3, 3, '#5a6a78');
    }
    ellipse(ctx, 340, 434, 6, 7, '#fff2c0');
    ctx.fillStyle = '#c9503f';
    ctx.fillRect(196, 430, 8, 10);
    // roof rack with jerry cans
    ctx.strokeStyle = '#5a6a78'; ctx.lineWidth = 3;
    ctx.strokeRect(236, 386, 68, 10);
    ctx.fillStyle = '#e07b39';
    ctx.fillRect(244, 374, 14, 13);
    ctx.fillStyle = '#3f9e57';
    ctx.fillRect(264, 374, 14, 13);
  }
  // DIFF 7: well with rope bucket then, tap stand with blue jerrycans now.
  if (!now) {
    softShadow(ctx, 500, 462, 32, 8, 0.2);
    ctx.fillStyle = '#c9a878';
    ctx.beginPath(); ctx.ellipse(500, 452, 27, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#a8845c';
    ctx.fillRect(473, 452, 54, 12);
    ctx.fillStyle = '#2e7d9e';
    ctx.beginPath(); ctx.ellipse(500, 451, 20, 7, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(480, 452); ctx.lineTo(480, 414); ctx.moveTo(520, 452); ctx.lineTo(520, 414); ctx.stroke();
    ctx.fillStyle = '#8a5a44';
    ctx.beginPath(); ctx.moveTo(470, 416); ctx.lineTo(500, 398); ctx.lineTo(530, 416); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(500, 414); ctx.lineTo(500, 436); ctx.stroke();
    ctx.fillStyle = '#7a5a3c';
    ctx.fillRect(492, 436, 16, 12);
  } else {
    softShadow(ctx, 500, 464, 36, 8, 0.2);
    ctx.fillStyle = '#b8c4cc';
    roundRect(ctx, 488, 410, 24, 52, 4); ctx.fill();
    ctx.strokeStyle = '#5a6a78'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(500, 418); ctx.lineTo(500, 406); ctx.lineTo(522, 406);
    ctx.stroke();
    ellipse(ctx, 524, 410, 4, 5, '#5a6a78');
    ctx.strokeStyle = 'rgba(150,220,245,0.9)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(524, 416); ctx.lineTo(524, 440); ctx.stroke();
    for (const jx of [528, 552]) {
      ctx.fillStyle = '#2e6b9e';
      roundRect(ctx, jx, 436, 20, 27, 4); ctx.fill();
      ctx.fillStyle = '#1f4a6e';
      ctx.fillRect(jx + 4, 430, 12, 7);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(jx + 4, 444); ctx.lineTo(jx + 16, 456); ctx.moveTo(jx + 16, 444); ctx.lineTo(jx + 4, 456); ctx.stroke();
    }
    ellipse(ctx, 524, 446, 12, 4, 'rgba(120,200,230,0.7)');
  }
  // DIFF 8: string of oil lanterns then, solar fairy lights now.
  const lanternCols = now ? ['#ffd76e', '#7fc4d8', '#f28bb4', '#a8e07a'] : ['#ffb84d', '#ff9e57', '#ffc478', '#ffab5e'];
  ctx.strokeStyle = 'rgba(70,50,40,0.7)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(262, 330);
  ctx.quadraticCurveTo(383, 372, 504, 332);
  ctx.stroke();
  for (let i = 1; i < 10; i++) {
    const f = i / 10;
    const lx2 = lerp(lerp(262, 383, f), lerp(383, 504, f), f);
    const ly2 = lerp(lerp(330, 372, f), lerp(372, 332, f), f);
    const sway = Math.sin(t * 1.9 + i * 1.3) * 2;
    const c = lanternCols[i % 4];
    const g = ctx.createRadialGradient(lx2 + sway, ly2 + 10, 1, lx2 + sway, ly2 + 10, 17);
    g.addColorStop(0, withAlpha('#ffd76e', 0.75));
    g.addColorStop(1, 'rgba(255,215,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(lx2 + sway, ly2 + 10, 17, 0, TAU); ctx.fill();
    if (now) ellipse(ctx, lx2 + sway, ly2 + 10, 4.4, 5.4, c);
    else {
      ctx.fillStyle = c;
      roundRect(ctx, lx2 + sway - 4.6, ly2 + 4, 9.2, 13, 3); ctx.fill();
      ctx.fillStyle = '#5d4630';
      ctx.fillRect(lx2 + sway - 3, ly2 + 1, 6, 4);
    }
  }
  // DIFF 9: sign — "WATER 2km" then, "AMBER OASIS · WIFI" now.
  signBoard(ctx, 238, 392, 118, now ? 'AMBER OASIS · WIFI' : 'WATER · 2 KM', now ? '#1f4a5e' : '#7a5a38', '#fdf6e0', now ? 11.5 : 13);
  // DIFF 10: goat then, robot vacuum?? no — a dog with a bandana now.
  if (!now) {
    const gx = 92, gy = 410;
    softShadow(ctx, gx, gy, 30, 6, 0.2);
    ellipse(ctx, gx, gy - 22, 26, 14, '#e8e2d4');
    ellipse(ctx, gx + 28, gy - 34, 10, 8, '#e8e2d4');
    ctx.strokeStyle = '#c9bfa8'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx + 24, gy - 40); ctx.quadraticCurveTo(gx + 16, gy - 52, gx + 8, gy - 50);
    ctx.moveTo(gx + 30, gy - 41); ctx.quadraticCurveTo(gx + 24, gy - 54, gx + 16, gy - 53);
    ctx.stroke();
    ctx.strokeStyle = '#e8e2d4'; ctx.lineWidth = 5;
    for (const dx of [-16, -6, 12, 20]) { ctx.beginPath(); ctx.moveTo(gx + dx, gy - 12); ctx.lineTo(gx + dx, gy - 1); ctx.stroke(); }
    ellipse(ctx, gx + 31, gy - 36, 2, 2, '#2c2c34');
    ctx.fillStyle = '#c9bfa8';
    ctx.beginPath(); ctx.moveTo(gx + 34, gy - 28); ctx.lineTo(gx + 38, gy - 18); ctx.lineTo(gx + 30, gy - 24); ctx.closePath(); ctx.fill();
    ellipse(ctx, gx - 4, gy - 24, 9, 7, '#c9bfa8');
  } else {
    dog(ctx, 92, 412, 15, '#c98e5a');
    ctx.fillStyle = '#c9403d';
    ctx.beginPath();
    ctx.moveTo(100, 392); ctx.lineTo(116, 394); ctx.lineTo(107, 406);
    ctx.closePath(); ctx.fill();
  }
  // DIFF 11: kite then, camera drone now.
  if (!now) {
    const kx = 168 + Math.sin(t * 0.8) * 10, ky = 128 + Math.cos(t * 1.1) * 8;
    ctx.strokeStyle = 'rgba(90,70,50,0.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(238, 420);
    ctx.quadraticCurveTo(200, 280, kx, ky + 22);
    ctx.stroke();
    ctx.fillStyle = '#c9403d';
    ctx.beginPath();
    ctx.moveTo(kx, ky - 26); ctx.lineTo(kx + 20, ky); ctx.lineTo(kx, ky + 30); ctx.lineTo(kx - 20, ky);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath();
    ctx.moveTo(kx, ky - 26); ctx.lineTo(kx + 20, ky); ctx.lineTo(kx, ky);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c9403d'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(kx, ky + 30);
    ctx.quadraticCurveTo(kx - 8, ky + 52, kx + 4, ky + 72);
    ctx.stroke();
    for (let i = 0; i < 3; i++) ellipse(ctx, kx - 4 + i * 4, ky + 44 + i * 12, 4, 2.6, i % 2 ? '#2e6b9e' : '#e8b13c');
  } else {
    const dx2 = 168 + Math.sin(t * 0.9) * 12, dy2 = 128 + Math.sin(t * 2.2) * 4;
    ctx.fillStyle = '#33404e';
    roundRect(ctx, dx2 - 17, dy2 - 7, 34, 14, 6); ctx.fill();
    ellipse(ctx, dx2, dy2 + 9, 6, 6, '#16283c');
    ellipse(ctx, dx2, dy2 + 9, 2.8, 2.8, '#7fc4d8');
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dx2 + sx * 12, dy2 - 4); ctx.lineTo(dx2 + sx * 30, dy2 - 12); ctx.stroke();
      const blur = 0.35 + 0.3 * Math.abs(Math.sin(t * 40));
      ctx.strokeStyle = `rgba(60,70,84,${blur})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(dx2 + sx * 30 - 17, dy2 - 13); ctx.lineTo(dx2 + sx * 30 + 17, dy2 - 13); ctx.stroke();
      ctx.strokeStyle = '#33404e';
    }
    ellipse(ctx, dx2 - 13, dy2 + 2, 2.6, 2.6, '#ff6a5e');
    ellipse(ctx, dx2 + 13, dy2 + 2, 2.6, 2.6, '#3fe07a');
  }
  // DIFF 12: door of the left house repainted turquoise -> coral.
  ctx.fillStyle = now ? '#e56a5e' : '#2e6b6b';
  ctx.beginPath();
  ctx.moveTo(298, 404);
  ctx.lineTo(298, 371);
  ctx.arc(308, 371, 10, Math.PI, 0);
  ctx.lineTo(318, 404);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, 314, 390, 2.2, 2.2, '#ffd76e');
  person(ctx, 448, 466, 50, { coat: now ? '#e07b39' : '#7a4a6e', hat: '#e8dcc2', pose: 'walk', t });
  person(ctx, 262, 462, 46, { coat: '#2e6b9e', skirt: '#a24a38', hair: '#2c2c34', pose: 'stand', t });
  bush(ctx, 580, 452, 18, '#5d8a4a', null, 139);
  rock(ctx, 24, 462, 16, '#b87a44');
  postcardFinish(ctx, 'rgba(255,170,100,0.10)');
}

const oasis = {
  id: 'oasis', name: 'Amber Oasis', place: 'a desert town at sunset',
  pastYear: 1935, presentYear: 2035, paint: paintOasis,
  diffs: [
    D(168, 352, 52, 'The great palm fell in the storm of 2019. Its daughter grows in the same spot.'),
    D(577, 316, 44, 'The watchtower was whitewashed in 2008 and got a beacon for night drivers.'),
    D(312, 312, 38, 'Clay pots on the roof became a satellite dish — the whole town watches the match.'),
    D(488, 352, 44, 'Rugs drying on the line gave way to solar panels in 2026.'),
    D(384, 442, 46, 'Spice sacks became a cooler of bottled drinks for the tour buses.'),
    D(272, 428, 66, 'Camels rested here for centuries. A 4×4 does the desert run now.'),
    D(512, 430, 46, 'The rope-and-bucket well became a tap stand in 2018. Blue jerrycans queue at dawn.'),
    D(383, 356, 52, 'Oil lanterns became solar fairy lights — same glow, no kerosene.'),
    D(266, 376, 36, '“Water · 2 km” became “Amber Oasis · WiFi”. Travellers still stop.'),
    D(96, 388, 38, 'The pool goat’s job is done by a dog in a bandana. He takes it seriously.'),
    D(168, 128, 44, 'Children flew a kite here; now a camera drone films the sunset for visitors.'),
    D(308, 390, 25, 'The turquoise door was repainted coral in 2022, to match the bougainvillea.'),
  ],
};

// ------------------------------------------------------------------ Aurora
const auroraStars = scatter(141, 190, 0, 0, PW, 300);
const auroraSpeck = scatter(142, 200, 0, 350, PW, PH);

function auroraRibbons(ctx, t) {
  const bands = [
    ['rgba(90,255,170,', 66, 34, 0],
    ['rgba(90,220,255,', 104, 26, 1.7],
    ['rgba(190,120,255,', 44, 20, 3.4],
  ];
  for (const [colour, yBase, amp, phase] of bands) {
    ctx.beginPath();
    for (let x = -10; x <= PW + 10; x += 14) {
      const y = yBase + Math.sin(x * 0.011 + t * 0.35 + phase) * amp + Math.sin(x * 0.03 - t * 0.5) * 7;
      if (x === -10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let x = PW + 10; x >= -10; x -= 14) {
      const y = yBase + 58 + Math.sin(x * 0.011 + t * 0.35 + phase) * amp;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(0, yBase - amp, 0, yBase + 90);
    g.addColorStop(0, `${colour}0)`);
    g.addColorStop(0.45, `${colour}0.34)`);
    g.addColorStop(1, `${colour}0)`);
    ctx.fillStyle = g;
    ctx.fill();
  }
}

function paintAurora(ctx, era, t) {
  const now = era === 1;
  verticalGradient(ctx, 0, 0, PW, 360, [[0, '#0d1440'], [0.5, '#1d2a5e'], [0.85, '#35507e'], [1, '#5e7ea6']]);
  starField(ctx, auroraStars, t);
  auroraRibbons(ctx, t);
  moonDisc(ctx, 540, 64, 24);
  ridge(ctx, 149, 352, 96, '#a8c0dc', '#ffffff');
  ridge(ctx, 151, 368, 62, '#c8daf0', '#ffffff');
  const forest = mulberry32(157);
  for (let i = 0; i < 22; i++) {
    const x = forest() * PW, y = 344 + forest() * 30, h = 40 + forest() * 44;
    if (x > 120 && x < 500 && y > 352) continue;
    pineTree(ctx, x, y, h, '#1e4a3e', true);
  }
  verticalGradient(ctx, 0, 356, PW, PH - 356, [[0, '#e8f0fa'], [1, '#bcd2ea']]);
  groundTexture(ctx, auroraSpeck, ['#ffffff', '#a8c4e2', '#d6e6f6'], 3.6);
  // frozen lake sheen
  ellipse(ctx, 120, 448, 110, 20, 'rgba(170,210,245,0.55)');
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  const cracks = mulberry32(163);
  for (let i = 0; i < 10; i++) {
    const x = 40 + cracks() * 170, y = 436 + cracks() * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 14 + cracks() * 22, y + (cracks() - 0.5) * 7);
    ctx.stroke();
  }
  // research cabins on stilts
  const cabin = (x, y, w, h, wall, roof) => {
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const dx of [8, w - 8]) { ctx.beginPath(); ctx.moveTo(x + dx, y); ctx.lineTo(x + dx, y - 14); ctx.stroke(); }
    house(ctx, x, y - 12, w, h, { wall, roof, smoke: !now, t, doorAt: 0.42, windows: [[0.1, 0.62], [0.7, 0.62]] });
    // snow cap on roof
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.09, y - 12 - h);
    ctx.lineTo(x + w * 0.5, y - 12 - h - h * 0.52);
    ctx.lineTo(x + w * 1.09, y - 12 - h);
    ctx.quadraticCurveTo(x + w * 0.5, y - 20 - h, x - w * 0.09, y - 12 - h);
    ctx.closePath(); ctx.fill();
  };
  cabin(196, 412, 118, 72, '#b5523c', '#5d4630');
  cabin(356, 420, 104, 64, '#2e6b7a', '#3c4a54');
  // DIFF 1: igloo then, glass aurora dome now.
  if (!now) {
    softShadow(ctx, 96, 420, 58, 11, 0.2);
    const g = ctx.createRadialGradient(74, 372, 8, 96, 420, 62);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#bcd2ea');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(96, 420, 56, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(140,170,205,0.65)';
    ctx.lineWidth = 2;
    for (const r of [42, 28, 15]) { ctx.beginPath(); ctx.arc(96, 420, r, Math.PI, 0); ctx.stroke(); }
    for (let i = 1; i < 6; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(96 + Math.cos(a) * 15, 420 + Math.sin(a) * 15);
      ctx.lineTo(96 + Math.cos(a) * 56, 420 + Math.sin(a) * 56);
      ctx.stroke();
    }
    ctx.fillStyle = '#8fb0d4';
    ctx.beginPath();
    ctx.moveTo(84, 420); ctx.lineTo(84, 398); ctx.arc(96, 398, 12, Math.PI, 0); ctx.lineTo(108, 420);
    ctx.closePath(); ctx.fill();
    const glow = ctx.createRadialGradient(96, 408, 1, 96, 408, 26);
    glow.addColorStop(0, 'rgba(255,205,120,0.85)'); glow.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(96, 408, 26, 0, TAU); ctx.fill();
  } else {
    softShadow(ctx, 96, 422, 60, 11, 0.2);
    const g = ctx.createRadialGradient(74, 370, 8, 96, 420, 62);
    g.addColorStop(0, 'rgba(190,235,250,0.9)');
    g.addColorStop(0.7, 'rgba(110,180,220,0.75)');
    g.addColorStop(1, 'rgba(70,130,180,0.85)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(96, 420, 56, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    // warm interior: bed, lamp, plant
    ctx.save();
    ctx.beginPath(); ctx.arc(96, 420, 54, Math.PI, 0); ctx.closePath(); ctx.clip();
    ctx.fillStyle = 'rgba(255,205,120,0.5)';
    ctx.beginPath(); ctx.arc(96, 420, 50, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a6e';
    roundRect(ctx, 58, 404, 52, 14, 4); ctx.fill();
    ctx.fillStyle = '#fdf6e0';
    roundRect(ctx, 60, 398, 18, 10, 4); ctx.fill();
    ellipse(ctx, 128, 396, 7, 9, '#ffd76e');
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(128, 404); ctx.lineTo(128, 420); ctx.stroke();
    leafTree(ctx, 140, 420, 34, '#3f9e57', null, 167);
    ctx.restore();
    ctx.strokeStyle = 'rgba(240,250,255,0.85)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(96, 420);
      ctx.lineTo(96 + Math.cos(a) * 56, 420 + Math.sin(a) * 56);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(96, 420, 38, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.moveTo(56, 392);
    ctx.quadraticCurveTo(66, 366, 92, 364);
    ctx.quadraticCurveTo(72, 378, 64, 398);
    ctx.closePath(); ctx.fill();
  }
  // DIFF 2: dog sled team then, snowmobile now.
  if (!now) {
    ctx.strokeStyle = '#7a5a3c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(420, 456); ctx.lineTo(506, 456); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(506, 456); ctx.quadraticCurveTo(518, 456, 516, 446); ctx.stroke();
    ctx.fillStyle = '#a24a38';
    roundRect(ctx, 434, 434, 58, 20, 4); ctx.fill();
    ctx.fillStyle = '#7a4a2e';
    roundRect(ctx, 442, 420, 42, 16, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,50,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(434, 444); ctx.lineTo(420, 448); ctx.stroke();
    dog(ctx, 398, 458, 13, '#5a5a66');
    dog(ctx, 362, 460, 13, '#8a7a6a');
    dog(ctx, 326, 458, 13, '#3c3c46');
    ctx.strokeStyle = 'rgba(90,70,50,0.6)';
    ctx.beginPath(); ctx.moveTo(420, 448); ctx.lineTo(340, 450); ctx.stroke();
  } else {
    softShadow(ctx, 430, 462, 76, 9, 0.22);
    ctx.fillStyle = '#c9403d';
    ctx.beginPath();
    ctx.moveTo(368, 452);
    ctx.quadraticCurveTo(380, 424, 424, 420);
    ctx.lineTo(478, 424);
    ctx.quadraticCurveTo(500, 428, 502, 444);
    ctx.lineTo(496, 454);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#232a32';
    roundRect(ctx, 428, 410, 56, 15, 6); ctx.fill();
    ctx.fillStyle = 'rgba(190,235,250,0.85)';
    ctx.beginPath();
    ctx.moveTo(398, 424);
    ctx.quadraticCurveTo(404, 402, 428, 400);
    ctx.lineTo(434, 424);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(420, 424); ctx.lineTo(410, 408); ctx.stroke();
    ctx.fillStyle = '#33404e';
    roundRect(ctx, 376, 450, 92, 12, 6); ctx.fill();
    ctx.strokeStyle = '#5a6a78'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(462, 456); ctx.lineTo(508, 456); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(508, 456); ctx.quadraticCurveTo(520, 456, 518, 446); ctx.stroke();
    ellipse(ctx, 386, 438, 7, 6, '#fff2c0');
    const g = ctx.createRadialGradient(378, 438, 1, 340, 446, 52);
    g.addColorStop(0, 'rgba(255,240,190,0.65)'); g.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(384, 432); ctx.lineTo(316, 428); ctx.lineTo(316, 464); ctx.lineTo(384, 446);
    ctx.closePath(); ctx.fill();
  }
  // DIFF 3: antenna mast then, big satellite dish now.
  if (!now) {
    ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(540, 416); ctx.lineTo(540, 300); ctx.stroke();
    for (const [yy, ww] of [[322, 30], [348, 24], [374, 18]]) {
      ctx.beginPath(); ctx.moveTo(540 - ww, yy); ctx.lineTo(540 + ww, yy); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(200,215,235,0.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(540, 302); ctx.lineTo(508, 416); ctx.moveTo(540, 302); ctx.lineTo(574, 416); ctx.stroke();
    const blink = Math.sin(t * 2.4) > 0.4;
    ellipse(ctx, 540, 296, 4.4, 4.4, blink ? '#ff6a5e' : '#7a2e2a');
  } else {
    ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(540, 416); ctx.lineTo(540, 356); ctx.stroke();
    ctx.fillStyle = '#e8eef2';
    ctx.beginPath();
    ctx.ellipse(540, 322, 52, 24, -0.55, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c4d2da';
    ctx.beginPath();
    ctx.ellipse(540, 322, 52, 24, -0.55, Math.PI * 0.08, Math.PI * 0.92);
    ctx.fill();
    ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(540, 322); ctx.lineTo(574, 292); ctx.stroke();
    ellipse(ctx, 577, 290, 5, 5, '#33404e');
    const blink = Math.sin(t * 2.4) > 0.4;
    ellipse(ctx, 540, 352, 4, 4, blink ? '#3fe07a' : '#1e5e3a');
  }
  // DIFF 4: flag — expedition pennant then, station flag with aurora now.
  flagOnPole(ctx, 168, 428, 92, now ? '#1d2a5e' : '#c9403d', t, now ? '#5effaa' : '#fdf6e0');
  // DIFF 5: woodpile then, battery + solar array now.
  if (!now) {
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 5 - (row > 2 ? 1 : 0); i++) {
        const lx2 = 486 + i * 17 + row * 4, ly2 = 446 - row * 13;
        ellipse(ctx, lx2, ly2, 8.4, 6.4, '#8a5a3c');
        ellipse(ctx, lx2, ly2, 5.4, 4, '#c9a878');
        ellipse(ctx, lx2, ly2, 2.4, 1.8, '#a8845c');
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(518, 402, 40, 8, 0, 0, TAU); ctx.fill();
  } else {
    ctx.fillStyle = '#dfe6ea';
    roundRect(ctx, 478, 420, 46, 34, 4); ctx.fill();
    ctx.fillStyle = '#3f9e57';
    ellipse(ctx, 492, 437, 7, 7, '#3f9e57');
    ctx.fillStyle = '#5a6a78';
    ctx.font = '700 11px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('kWh', 503, 438);
    ctx.save();
    ctx.translate(552, 436);
    ctx.rotate(-0.3);
    ctx.fillStyle = '#24425e';
    roundRect(ctx, -30, -14, 60, 28, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(150,200,240,0.85)'; ctx.lineWidth = 1.4;
    for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 20, -14); ctx.lineTo(-30 + i * 20, 14); ctx.stroke(); }
    ctx.restore();
  }
  // DIFF 6: snowman — carrot nose + red scarf then, LED scarf + top hat now.
  const smx = 262, smy = 458;
  ellipse(ctx, smx, smy - 16, 21, 17, '#fdfdff');
  ellipse(ctx, smx, smy - 42, 15, 13.5, '#fdfdff');
  ellipse(ctx, smx, smy - 62, 10.5, 10, '#fdfdff');
  ellipse(ctx, smx - 3.4, smy - 64, 1.7, 1.7, '#2c2c34');
  ellipse(ctx, smx + 3.4, smy - 64, 1.7, 1.7, '#2c2c34');
  ctx.fillStyle = '#e07b39';
  ctx.beginPath();
  ctx.moveTo(smx, smy - 61); ctx.lineTo(smx + 15, smy - 58.4); ctx.lineTo(smx, smy - 56);
  ctx.closePath(); ctx.fill();
  for (const by of [-46, -38, -30]) ellipse(ctx, smx, smy + by, 2.2, 2.2, '#2c2c34');
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(smx - 13, smy - 44); ctx.lineTo(smx - 30, smy - 58);
  ctx.moveTo(smx + 13, smy - 44); ctx.lineTo(smx + 29, smy - 54);
  ctx.stroke();
  if (!now) {
    ctx.fillStyle = '#c9403d';
    roundRect(ctx, smx - 11, smy - 55, 22, 7, 3); ctx.fill();
    ctx.fillRect(smx + 5, smy - 50, 7, 18);
  } else {
    ctx.fillStyle = '#1d2a5e';
    roundRect(ctx, smx - 11, smy - 55, 22, 7, 3); ctx.fill();
    ctx.fillRect(smx + 5, smy - 50, 7, 18);
    const ledCols = ['#ff6a5e', '#ffd76e', '#3fe07a', '#7fc4d8'];
    for (let i = 0; i < 6; i++) {
      const c = ledCols[(i + Math.floor(t * 2)) % 4];
      ellipse(ctx, smx - 8 + i * 3.4, smy - 51.5, 1.7, 1.7, c);
    }
    ctx.fillStyle = '#232a32';
    ctx.fillRect(smx - 12, smy - 74, 24, 4);
    ctx.fillRect(smx - 8, smy - 88, 16, 15);
    ctx.fillStyle = '#c9403d';
    ctx.fillRect(smx - 8, smy - 77, 16, 3.4);
  }
  // DIFF 7: ice-fishing hole + bucket then, research buoy with sensor now.
  if (!now) {
    ellipse(ctx, 120, 446, 24, 8, '#2e5a86');
    ellipse(ctx, 120, 445, 19, 6, '#1d4066');
    ctx.strokeStyle = '#7a5a3c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(142, 428); ctx.lineTo(122, 442); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(122, 442); ctx.lineTo(120, 448); ctx.stroke();
    ctx.fillStyle = '#8a5a3c';
    ctx.beginPath();
    ctx.moveTo(150, 448); ctx.lineTo(153, 432); ctx.lineTo(169, 432); ctx.lineTo(172, 448);
    ctx.closePath(); ctx.fill();
    ellipse(ctx, 161, 431, 8, 3, '#b8c4cc');
    ctx.fillStyle = '#c9d8e2';
    ctx.beginPath();
    ctx.moveTo(108, 440); ctx.quadraticCurveTo(120, 434, 132, 440); ctx.quadraticCurveTo(120, 443, 108, 440);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(132, 440); ctx.lineTo(140, 436); ctx.lineTo(140, 444);
    ctx.closePath(); ctx.fill();
  } else {
    ellipse(ctx, 120, 446, 24, 8, '#2e5a86');
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath();
    ctx.moveTo(104, 446); ctx.lineTo(110, 428); ctx.lineTo(130, 428); ctx.lineTo(136, 446);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9403d';
    ctx.fillRect(107, 436, 26, 5);
    ctx.strokeStyle = '#5a6a78'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(120, 428); ctx.lineTo(120, 408); ctx.stroke();
    const blink = Math.sin(t * 3) > 0.2;
    ellipse(ctx, 120, 404, 4.4, 4.4, blink ? '#3fe07a' : '#1e5e3a');
    ctx.fillStyle = '#24425e';
    roundRect(ctx, 140, 432, 30, 16, 3); ctx.fill();
    ctx.fillStyle = '#7fc4d8';
    ctx.font = '700 9px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('-31.2°', 155, 440);
  }
  // DIFF 8: ski plane then, delivery drone now (same patch of sky).
  if (!now) {
    const px = 150, py = 196;
    ctx.fillStyle = '#c9403d';
    ctx.beginPath();
    ctx.moveTo(px - 52, py);
    ctx.quadraticCurveTo(px - 20, py - 13, px + 26, py - 11);
    ctx.quadraticCurveTo(px + 54, py - 8, px + 56, py + 2);
    ctx.quadraticCurveTo(px + 30, py + 10, px - 30, py + 9);
    ctx.quadraticCurveTo(px - 50, py + 7, px - 52, py);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fdf6e0';
    ctx.fillRect(px - 52, py + 2, 104, 5);
    ctx.fillStyle = '#24425e';
    roundRect(ctx, px + 14, py - 10, 22, 11, 4); ctx.fill();
    ctx.fillStyle = '#a23230';
    ctx.beginPath();
    ctx.moveTo(px - 14, py - 9);
    ctx.lineTo(px + 6, py - 30);
    ctx.lineTo(px + 22, py - 30);
    ctx.lineTo(px + 16, py - 9);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px - 52, py - 2);
    ctx.lineTo(px - 66, py - 22);
    ctx.lineTo(px - 54, py - 24);
    ctx.lineTo(px - 42, py - 4);
    ctx.closePath(); ctx.fill();
    const spin = Math.sin(t * 46) * 0.16;
    ctx.strokeStyle = 'rgba(230,238,246,0.75)';
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px + 58, py - 22 + spin * 30);
    ctx.lineTo(px + 58, py + 24 - spin * 30);
    ctx.stroke();
    ellipse(ctx, px + 57, py + 1, 5, 6, '#33404e');
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(px - 6, py + 16); ctx.lineTo(px + 34, py + 16);
    ctx.moveTo(px + 2, py + 9); ctx.lineTo(px + 4, py + 16);
    ctx.moveTo(px + 24, py + 9); ctx.lineTo(px + 26, py + 16);
    ctx.stroke();
  } else {
    const dx2 = 150 + Math.sin(t * 0.7) * 14, dy2 = 196 + Math.sin(t * 2) * 4;
    ctx.fillStyle = '#e8eef2';
    roundRect(ctx, dx2 - 26, dy2 - 10, 52, 20, 9); ctx.fill();
    ctx.fillStyle = '#1f7d84';
    ctx.fillRect(dx2 - 26, dy2 + 2, 52, 6);
    ellipse(ctx, dx2 + 14, dy2 - 2, 7, 6, '#16283c');
    ellipse(ctx, dx2 + 16, dy2 - 4, 2.6, 2.6, '#7fc4d8');
    ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dx2 + sx * 18, dy2 - 6); ctx.lineTo(dx2 + sx * 44, dy2 - 16); ctx.stroke();
      const blur = 0.3 + 0.35 * Math.abs(Math.sin(t * 42));
      ctx.strokeStyle = `rgba(220,232,245,${blur})`;
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(dx2 + sx * 44 - 20, dy2 - 17); ctx.lineTo(dx2 + sx * 44 + 20, dy2 - 17); ctx.stroke();
      ctx.strokeStyle = '#8d94a0';
    }
    ctx.fillStyle = '#e07b39';
    roundRect(ctx, dx2 - 13, dy2 + 12, 26, 18, 3); ctx.fill();
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(dx2, dy2 + 12); ctx.lineTo(dx2, dy2 + 30); ctx.stroke();
    ellipse(ctx, dx2 - 20, dy2 + 4, 3, 3, '#ff6a5e');
    ellipse(ctx, dx2 + 20, dy2 + 4, 3, 3, '#3fe07a');
  }
  // DIFF 9: sign — "AURORA STN 1956" then, "AURORA STATION · LIVE CAM" now.
  signBoard(ctx, 316, 356, 132, now ? 'AURORA STN · LIVE CAM' : 'AURORA STN · 1956', now ? '#1d2a5e' : '#5d4630', '#fdf6e0', now ? 11 : 12.5);
  // DIFF 10: string lights between cabins — none then (oil lamps), festoon now.
  if (now) {
    const cols = ['#ff6a5e', '#ffd76e', '#3fe07a', '#7fc4d8', '#f28bb4'];
    ctx.strokeStyle = 'rgba(220,232,245,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(252, 322);
    ctx.quadraticCurveTo(330, 352, 404, 330);
    ctx.stroke();
    for (let i = 1; i < 11; i++) {
      const f = i / 11;
      const lx2 = lerp(lerp(252, 330, f), lerp(330, 404, f), f);
      const ly2 = lerp(lerp(322, 352, f), lerp(352, 330, f), f);
      const c = cols[i % 5];
      const g = ctx.createRadialGradient(lx2, ly2 + 6, 1, lx2, ly2 + 6, 14);
      g.addColorStop(0, withAlpha('#ffd76e', 0.7));
      g.addColorStop(1, 'rgba(255,215,110,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(lx2, ly2 + 6, 14, 0, TAU); ctx.fill();
      ellipse(ctx, lx2, ly2 + 6, 3.6, 4.6, c);
    }
  } else {
    lampPost(ctx, 328, 392, 52, true, 'old');
  }
  // DIFF 11: arctic fox then, polar bear cub now (both visit for scraps).
  if (!now) {
    const fx = 560, fy = 456;
    softShadow(ctx, fx, fy, 34, 7, 0.2);
    ellipse(ctx, fx, fy - 16, 27, 13, '#f4f6fa');
    ellipse(ctx, fx + 28, fy - 26, 10.5, 9, '#f4f6fa');
    ctx.fillStyle = '#f4f6fa';
    ctx.beginPath();
    ctx.moveTo(fx + 21, fy - 33); ctx.lineTo(fx + 23, fy - 44); ctx.lineTo(fx + 29, fy - 35);
    ctx.moveTo(fx + 31, fy - 35); ctx.lineTo(fx + 36, fy - 44); ctx.lineTo(fx + 38, fy - 32);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#eef2f8'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    const wag = Math.sin(t * 1.8) * 4;
    ctx.beginPath();
    ctx.moveTo(fx - 24, fy - 18);
    ctx.quadraticCurveTo(fx - 44, fy - 26, fx - 46 + wag, fy - 8);
    ctx.stroke();
    ctx.strokeStyle = '#dfe8f2'; ctx.lineWidth = 5.4;
    for (const dx of [-16, -6, 12, 20]) { ctx.beginPath(); ctx.moveTo(fx + dx, fy - 8); ctx.lineTo(fx + dx, fy - 1); ctx.stroke(); }
    ellipse(ctx, fx + 32, fy - 28, 2, 2, '#2c2c34');
    ellipse(ctx, fx + 38, fy - 23, 2.6, 2.2, '#2c2c34');
  } else {
    const bx = 556, by = 458;
    softShadow(ctx, bx, by, 40, 8, 0.2);
    ellipse(ctx, bx, by - 24, 36, 21, '#fdfbf2');
    ellipse(ctx, bx + 36, by - 40, 15, 13, '#fdfbf2');
    ellipse(ctx, bx + 28, by - 52, 6, 6, '#fdfbf2');
    ellipse(ctx, bx + 44, by - 52, 6, 6, '#fdfbf2');
    ellipse(ctx, bx + 28, by - 52, 3, 3, '#e8dcc8');
    ellipse(ctx, bx + 44, by - 52, 3, 3, '#e8dcc8');
    ellipse(ctx, bx + 48, by - 34, 8, 6.4, '#f2ead8');
    ellipse(ctx, bx + 55, by - 37, 3.4, 2.8, '#2c2c34');
    ellipse(ctx, bx + 40, by - 43, 2.4, 2.4, '#2c2c34');
    ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    for (const dx of [-24, -10, 16, 28]) { ctx.beginPath(); ctx.moveTo(bx + dx, by - 12); ctx.lineTo(bx + dx, by - 1); ctx.stroke(); }
    ellipse(ctx, bx - 38, by - 34, 7, 7, '#fdfbf2');
  }
  // DIFF 12: researcher — fur parka + lantern then, hi-vis suit + headlamp now.
  person(ctx, 196, 458, 54, {
    coat: now ? '#e07b39' : '#7a4a34', hat: now ? '#f2b63c' : '#5d4630',
    trousers: now ? '#33404e' : '#4a3a2e', pose: 'walk', t,
  });
  if (!now) {
    const g = ctx.createRadialGradient(222, 430, 1, 222, 430, 30);
    g.addColorStop(0, 'rgba(255,205,120,0.8)'); g.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(222, 430, 30, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd76e';
    roundRect(ctx, 216, 422, 12, 16, 3); ctx.fill();
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 2;
    ctx.strokeRect(216, 422, 12, 16);
  } else {
    const g = ctx.createLinearGradient(204, 412, 268, 440);
    g.addColorStop(0, 'rgba(255,244,200,0.75)');
    g.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(204, 410); ctx.lineTo(272, 424); ctx.lineTo(272, 452); ctx.lineTo(204, 418);
    ctx.closePath(); ctx.fill();
    ellipse(ctx, 203, 413, 4, 4, '#fff2c0');
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(188, 428, 16, 4);
    ctx.fillRect(188, 440, 16, 4);
  }
  pineTree(ctx, 34, 462, 92, '#1e4a3e', true);
  pineTree(ctx, 600, 466, 76, '#1e4a3e', true);
  rock(ctx, 306, 464, 15, '#a8c0dc');
  postcardFinish(ctx, 'rgba(120,180,255,0.06)');
}

const aurora = {
  id: 'aurora', name: 'Aurora Station', place: 'an arctic research camp',
  pastYear: 1956, presentYear: 2056, paint: paintAurora,
  diffs: [
    D(96, 388, 52, 'The igloo became a glass dome in 2041 — guests fall asleep under the aurora.'),
    D(420, 438, 66, 'The dog team retired in 1998. A snowmobile does the supply run now.'),
    D(540, 330, 52, 'The wire antenna became a satellite dish; the station streams live aurora cams.'),
    D(192, 352, 38, 'The expedition pennant became the station flag, aurora and all, in 2010.'),
    D(508, 432, 36, 'The woodpile became a battery bank — the cabins are warm and smokeless now.'),
    D(262, 410, 42, 'The station snowman got a top hat and LED scarf for the centenary party.'),
    D(128, 432, 42, 'Ice-fishing for supper became a sensor buoy reporting −31.2° to the world.'),
    D(150, 196, 58, 'The ski plane’s mail run is flown by a delivery drone these days.'),
    D(382, 342, 52, '“Aurora Stn · 1956” became “Aurora Stn · Live Cam”. Half a million watch nightly.'),
    D(328, 334, 42, 'Festoon lights replaced the oil lamp between the cabins in 2033.'),
    D(562, 434, 38, 'An arctic fox used to visit for scraps. Now a polar bear cub does.'),
    D(210, 428, 44, 'Fur parka and lantern became a hi-vis suit with a headlamp. Warmer, too.'),
  ],
};

// ---------------------------------------------------------------- Valdora
const valdSpeck = scatter(171, 220, 0, 330, PW, PH);
const valdGrass = scatter(172, 44, 0, 380, PW, PH);

function vineRows(ctx, x0, y0, x1, y1, rows, colour, t) {
  ctx.strokeStyle = 'rgba(90,64,40,0.8)';
  ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (let r = 0; r < rows; r++) {
    const f = r / (rows - 1);
    const ya = lerp(y0, y1, f);
    const sway = Math.sin(t * 1.2 + r) * 1.4;
    ctx.beginPath();
    ctx.moveTo(x0, ya);
    ctx.quadraticCurveTo((x0 + x1) / 2, ya - 8 - f * 6, x1, ya - f * 14);
    ctx.stroke();
    const posts = 7;
    for (let i = 0; i <= posts; i++) {
      const px = lerp(x0, x1, i / posts);
      const py = ya - Math.sin((i / posts) * Math.PI) * (5 + f * 4) - f * 14 * (i / posts);
      ctx.beginPath(); ctx.moveTo(px, py + 6); ctx.lineTo(px, py - 14); ctx.stroke();
      bush(ctx, px + sway, py - 12, 13 - f * 3, colour, '#7a4a8c', px * 2 + r * 13);
    }
  }
}

function paintValdora(ctx, era, t) {
  const now = era === 1;
  verticalGradient(ctx, 0, 0, PW, 320, [[0, '#7ab5dd'], [0.55, '#cfe4ee'], [1, '#fde3b0']]);
  sunDisc(ctx, 96, 84, 28, '#fff6d8', '#ffd76e');
  cloud(ctx, 300, 60, 1.05, '#ffffff', 0.95);
  cloud(ctx, 510, 96, 0.8, '#fdf4e4', 0.9);
  birds(ctx, t, 5, 76, 'rgba(60,80,110,0.7)');
  ridge(ctx, 179, 286, 84, '#8ab86a', 'rgba(255,255,255,0.45)');
  ridge(ctx, 181, 312, 58, '#6d9e57');
  // terraced vineyard hills
  ctx.fillStyle = '#7aa85c';
  ctx.beginPath();
  ctx.moveTo(-4, PH + 4);
  ctx.lineTo(-4, 330);
  ctx.quadraticCurveTo(200, 296, 400, 326);
  ctx.quadraticCurveTo(520, 342, PW + 4, 330);
  ctx.lineTo(PW + 4, PH + 4);
  ctx.closePath(); ctx.fill();
  vineRows(ctx, 16, 356, 250, 420, 4, '#4d8a44', t);
  vineRows(ctx, 380, 352, 600, 414, 4, '#558f49', t);
  verticalGradient(ctx, 0, 408, PW, PH - 408, [[0, '#a8c47e'], [1, '#7aa85c']]);
  groundTexture(ctx, valdSpeck, ['#5d8a4a', '#c4dc9a', '#e8d9a8']);
  grassTufts(ctx, valdGrass, '#5d8a4a', t);
  flowerPatch(ctx, scatter(183, 26, 10, 428, 600, 466), ['#f28bb4', '#ffd76e', '#ffffff', '#e05252']);
  // dirt road winding to the farmhouse
  ctx.fillStyle = '#d9bd8e';
  ctx.beginPath();
  ctx.moveTo(272, PH);
  ctx.quadraticCurveTo(292, 420, 306, 392);
  ctx.lineTo(340, 392);
  ctx.quadraticCurveTo(336, 428, 352, PH);
  ctx.closePath(); ctx.fill();
  // farmhouse
  house(ctx, 246, 392, 128, 82, {
    wall: '#f6e3c0', roof: '#a24a38', smoke: !now, t, roofH: 42,
    doorAt: 0.42, windows: [[0.1, 0.64], [0.74, 0.64], [0.42, 0.3]],
    curtain: now ? '#7fc4d8' : '#c9503f',
  });
  // DIFF 1: windmill on the hill then, wind turbine now.
  if (!now) {
    ctx.fillStyle = '#e8dcc2';
    ctx.beginPath();
    ctx.moveTo(486, 330); ctx.lineTo(496, 238); ctx.lineTo(524, 238); ctx.lineTo(534, 330);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.moveTo(516, 330); ctx.lineTo(518, 238); ctx.lineTo(524, 238); ctx.lineTo(534, 330);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5a44';
    ctx.beginPath();
    ctx.moveTo(490, 240); ctx.lineTo(510, 214); ctx.lineTo(530, 240);
    ctx.closePath(); ctx.fill();
    windowPane(ctx, 503, 272, 14, 18, true);
    ctx.fillStyle = '#7a4a2e';
    ctx.beginPath();
    ctx.moveTo(502, 330); ctx.lineTo(502, 306); ctx.arc(510, 306, 8, Math.PI, 0); ctx.lineTo(518, 330);
    ctx.closePath(); ctx.fill();
    const rot = t * 0.5;
    ctx.save();
    ctx.translate(510, 232);
    ctx.rotate(rot);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i / 4) * TAU);
      ctx.fillStyle = '#f2ead8';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(9, -14); ctx.lineTo(13, -62); ctx.lineTo(2, -64);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4, -64); ctx.stroke();
      for (let k = 1; k < 5; k++) {
        ctx.beginPath(); ctx.moveTo(3 + k * 1.6, -k * 13); ctx.lineTo(12, -k * 13 - 2); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    ellipse(ctx, 510, 232, 6, 6, '#5d4630');
  } else {
    ctx.strokeStyle = '#e8eef2'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(510, 330); ctx.lineTo(510, 226); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,160,180,0.6)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(514, 330); ctx.lineTo(514, 230); ctx.stroke();
    const rot = t * 0.9;
    ctx.save();
    ctx.translate(510, 220);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate(rot + (i / 3) * TAU);
      ctx.fillStyle = '#f4f8fa';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(7, -34, 3, -74);
      ctx.quadraticCurveTo(-2, -40, -4, 0);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ellipse(ctx, 510, 220, 8, 8, '#dfe6ea');
    ellipse(ctx, 510, 220, 3.4, 3.4, '#8d94a0');
    ctx.fillStyle = '#b8c4cc';
    roundRect(ctx, 492, 322, 36, 12, 3); ctx.fill();
  }
  // DIFF 2: tractor — hand-crank veteran then, GPS-guided now.
  if (!now) {
    softShadow(ctx, 120, 452, 58, 9, 0.2);
    ctx.fillStyle = '#3f7d44';
    roundRect(ctx, 78, 408, 74, 26, 5); ctx.fill();
    ctx.fillStyle = '#2e5e34';
    ctx.fillRect(78, 408, 74, 8);
    ctx.fillStyle = '#33404e';
    ctx.fillRect(96, 386, 7, 24);
    smokePuffs(ctx, 100, 384, t, 'rgba(220,220,228,');
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(140, 408); ctx.lineTo(152, 388); ctx.stroke();
    ellipse(ctx, 154, 386, 9, 9, '#33404e');
    ellipse(ctx, 154, 386, 5, 5, '#c8ccd2');
    ellipse(ctx, 102, 440, 24, 24, '#232a32');
    ellipse(ctx, 102, 440, 13, 13, '#e8b13c');
    ellipse(ctx, 102, 440, 5, 5, '#33404e');
    ellipse(ctx, 158, 448, 15, 15, '#232a32');
    ellipse(ctx, 158, 448, 8, 8, '#e8b13c');
    ctx.fillStyle = '#7a4a2e';
    roundRect(ctx, 128, 396, 24, 8, 3); ctx.fill();
  } else {
    softShadow(ctx, 122, 454, 62, 9, 0.2);
    ctx.fillStyle = '#2e8a4e';
    roundRect(ctx, 72, 404, 86, 30, 7); ctx.fill();
    ctx.fillStyle = '#24425e';
    roundRect(ctx, 112, 362, 48, 46, 7); ctx.fill();
    ctx.fillStyle = 'rgba(190,235,250,0.9)';
    roundRect(ctx, 118, 368, 36, 26, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(122, 394); ctx.lineTo(138, 368); ctx.lineTo(148, 368); ctx.lineTo(132, 394);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1e5e34';
    ctx.fillRect(108, 356, 56, 8);
    ellipse(ctx, 136, 352, 5, 5, '#fdf6e0');
    const blink = Math.sin(t * 3.4) > 0.3;
    ellipse(ctx, 156, 352, 4, 4, blink ? '#ffb84d' : '#8a5a20');
    ellipse(ctx, 100, 438, 27, 27, '#232a32');
    ellipse(ctx, 100, 438, 15, 15, '#f2b63c');
    ellipse(ctx, 100, 438, 6, 6, '#33404e');
    ellipse(ctx, 162, 448, 17, 17, '#232a32');
    ellipse(ctx, 162, 448, 9.5, 9.5, '#f2b63c');
    ctx.fillStyle = '#fdf6e0';
    ctx.font = '700 10px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('GPS', 92, 420);
  }
  // DIFF 3: grape cart with donkey then, pickup truck now.
  if (!now) {
    ctx.fillStyle = '#8a6844';
    roundRect(ctx, 428, 424, 66, 24, 3); ctx.fill();
    ctx.strokeStyle = '#6e5234'; ctx.lineWidth = 2.6;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(434 + i * 16, 424); ctx.lineTo(434 + i * 16, 448); ctx.stroke(); }
    const rand = mulberry32(191);
    for (let i = 0; i < 16; i++) {
      ellipse(ctx, 436 + rand() * 50, 418 + rand() * 8, 6, 5.4, i % 3 ? '#7a4a8c' : '#5d8a4a');
    }
    for (const wx of [444, 480]) {
      ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(wx, 456, 13, 0, TAU); ctx.stroke();
      ellipse(ctx, wx, 456, 3.4, 3.4, '#5d4630');
    }
    // donkey
    const dx2 = 532, dy2 = 452;
    softShadow(ctx, dx2, dy2 + 8, 40, 7, 0.2);
    ellipse(ctx, dx2, dy2 - 22, 32, 16, '#9a8a7a');
    ctx.save(); ctx.translate(dx2 + 34, dy2 - 40); ctx.rotate(0.5);
    ellipse(ctx, 0, 0, 16, 8, '#9a8a7a');
    ctx.restore();
    ctx.fillStyle = '#9a8a7a';
    ctx.beginPath();
    ctx.moveTo(dx2 + 22, dy2 - 44); ctx.lineTo(dx2 + 18, dy2 - 66); ctx.lineTo(dx2 + 28, dy2 - 48);
    ctx.moveTo(dx2 + 30, dy2 - 46); ctx.lineTo(dx2 + 30, dy2 - 68); ctx.lineTo(dx2 + 38, dy2 - 48);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#9a8a7a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const lx2 of [-20, -10, 14, 24]) { ctx.beginPath(); ctx.moveTo(dx2 + lx2, dy2 - 12); ctx.lineTo(dx2 + lx2, dy2 + 6); ctx.stroke(); }
    ctx.strokeStyle = '#6e5a4a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(dx2 - 30, dy2 - 28); ctx.quadraticCurveTo(dx2 - 40, dy2 - 10, dx2 - 36, dy2 + 4); ctx.stroke();
    ellipse(ctx, dx2 + 40, dy2 - 42, 2.2, 2.2, '#2c2c34');
    ctx.fillStyle = '#c9503f';
    roundRect(ctx, dx2 - 16, dy2 - 42, 30, 12, 3); ctx.fill();
  } else {
    softShadow(ctx, 498, 462, 84, 9, 0.2);
    ctx.fillStyle = '#b5523c';
    roundRect(ctx, 428, 420, 146, 32, 8); ctx.fill();
    ctx.fillStyle = '#a24a38';
    roundRect(ctx, 486, 392, 62, 34, 8); ctx.fill();
    ctx.fillStyle = '#24425e';
    roundRect(ctx, 494, 398, 26, 20, 4); ctx.fill();
    roundRect(ctx, 524, 398, 18, 20, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(498, 401, 12, 5);
    // crates of grapes in the bed
    for (const cx of [436, 462]) {
      ctx.fillStyle = '#3f9e57';
      roundRect(ctx, cx, 404, 24, 18, 3); ctx.fill();
      for (let i = 0; i < 5; i++) ellipse(ctx, cx + 5 + i * 4, 403, 3.6, 3.6, '#7a4a8c');
    }
    for (const wx of [458, 540]) {
      ellipse(ctx, wx, 452, 15, 15, '#232a32');
      ellipse(ctx, wx, 452, 7.5, 7.5, '#c8ccd2');
    }
    ellipse(ctx, 570, 434, 5.4, 6.4, '#fff2c0');
    ctx.fillStyle = '#fdf6e0';
    ctx.font = '700 10px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('VALDORA', 500, 438);
  }
  // DIFF 4: scarecrow — straw hat then, hi-vis vest + cap now.
  const scx = 196, scy = 414;
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(scx, scy); ctx.lineTo(scx, scy - 62);
  ctx.moveTo(scx - 26, scy - 48); ctx.lineTo(scx + 26, scy - 52);
  ctx.stroke();
  ctx.fillStyle = now ? '#c8e04a' : '#7a9ec4';
  ctx.beginPath();
  ctx.moveTo(scx - 13, scy - 56);
  ctx.lineTo(scx + 13, scy - 56);
  ctx.lineTo(scx + 16, scy - 18);
  ctx.lineTo(scx - 16, scy - 18);
  ctx.closePath(); ctx.fill();
  if (now) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(scx - 14, scy - 40, 28, 5);
    ctx.fillRect(scx - 15, scy - 28, 30, 5);
  }
  ctx.strokeStyle = '#e8c87a'; ctx.lineWidth = 2.4;
  for (const [hx, hy] of [[-26, -48], [26, -52], [-10, -16], [8, -16]]) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(scx + hx, scy + hy);
      ctx.lineTo(scx + hx + (i - 1.5) * 3.4, scy + hy + 10);
      ctx.stroke();
    }
  }
  ellipse(ctx, scx, scy - 66, 10, 10.5, '#e8c87a');
  ellipse(ctx, scx - 3.4, scy - 68, 1.6, 1.6, '#2c2c34');
  ellipse(ctx, scx + 3.4, scy - 68, 1.6, 1.6, '#2c2c34');
  ctx.strokeStyle = '#a87434'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(scx, scy - 63, 4.4, 0.3, Math.PI - 0.3); ctx.stroke();
  if (!now) {
    ellipse(ctx, scx, scy - 74, 19, 5, '#e8c87a');
    ctx.fillStyle = '#d9b45e';
    ctx.beginPath(); ctx.arc(scx, scy - 74, 10.5, Math.PI, 0); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#c9403d';
    ctx.beginPath(); ctx.arc(scx, scy - 71, 10.5, Math.PI, 0); ctx.closePath(); ctx.fill();
    ellipse(ctx, scx + 13, scy - 71, 9, 3.4, '#a23230');
  }
  // DIFF 5: barrels by the cellar door — oak then, steel tanks now.
  if (!now) {
    for (const [bx, by] of [[392, 404], [420, 404], [406, 378]]) {
      ctx.fillStyle = '#8a5a3c';
      ctx.beginPath();
      ctx.ellipse(bx, by, 15, 17, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#a8744c';
      ctx.beginPath(); ctx.ellipse(bx, by - 15, 11, 5, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 2.6;
      for (const fy of [-8, 4]) {
        ctx.beginPath(); ctx.ellipse(bx, by + fy, 14.6, 4.4, 0, 0, Math.PI); ctx.stroke();
      }
    }
  } else {
    for (const tx of [394, 428]) {
      const g = ctx.createLinearGradient(tx - 15, 0, tx + 15, 0);
      g.addColorStop(0, '#93a5b0'); g.addColorStop(0.4, '#e8eef2'); g.addColorStop(1, '#7d8f9c');
      ctx.fillStyle = g;
      roundRect(ctx, tx - 15, 366, 30, 56, 7); ctx.fill();
      ctx.fillStyle = '#5a6a78';
      ctx.fillRect(tx - 15, 384, 30, 3.4);
      ctx.fillRect(tx - 15, 402, 30, 3.4);
      ellipse(ctx, tx, 364, 9, 4.4, '#b8c4cc');
      ellipse(ctx, tx, 412, 3.4, 3.4, '#c9403d');
    }
  }
  // DIFF 6: clothesline — white linen then, colourful laundry now.
  ctx.strokeStyle = 'rgba(90,70,50,0.75)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(386, 322);
  ctx.quadraticCurveTo(440, 338, 494, 320);
  ctx.stroke();
  const laundry = now
    ? [['#e56a9a', 30, 24], ['#2e9ec4', 24, 30], ['#f2b63c', 28, 22], ['#3f9e57', 22, 26]]
    : [['#fdfbf4', 34, 28], ['#f6efdd', 28, 24], ['#fdfbf4', 32, 26], ['#f2ead8', 24, 22]];
  laundry.forEach(([c, w, h], i) => {
    const f = 0.14 + i * 0.24;
    const lx2 = lerp(lerp(386, 440, f), lerp(440, 494, f), f);
    const ly2 = lerp(lerp(322, 338, f), lerp(338, 320, f), f);
    const sway = Math.sin(t * 1.7 + i * 1.6) * 2.6;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(lx2 - w / 2, ly2);
    ctx.lineTo(lx2 + w / 2, ly2);
    ctx.lineTo(lx2 + w / 2 + sway, ly2 + h);
    ctx.quadraticCurveTo(lx2 + sway, ly2 + h + 4, lx2 - w / 2 + sway, ly2 + h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(lx2 - 2, ly2, 4, h);
  });
  // DIFF 7: sunflowers by the road — a row then, a whole patch now.
  const sunflower = (x, y, s) => {
    ctx.strokeStyle = '#3f7d44'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const sway = Math.sin(t * 1.4 + x * 0.2) * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway * 0.5, y - 22 * s, x + sway, y - 40 * s);
    ctx.stroke();
    ellipse(ctx, x - 7 * s, y - 18 * s, 7 * s, 3.6 * s, '#4d944f');
    ellipse(ctx, x + 7 * s, y - 26 * s, 7 * s, 3.6 * s, '#4d944f');
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      ellipse(ctx, x + sway + Math.cos(a) * 10 * s, y - 44 * s + Math.sin(a) * 10 * s, 5.4 * s, 3.4 * s, '#f2b63c');
    }
    ellipse(ctx, x + sway, y - 44 * s, 8 * s, 8 * s, '#6b4a2f');
    ellipse(ctx, x + sway, y - 44 * s, 5 * s, 5 * s, '#54382a');
  };
  sunflower(248, 452, 1);
  sunflower(278, 460, 0.85);
  if (now) {
    sunflower(222, 458, 0.92);
    sunflower(306, 454, 0.95);
    sunflower(262, 466, 0.7);
    sunflower(330, 462, 0.78);
  }
  // DIFF 8: sign — "VALDORA · WINE" then, "VALDORA · TASTINGS" now.
  signBoard(ctx, 356, 452, 118, now ? 'VALDORA · TASTINGS' : 'VALDORA · WINE', now ? '#5d3a6e' : '#7a5a38', '#fdf6e0', now ? 11.5 : 13);
  // DIFF 9: hot-air balloon — striped then, grape-purple with logo now.
  const balX = 428 + Math.sin(t * 0.4) * 12, balY = 108 + Math.cos(t * 0.55) * 7;
  if (!now) {
    const stripes = ['#c9403d', '#fdf6e0', '#2e6b9e', '#fdf6e0'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = stripes[i];
      ctx.beginPath();
      ctx.ellipse(balX, balY, 34 - Math.abs(i - 1.5) * 13, 40, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#c9403d';
    ctx.beginPath();
    ctx.moveTo(balX - 34, balY);
    ctx.quadraticCurveTo(balX, balY + 52, balX + 34, balY);
    ctx.quadraticCurveTo(balX, balY + 30, balX - 34, balY);
    ctx.closePath(); ctx.fill();
  } else {
    const g = ctx.createRadialGradient(balX - 12, balY - 14, 6, balX, balY, 46);
    g.addColorStop(0, '#a86ac4');
    g.addColorStop(1, '#5d3a8c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(balX, balY, 36, 42, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (const f of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.ellipse(balX, balY, Math.abs(f) * 52 + 4, 42, 0, 0, TAU);
      ctx.stroke();
    }
    // grape bunch logo
    for (const [gx, gy] of [[-8, -6], [0, -9], [8, -6], [-4, 3], [4, 3], [0, 12]]) {
      ellipse(ctx, balX + gx, balY + gy, 5.4, 5.4, '#e8d9f6');
    }
    ellipse(ctx, balX + 3, balY - 17, 7, 4, '#3f9e57');
  }
  ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(balX - 14, balY + 36); ctx.lineTo(balX - 9, balY + 54);
  ctx.moveTo(balX + 14, balY + 36); ctx.lineTo(balX + 9, balY + 54);
  ctx.stroke();
  ctx.fillStyle = '#8a5a3c';
  roundRect(ctx, balX - 11, balY + 54, 22, 16, 3); ctx.fill();
  // DIFF 10: church spire bell tower behind farmhouse — cross then, weathervane rooster now.
  ctx.fillStyle = '#e8dcc2';
  ctx.fillRect(150, 238, 34, 78);
  ctx.fillStyle = '#4a6a7a';
  ctx.beginPath();
  ctx.moveTo(144, 240); ctx.lineTo(167, 190); ctx.lineTo(190, 240);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#33404e';
  ctx.beginPath();
  ctx.moveTo(159, 282); ctx.lineTo(159, 258); ctx.arc(167, 258, 8, Math.PI, 0); ctx.lineTo(175, 282);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, 167, 268, 5.4, 7, '#d9a441');
  if (!now) {
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(167, 190); ctx.lineTo(167, 168);
    ctx.moveTo(158, 176); ctx.lineTo(176, 176);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(167, 190); ctx.lineTo(167, 170); ctx.stroke();
    ctx.fillStyle = '#33404e';
    ellipse(ctx, 170, 162, 10, 6.4, '#33404e');
    ellipse(ctx, 179, 156, 4.6, 4.6, '#33404e');
    ctx.beginPath();
    ctx.moveTo(160, 160);
    ctx.quadraticCurveTo(148, 148, 146, 138);
    ctx.quadraticCurveTo(156, 146, 162, 154);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9403d';
    ellipse(ctx, 179, 151, 3.4, 2.6, '#c9403d');
    ctx.beginPath();
    ctx.moveTo(183, 156); ctx.lineTo(190, 158); ctx.lineTo(183, 160);
    ctx.closePath(); ctx.fill();
  }
  // DIFF 11: farm dog then, cat on the wall now.
  ctx.fillStyle = '#b8a888';
  ctx.fillRect(36, 392, 86, 12);
  ctx.strokeStyle = 'rgba(110,95,70,0.5)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(44 + i * 18, 392); ctx.lineTo(44 + i * 18, 404); ctx.stroke(); }
  if (!now) dog(ctx, 78, 392, 13, '#8a6844');
  else cat(ctx, 78, 392, 12, '#e8913a', t);
  // DIFF 12: beehives — straw skeps then, painted box hives now.
  if (!now) {
    for (const hx of [540, 572]) {
      ctx.fillStyle = '#e8c87a';
      ctx.beginPath();
      ctx.moveTo(hx - 15, 396);
      ctx.quadraticCurveTo(hx - 16, 366, hx, 362);
      ctx.quadraticCurveTo(hx + 16, 366, hx + 15, 396);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2.2;
      for (const fy of [372, 380, 388]) {
        ctx.beginPath(); ctx.ellipse(hx, fy, 14 - (388 - fy) * 0.24, 4, 0, 0, Math.PI); ctx.stroke();
      }
      ellipse(ctx, hx, 388, 3.4, 4.4, '#6b4a2f');
    }
  } else {
    const hiveCols = [['#7fc4d8', 540], ['#f28bb4', 572]];
    for (const [c, hx] of hiveCols) {
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i % 2 ? '#fdf6e0' : c;
        roundRect(ctx, hx - 16, 396 - (i + 1) * 13, 32, 13, 2); ctx.fill();
      }
      ctx.fillStyle = '#5d4630';
      ctx.beginPath();
      ctx.moveTo(hx - 19, 357); ctx.lineTo(hx, 346); ctx.lineTo(hx + 19, 357);
      ctx.closePath(); ctx.fill();
      ellipse(ctx, hx, 392, 4.4, 2.8, '#6b4a2f');
    }
  }
  // bees
  const beeRand = mulberry32(197);
  for (let i = 0; i < 6; i++) {
    const bx = 520 + beeRand() * 76 + Math.sin(t * 2.6 + i * 2.2) * 7;
    const by = 350 + beeRand() * 34 + Math.cos(t * 3.1 + i) * 5;
    ellipse(ctx, bx, by, 3.6, 2.8, '#f2b63c');
    ctx.fillStyle = '#33302e';
    ctx.fillRect(bx - 1, by - 2.8, 2, 5.6);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ellipse(ctx, bx, by - 4, 3.4, 1.8, 'rgba(255,255,255,0.7)');
  }
  person(ctx, 384, 462, 50, { coat: now ? '#5d3a8c' : '#7a4a2e', hat: '#e8c87a', pose: 'walk', t });
  leafTree(ctx, 44, 330, 92, '#4d944f', '#e05252', 199);
  postcardFinish(ctx, 'rgba(255,215,140,0.09)');
}

const valdora = {
  id: 'valdora', name: 'Valdora Vineyards', place: 'a wine valley in harvest light',
  pastYear: 1920, presentYear: 2020, paint: paintValdora,
  diffs: [
    D(510, 262, 62, 'The flour windmill became a wind turbine in 2009 — it still turns for the valley.'),
    D(118, 410, 56, 'The hand-crank tractor’s great-grandchild steers itself by GPS.'),
    D(500, 428, 68, 'The donkey cart became a pickup. The grapes ride in crates either way.'),
    D(196, 366, 44, 'The scarecrow got a hi-vis vest and cap. The crows remain unimpressed.'),
    D(410, 392, 44, 'Oak barrels still age the reserve; steel tanks handle the rest since 1996.'),
    D(440, 340, 50, 'White linen on the line became a rainbow of laundry.'),
    D(276, 424, 56, 'Two sunflowers by the road became a whole patch, planted for the bees.'),
    D(415, 438, 46, '“Valdora · Wine” became “Valdora · Tastings” when the tours began in 2012.'),
    D(428, 118, 52, 'The striped balloon was replaced by a grape-purple one with the family crest.'),
    D(167, 176, 36, 'A weathervane rooster joined the spire in 1985. He points at weather, smugly.'),
    D(78, 378, 38, 'The farm dog’s wall belongs to a cat now. She supervises the harvest.'),
    D(556, 378, 44, 'Straw skeps became painted box hives — the bees got colour-coded homes.'),
  ],
};

// ------------------------------------------------------------------ Linden
const lindenStars = scatter(211, 60, 0, 0, PW, 170);
const lindenSpeck = scatter(212, 160, 0, 356, PW, 408);

function gabledHouse(ctx, x, y, w, h, wall, roof, litWindows, curtain) {
  softShadow(ctx, x + w / 2, y, w * 0.58, 8, 0.2);
  const g = ctx.createLinearGradient(x, y - h, x + w, y);
  g.addColorStop(0, shade(wall, 0.06));
  g.addColorStop(1, shade(wall, -0.16));
  ctx.fillStyle = g;
  ctx.fillRect(x, y - h, w, h);
  // stepped gable
  ctx.fillStyle = shade(wall, -0.05);
  const steps = 4;
  for (let i = 0; i < steps; i++) {
    const sw = w * (1 - i * 0.2);
    ctx.fillRect(x + (w - sw) / 2, y - h - (i + 1) * 11, sw, 12);
  }
  ctx.fillStyle = roof;
  ctx.fillRect(x + w * 0.38, y - h - steps * 11 - 6, w * 0.24, 8);
  // windows grid
  const cols = 2, rows = 3;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + w * (0.16 + c * 0.46);
      const wy = y - h + 14 + r * (h - 40) / rows;
      windowPane(ctx, wx, wy, w * 0.24, (h - 52) / rows, litWindows[r * cols + c], curtain);
    }
  }
  ctx.fillStyle = '#4a3428';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.4, y);
  ctx.lineTo(x + w * 0.4, y - 34);
  ctx.arc(x + w * 0.5, y - 34, w * 0.1, Math.PI, 0);
  ctx.lineTo(x + w * 0.6, y);
  ctx.closePath(); ctx.fill();
}

function paintLinden(ctx, era, t) {
  const now = era === 1;
  verticalGradient(ctx, 0, 0, PW, 300, [[0, '#2e3a6e'], [0.55, '#6e5a8c'], [0.85, '#c97a6e'], [1, '#f2b07a']]);
  starField(ctx, lindenStars, t);
  moonDisc(ctx, 84, 62, 20);
  cloud(ctx, 300, 66, 0.95, '#8a76a8', 0.7);
  cloud(ctx, 510, 44, 0.75, '#7a689e', 0.65);
  birds(ctx, t, 3, 96, 'rgba(30,30,60,0.8)');
  // canal houses row
  gabledHouse(ctx, 8, 364, 84, 196, '#a24a38', '#5d3a2e', [true, false, true, true, false, true], null);
  gabledHouse(ctx, 98, 364, 78, 168, '#c98a4a', '#6e4634', [false, true, true, false, true, true], null);
  // DIFF 1: middle house repainted from brick red to canal teal.
  gabledHouse(ctx, 182, 364, 88, 212, now ? '#1f6e7a' : '#8a4a3e', '#4a3428', [true, true, false, true, true, false], now ? '#f2b63c' : null);
  gabledHouse(ctx, 276, 364, 76, 158, '#7a5a7e', '#4a3a54', [true, false, false, true, false, true], null);
  gabledHouse(ctx, 358, 364, 86, 190, '#b56a42', '#5d3a2e', [false, true, true, true, false, false], null);
  gabledHouse(ctx, 450, 364, 80, 172, '#96503e', '#54382a', [true, true, false, false, true, true], null);
  gabledHouse(ctx, 536, 364, 72, 200, '#6e5a44', '#42342a', [true, false, true, false, true, false], null);
  // quay
  verticalGradient(ctx, 0, 364, PW, 44, [[0, '#8a7a68'], [1, '#6e5f4e']]);
  groundTexture(ctx, lindenSpeck, ['#5d4f3e', '#a89478', '#7a6a54'], 3);
  ctx.fillStyle = '#4a4238';
  ctx.fillRect(0, 402, PW, 7);
  // canal water with reflections
  waterBand(ctx, 409, PH, '#1d2a4e', '#4a5a8c', t, 223);
  const refl = mulberry32(227);
  const reflCols = ['#ffb84d', '#ff9e57', '#ffd76e', '#e88ca0'];
  for (let i = 0; i < 60; i++) {
    const x = refl() * PW;
    const y = 414 + refl() * 50;
    const w = 8 + refl() * 26;
    ctx.strokeStyle = withAlpha(reflCols[i % 4], 0.16 + refl() * 0.3);
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  // DIFF 2: bridge — wooden drawbridge then, stone arch with bikes now.
  if (!now) {
    ctx.fillStyle = '#7a5a3c';
    ctx.beginPath();
    ctx.moveTo(196, 434);
    ctx.quadraticCurveTo(306, 396, 416, 434);
    ctx.lineTo(416, 448);
    ctx.quadraticCurveTo(306, 414, 196, 448);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(196, 422);
    ctx.quadraticCurveTo(306, 384, 416, 422);
    ctx.stroke();
    for (let i = 0; i <= 8; i++) {
      const f = i / 8;
      const bx = lerp(196, 416, f);
      const by = 434 - Math.sin(f * Math.PI) * 24;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 13); ctx.stroke();
    }
    // counterweight beams
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(232, 420); ctx.lineTo(262, 368);
    ctx.moveTo(380, 420); ctx.lineTo(350, 368);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(220,210,190,0.7)'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(262, 368); ctx.lineTo(292, 410);
    ctx.moveTo(350, 368); ctx.lineTo(320, 410);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#9a8a76';
    ctx.beginPath();
    ctx.moveTo(190, 470);
    ctx.lineTo(190, 436);
    ctx.quadraticCurveTo(306, 394, 422, 436);
    ctx.lineTo(422, 470);
    ctx.lineTo(362, 470);
    ctx.quadraticCurveTo(306, 424, 250, 470);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b3a28a';
    ctx.beginPath();
    ctx.moveTo(190, 436);
    ctx.quadraticCurveTo(306, 394, 422, 436);
    ctx.lineTo(422, 444);
    ctx.quadraticCurveTo(306, 404, 190, 444);
    ctx.closePath(); ctx.fill();
    // railing + parked bicycles silhouettes
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(196, 424);
    ctx.quadraticCurveTo(306, 384, 416, 424);
    ctx.stroke();
    for (let i = 0; i <= 10; i++) {
      const f = i / 10;
      const bx = lerp(196, 416, f);
      const by = 434 - Math.sin(f * Math.PI) * 24;
      ctx.beginPath(); ctx.moveTo(bx, by - 2); ctx.lineTo(bx, by - 12); ctx.stroke();
    }
    for (const bx of [252, 306, 360]) {
      const by = 434 - Math.sin(((bx - 196) / 220) * Math.PI) * 24;
      ctx.strokeStyle = '#232a32'; ctx.lineWidth = 2.2;
      for (const wx of [bx - 11, bx + 11]) { ctx.beginPath(); ctx.arc(wx, by - 14, 8, 0, TAU); ctx.stroke(); }
      ctx.beginPath();
      ctx.moveTo(bx - 11, by - 14); ctx.lineTo(bx, by - 26); ctx.lineTo(bx + 11, by - 14); ctx.lineTo(bx - 3, by - 14);
      ctx.stroke();
    }
    lampPost(ctx, 306, 410, 44, true, 'old');
  }
  // DIFF 3: canal boat — coal barge then, glass tour boat now.
  if (!now) {
    ctx.fillStyle = '#4a3a2e';
    ctx.beginPath();
    ctx.moveTo(24, 448); ctx.lineTo(168, 448); ctx.lineTo(156, 464); ctx.lineTo(38, 464);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#232a32';
    ellipse(ctx, 96, 444, 58, 12, '#232a32');
    const rand = mulberry32(229);
    for (let i = 0; i < 22; i++) {
      ellipse(ctx, 48 + rand() * 96, 436 + rand() * 9, 5.4, 4.4, rand() > 0.5 ? '#333c46' : '#161c22');
    }
    ctx.fillStyle = '#6e4a34';
    roundRect(ctx, 128, 420, 30, 26, 3); ctx.fill();
    windowPane(ctx, 136, 426, 13, 12, true);
    smokePuffs(ctx, 140, 418, t, 'rgba(230,225,235,');
  } else {
    ctx.fillStyle = '#fdf6e8';
    ctx.beginPath();
    ctx.moveTo(20, 450); ctx.lineTo(172, 450); ctx.lineTo(160, 466); ctx.lineTo(34, 466);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1f7d84';
    ctx.fillRect(20, 450, 152, 6);
    const glass = ctx.createLinearGradient(0, 414, 0, 450);
    glass.addColorStop(0, 'rgba(190,235,250,0.95)');
    glass.addColorStop(1, 'rgba(110,180,220,0.9)');
    ctx.fillStyle = glass;
    roundRect(ctx, 36, 416, 120, 34, 12); ctx.fill();
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 2.6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(56 + i * 20, 418); ctx.lineTo(56 + i * 20, 448); ctx.stroke();
    }
    // passengers
    for (let i = 0; i < 5; i++) {
      ellipse(ctx, 48 + i * 24, 436, 6, 6.4, ['#f2c49b', '#c98e5a', '#f2c49b', '#8a5a3c', '#f2c49b'][i]);
      ctx.fillStyle = ['#c9503f', '#2e6b9e', '#e8b13c', '#3f9e57', '#7a4a8c'][i];
      ctx.fillRect(42 + i * 24, 442, 12, 8);
    }
    ctx.fillStyle = '#c9503f';
    ctx.fillRect(36, 412, 120, 6);
  }
  // DIFF 4: café umbrellas on the quay — cream then, coral now.
  for (const ux of [452, 528]) {
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ux, 404); ctx.lineTo(ux, 362); ctx.stroke();
    ctx.fillStyle = now ? '#e56a5e' : '#f2ead8';
    ctx.beginPath();
    ctx.moveTo(ux - 40, 366);
    ctx.quadraticCurveTo(ux, 332, ux + 40, 366);
    for (let i = 0; i < 5; i++) {
      ctx.quadraticCurveTo(ux + 32 - i * 16, 374, ux + 24 - i * 16, 366);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.beginPath();
    ctx.moveTo(ux, 340);
    ctx.quadraticCurveTo(ux + 24, 350, ux + 40, 366);
    ctx.quadraticCurveTo(ux + 16, 370, ux, 366);
    ctx.closePath(); ctx.fill();
    ellipse(ctx, ux, 338, 3.4, 3.4, '#5d4630');
    // café table + chairs
    ctx.fillStyle = '#fdf6e0';
    ellipse(ctx, ux, 392, 17, 5, '#fdf6e0');
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ux, 394); ctx.lineTo(ux, 406); ctx.stroke();
  }
  person(ctx, 476, 406, 42, { coat: '#2e6b9e', hair: '#33302e', pose: 'stand', t });
  // DIFF 5: street lamps — gas then, LED with flower baskets now.
  lampPost(ctx, 140, 404, 64, true, now ? 'new' : 'old');
  lampPost(ctx, 404, 404, 64, true, now ? 'new' : 'old');
  if (now) {
    for (const lx2 of [140, 404]) {
      bush(ctx, lx2, 362, 15, '#3f7d44', '#f28bb4', lx2);
    }
  }
  // DIFF 6: bicycles leaning on the rail then, e-scooters now.
  if (!now) {
    for (const bx of [52, 96]) {
      ctx.strokeStyle = '#232a32'; ctx.lineWidth = 2.8;
      for (const wx of [bx, bx + 30]) { ctx.beginPath(); ctx.arc(wx, 392, 12, 0, TAU); ctx.stroke(); }
      ctx.beginPath();
      ctx.moveTo(bx, 392); ctx.lineTo(bx + 14, 372); ctx.lineTo(bx + 30, 392); ctx.lineTo(bx + 9, 392); ctx.lineTo(bx + 18, 370);
      ctx.stroke();
      ctx.fillStyle = '#7a4a2e';
      ctx.fillRect(bx + 8, 368, 12, 4);
    }
  } else {
    for (const bx of [56, 100]) {
      ctx.fillStyle = '#33404e';
      roundRect(ctx, bx, 390, 40, 6, 3); ctx.fill();
      ellipse(ctx, bx + 4, 398, 7, 7, '#232a32');
      ellipse(ctx, bx + 36, 398, 7, 7, '#232a32');
      ctx.strokeStyle = '#33404e'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx + 36, 392); ctx.lineTo(bx + 42, 366); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx + 34, 366); ctx.lineTo(bx + 50, 366); ctx.stroke();
      ellipse(ctx, bx + 20, 393, 3, 3, '#3fe07a');
    }
  }
  // DIFF 7: sign — "FERRY 5¢" then, "CANAL TOURS" now.
  signBoard(ctx, 160, 392, 104, now ? 'CANAL TOURS' : 'FERRY · 5¢', now ? '#1f4a5e' : '#5d4630', '#fdf6e0', 13);
  // DIFF 8: swan then, coot family now.
  if (!now) {
    const bob = Math.sin(t * 1.2) * 2;
    ellipse(ctx, 520, 448 + bob, 30, 7, 'rgba(255,255,255,0.3)');
    ellipse(ctx, 520, 442 + bob, 27, 13, '#fdfbf4');
    ctx.strokeStyle = '#fdfbf4'; ctx.lineWidth = 8.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(540, 440 + bob);
    ctx.quadraticCurveTo(556, 422 + bob, 549, 406 + bob);
    ctx.stroke();
    ellipse(ctx, 549, 404 + bob, 7.4, 6.4, '#fdfbf4');
    ctx.fillStyle = '#e8913a';
    ctx.beginPath();
    ctx.moveTo(555, 404 + bob); ctx.lineTo(568, 407 + bob); ctx.lineTo(555, 410 + bob);
    ctx.closePath(); ctx.fill();
    ellipse(ctx, 551, 402 + bob, 1.8, 1.8, '#2c2c34');
    ellipse(ctx, 510, 438 + bob, 16, 8.4, 'rgba(205,215,225,0.85)');
  } else {
    const bob = Math.sin(t * 1.2) * 2;
    const coot = (x, y, s) => {
      ellipse(ctx, x, y, 16 * s, 9 * s, '#2c2c34');
      ellipse(ctx, x + 13 * s, y - 9 * s, 6.4 * s, 6 * s, '#2c2c34');
      ellipse(ctx, x + 17 * s, y - 13 * s, 3.4 * s, 3 * s, '#fdfbf4');
      ctx.fillStyle = '#fdfbf4';
      ctx.beginPath();
      ctx.moveTo(x + 18 * s, y - 10 * s); ctx.lineTo(x + 26 * s, y - 8 * s); ctx.lineTo(x + 18 * s, y - 6 * s);
      ctx.closePath(); ctx.fill();
      ellipse(ctx, x + 14 * s, y - 10 * s, 1.6 * s, 1.6 * s, '#e05252');
    };
    coot(512, 446 + bob, 1);
    coot(478, 454 + bob, 0.55);
    coot(452, 450 + bob, 0.55);
    coot(428, 456 + bob, 0.55);
  }
  // DIFF 9: cat in the lit window — silhouette then, ginger in full view now.
  windowPane(ctx, 486, 262, 24, 32, true);
  if (!now) {
    ctx.fillStyle = 'rgba(60,40,30,0.85)';
    ellipse(ctx, 498, 286, 8, 7, 'rgba(60,40,30,0.85)');
    ellipse(ctx, 498, 276, 5.4, 5.4, 'rgba(60,40,30,0.85)');
    ctx.beginPath();
    ctx.moveTo(493, 272); ctx.lineTo(494, 266); ctx.lineTo(498, 270);
    ctx.moveTo(499, 270); ctx.lineTo(503, 266); ctx.lineTo(504, 272);
    ctx.closePath(); ctx.fill();
  } else {
    cat(ctx, 494, 294, 8.4, '#e8913a', t);
  }
  // DIFF 10: laundry strung between houses then, solar panels now.
  if (!now) {
    ctx.strokeStyle = 'rgba(230,220,200,0.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(356, 196);
    ctx.quadraticCurveTo(402, 214, 450, 198);
    ctx.stroke();
    const items = [['#fdfbf4', 24, 20], ['#c97a9e', 18, 24], ['#fdfbf4', 26, 18], ['#7a9ec4', 18, 22]];
    items.forEach(([c, w, h], i) => {
      const f = 0.16 + i * 0.23;
      const lx2 = lerp(lerp(356, 402, f), lerp(402, 450, f), f);
      const ly2 = lerp(lerp(196, 214, f), lerp(214, 198, f), f);
      const sway = Math.sin(t * 1.8 + i * 1.4) * 2.4;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(lx2 - w / 2, ly2);
      ctx.lineTo(lx2 + w / 2, ly2);
      ctx.lineTo(lx2 + w / 2 + sway, ly2 + h);
      ctx.quadraticCurveTo(lx2 + sway, ly2 + h + 3.4, lx2 - w / 2 + sway, ly2 + h);
      ctx.closePath(); ctx.fill();
    });
  } else {
    ctx.save();
    ctx.translate(403, 196);
    ctx.rotate(-0.24);
    ctx.fillStyle = '#24425e';
    roundRect(ctx, -42, -16, 84, 32, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(150,200,240,0.85)'; ctx.lineWidth = 1.5;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-42 + i * 21, -16); ctx.lineTo(-42 + i * 21, 16); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(42, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.moveTo(-42, 16); ctx.lineTo(-10, -16); ctx.lineTo(6, -16); ctx.lineTo(-26, 16); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // DIFF 11: tree on the quay — young linden then, grand old tree with bench now.
  if (!now) {
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(584, 404); ctx.quadraticCurveTo(582, 372, 584, 350); ctx.stroke();
    bush(ctx, 584, 344, 24, '#3f7d5e', null, 233);
    fenceRun(ctx, 562, 406, 44, '#33404e', 3);
  } else {
    leafTree(ctx, 578, 406, 132, '#3f7d5e', null, 239);
    ctx.fillStyle = '#7a5a3c';
    ctx.fillRect(544, 392, 52, 6);
    ctx.fillRect(544, 380, 52, 5);
    ctx.fillRect(548, 398, 6, 8); ctx.fillRect(586, 398, 6, 8);
    // fairy lights in the branches
    const cols = ['#ffd76e', '#f28bb4', '#7fc4d8'];
    const rand = mulberry32(241);
    for (let i = 0; i < 18; i++) {
      const a = rand() * TAU, d = Math.sqrt(rand()) * 44;
      const lx2 = 578 + Math.cos(a) * d, ly2 = 306 + Math.sin(a) * d * 0.8;
      const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7);
      ctx.globalAlpha = 0.4 + tw * 0.6;
      ellipse(ctx, lx2, ly2, 2.8, 2.8, cols[i % 3]);
    }
    ctx.globalAlpha = 1;
  }
  // DIFF 12: flower boxes on the quay rail appeared (tulips).
  if (now) {
    for (const fx of [228, 330]) {
      ctx.fillStyle = '#5d4630';
      ctx.fillRect(fx, 396, 54, 10);
      for (let i = 0; i < 7; i++) {
        const tx = fx + 6 + i * 7.4;
        ctx.strokeStyle = '#3f7d44'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(tx, 396); ctx.lineTo(tx, 386); ctx.stroke();
        ctx.fillStyle = ['#e05252', '#f2b63c', '#e56a9a'][i % 3];
        ctx.beginPath();
        ctx.moveTo(tx - 3.6, 386);
        ctx.quadraticCurveTo(tx - 3.6, 376, tx, 378);
        ctx.quadraticCurveTo(tx + 3.6, 376, tx + 3.6, 386);
        ctx.quadraticCurveTo(tx, 390, tx - 3.6, 386);
        ctx.closePath(); ctx.fill();
      }
    }
  } else {
    // mooring bollards with rope (the rail was bare then)
    for (const fx of [240, 342]) {
      ctx.fillStyle = '#33404e';
      roundRect(ctx, fx, 388, 12, 18, 4); ctx.fill();
      ellipse(ctx, fx + 6, 388, 8, 4.4, '#46586a');
      ctx.strokeStyle = '#c9a878'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fx + 6, 392);
      ctx.quadraticCurveTo(fx + 26, 402, fx + 44, 396);
      ctx.stroke();
    }
  }
  person(ctx, 308, 404, 46, { coat: now ? '#e07b39' : '#3c4a63', hat: now ? null : '#232a32', hair: '#6b4a2f', pose: 'walk', t });
  postcardFinish(ctx, 'rgba(255,170,120,0.08)');
}

const linden = {
  id: 'linden', name: 'Linden Canal', place: 'a canal city at blue hour',
  pastYear: 1912, presentYear: 2012, paint: paintLinden,
  diffs: [
    D(226, 252, 54, 'The middle house was repainted canal teal in 1979. The neighbours approved.'),
    D(306, 420, 58, 'The wooden drawbridge became a stone arch in 1954 — bicycles park on it now.'),
    D(96, 436, 62, 'Coal barges became glass tour boats. Same water, better view.'),
    D(490, 366, 58, 'The café umbrellas went coral in 2005. You can spot them from the bridge.'),
    D(140, 352, 38, 'Gas lamps became LED, with flower baskets hung for the summer festival.', [{ x: 404, y: 352 }]),
    D(84, 384, 48, 'Bicycles leaned on this rail for a century. E-scooters lean there now.'),
    D(212, 378, 44, '“Ferry · 5¢” became “Canal Tours”. The price has changed somewhat.'),
    D(516, 432, 50, 'The canal swan’s spot belongs to a coot family these days.'),
    D(498, 280, 30, 'There is still a cat in that window. This one is ginger and knows it.'),
    D(403, 206, 48, 'Laundry between the houses became solar panels on the roof.'),
    D(578, 330, 56, 'The young linden of 1912 is the grand old tree of the quay now, fairy lights and all.'),
    D(255, 390, 34, 'Tulip boxes appeared on the rail in 1998, planted by the café owner.', [{ x: 357, y: 390 }]),
  ],
};

// ------------------------------------------------------------- Tranquility
const tranqStars = scatter(251, 240, 0, 0, PW, 330);
const tranqSpeck = scatter(252, 240, 0, 356, PW, PH);

function paintTranquility(ctx, era, t) {
  const now = era === 1;
  verticalGradient(ctx, 0, 0, PW, 360, [[0, '#05081e'], [0.55, '#101a3e'], [0.85, '#24355e'], [1, '#3a4a72']]);
  starField(ctx, tranqStars, t);
  // DIFF 1: Earth in the sky — crescent then, full and blue now (same spot).
  const ex = 104, ey = 92, er = 34;
  const eg = ctx.createRadialGradient(ex, ey, er * 0.4, ex, ey, er * 2.2);
  eg.addColorStop(0, 'rgba(110,170,255,0.4)');
  eg.addColorStop(1, 'rgba(110,170,255,0)');
  ctx.fillStyle = eg;
  ctx.beginPath(); ctx.arc(ex, ey, er * 2.2, 0, TAU); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.clip();
  const ocean = ctx.createRadialGradient(ex - 12, ey - 12, 6, ex, ey, er * 1.3);
  ocean.addColorStop(0, '#7fc4f0');
  ocean.addColorStop(0.7, '#2e6bc4');
  ocean.addColorStop(1, '#1d4390');
  ctx.fillStyle = ocean;
  ctx.fillRect(ex - er, ey - er, er * 2, er * 2);
  ctx.fillStyle = '#4da86a';
  ellipse(ctx, ex - 13, ey - 8, 15, 10, '#4da86a');
  ellipse(ctx, ex + 12, ey + 12, 13, 9, '#3f9e57');
  ellipse(ctx, ex + 16, ey - 15, 9, 6.4, '#5db87a');
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ellipse(ctx, ex - 4, ey - 20, 17, 5, 'rgba(255,255,255,0.85)');
  ellipse(ctx, ex + 8, ey + 4, 19, 5.4, 'rgba(255,255,255,0.75)');
  ellipse(ctx, ex - 14, ey + 18, 13, 4.4, 'rgba(255,255,255,0.7)');
  ellipse(ctx, ex, ey - er + 4, 15, 6, '#ffffff');
  if (!now) {
    // crescent shadow
    ctx.fillStyle = 'rgba(5,8,30,0.88)';
    ctx.beginPath();
    ctx.ellipse(ex + er * 0.52, ey, er * 0.92, er * 1.02, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(160,200,255,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.stroke();
  // Milky Way band + a shooting star, same sky both centuries
  ctx.save();
  ctx.translate(400, 130);
  ctx.rotate(0.42);
  const mw = ctx.createLinearGradient(0, -70, 0, 70);
  mw.addColorStop(0, 'rgba(190,205,255,0)');
  mw.addColorStop(0.5, 'rgba(190,205,255,0.16)');
  mw.addColorStop(1, 'rgba(190,205,255,0)');
  ctx.fillStyle = mw;
  ctx.fillRect(-430, -70, 860, 140);
  const mwRand = mulberry32(283);
  for (let i = 0; i < 220; i++) {
    const x = (mwRand() - 0.5) * 840;
    const y = (mwRand() + mwRand() - 1) * 52;
    ctx.globalAlpha = 0.25 + mwRand() * 0.7;
    ellipse(ctx, x, y, 0.9 + mwRand() * 1.3, 0.9 + mwRand() * 1.3, '#e6ecff');
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  const meteorF = (t * 0.07) % 1;
  if (meteorF < 0.16) {
    const mx2 = 470 - meteorF * 900, my2 = 56 + meteorF * 420;
    const tail = ctx.createLinearGradient(mx2, my2, mx2 + 74, my2 - 34);
    tail.addColorStop(0, 'rgba(255,255,255,0.95)');
    tail.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = tail;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx2, my2);
    ctx.lineTo(mx2 + 74, my2 - 34);
    ctx.stroke();
    ellipse(ctx, mx2, my2, 2.8, 2.8, '#ffffff');
  }
  // distant hills + regolith plain
  ridge(ctx, 257, 356, 96, '#4a5470', 'rgba(200,215,240,0.5)');
  ridge(ctx, 259, 364, 58, '#5a6480', 'rgba(200,215,240,0.4)');
  // far side of the colony: little domes and lit windows on the horizon
  for (const [dx2, dr] of [[252, 26], [300, 19], [452, 22], [492, 15]]) {
    ctx.fillStyle = '#39445e';
    ctx.beginPath(); ctx.arc(dx2, 360, dr, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(200,215,240,0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(dx2, 360, dr, Math.PI, 0); ctx.stroke();
    ellipse(ctx, dx2 - dr * 0.36, 360 - dr * 0.44, 2.6, 2.6, '#ffd76e');
    ellipse(ctx, dx2 + dr * 0.3, 360 - dr * 0.3, 2.2, 2.2, '#ffd76e');
  }
  ctx.strokeStyle = 'rgba(160,175,200,0.7)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(330, 360); ctx.lineTo(330, 306); ctx.stroke();
  const farBlink = Math.sin(t * 2.2) > 0.3;
  ellipse(ctx, 330, 303, 3, 3, farBlink ? '#ff6a5e' : '#7a2e2a');
  verticalGradient(ctx, 0, 352, PW, PH - 352, [[0, '#9aa2b4'], [0.4, '#7e8698'], [1, '#5e6678']]);
  groundTexture(ctx, tranqSpeck, ['#4a5264', '#b4bccb', '#6e7688'], 3.4);
  // craters
  for (const [cx, cy, cr] of [[70, 452, 34], [540, 446, 42], [330, 462, 26]]) {
    ellipse(ctx, cx, cy, cr, cr * 0.3, 'rgba(60,68,86,0.65)');
    ctx.strokeStyle = 'rgba(210,220,238,0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(cx, cy - 2, cr, cr * 0.3, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
  rock(ctx, 180, 458, 15, '#7e8698');
  rock(ctx, 452, 464, 12, '#6e7688');
  // habitat domes
  const dome = (x, y, r, tint) => {
    softShadow(ctx, x, y + 4, r * 1.05, r * 0.2, 0.3);
    const g = ctx.createRadialGradient(x - r * 0.36, y - r * 0.62, r * 0.16, x, y, r * 1.18);
    g.addColorStop(0, shade(tint, 0.34));
    g.addColorStop(0.75, tint);
    g.addColorStop(1, shade(tint, -0.3));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(240,248,255,0.4)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 6; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x, y, r * 0.66, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#46586a';
    ctx.fillRect(x - r, y - 5, r * 2, 7);
  };
  dome(196, 408, 76, '#c8d4de');
  dome(392, 416, 58, '#b8c8d6');
  // airlock + windows on main dome
  ctx.fillStyle = '#8d9cae';
  roundRect(ctx, 182, 372, 28, 36, 6); ctx.fill();
  ellipse(ctx, 196, 390, 8, 10, '#33404e');
  ellipse(ctx, 196, 388, 5, 6.4, '#ffd76e');
  for (const [wx, wy] of [[152, 366], [240, 366], [196, 344]]) {
    ellipse(ctx, wx, wy, 9, 9, '#46586a');
    ellipse(ctx, wx, wy, 6.4, 6.4, '#ffd76e');
    ellipse(ctx, wx - 2, wy - 2, 2.2, 2.2, 'rgba(255,255,255,0.8)');
  }
  // connecting tunnel
  ctx.fillStyle = '#a8b8c8';
  roundRect(ctx, 268, 392, 72, 22, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(70,88,106,0.6)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(268 + i * 14.4, 393); ctx.lineTo(268 + i * 14.4, 413); ctx.stroke();
  }
  // DIFF 2: greenhouse dome — bare frame then, lush jungle now.
  if (!now) {
    dome(392, 416, 58, 'rgba(150,180,200,0.55)');
    ctx.strokeStyle = 'rgba(120,140,160,0.8)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(352, 416); ctx.lineTo(432, 416); ctx.stroke();
    for (const px of [366, 392, 418]) {
      ctx.fillStyle = '#7a5a3c';
      ctx.fillRect(px - 11, 402, 22, 12);
      bush(ctx, px, 404, 10, '#5d8a4a', null, px);
    }
  } else {
    dome(392, 416, 58, 'rgba(140,220,190,0.5)');
    ctx.save();
    ctx.beginPath(); ctx.arc(392, 416, 56, Math.PI, 0); ctx.closePath(); ctx.clip();
    leafTree(ctx, 366, 418, 48, '#3f9e57', '#e05252', 263);
    leafTree(ctx, 418, 418, 42, '#4da86a', '#f2b63c', 269);
    palmTree(ctx, 392, 418, 54, 0.14, t);
    flowerPatch(ctx, scatter(271, 14, 344, 406, 442, 418), ['#f28bb4', '#ffd76e', '#e05252']);
    ctx.restore();
    const g = ctx.createRadialGradient(392, 384, 4, 392, 384, 58);
    g.addColorStop(0, 'rgba(190,255,210,0.4)');
    g.addColorStop(1, 'rgba(190,255,210,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(392, 384, 58, 0, TAU); ctx.fill();
  }
  // DIFF 3: the ship — riveted rocket then, sleek shuttle now.
  if (!now) {
    const rx = 512, ry = 416;
    softShadow(ctx, rx, ry + 4, 46, 9, 0.3);
    ctx.fillStyle = '#c9403d';
    ctx.beginPath();
    ctx.moveTo(rx - 17, ry);
    ctx.quadraticCurveTo(rx - 40, ry - 26, rx - 38, ry - 62);
    ctx.lineTo(rx - 16, ry - 52);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(rx + 17, ry);
    ctx.quadraticCurveTo(rx + 40, ry - 26, rx + 38, ry - 62);
    ctx.lineTo(rx + 16, ry - 52);
    ctx.closePath(); ctx.fill();
    const hull = ctx.createLinearGradient(rx - 20, 0, rx + 20, 0);
    hull.addColorStop(0, '#9aa8b8');
    hull.addColorStop(0.42, '#eef2f6');
    hull.addColorStop(1, '#8d9cae');
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(rx - 19, ry);
    ctx.lineTo(rx - 19, ry - 108);
    ctx.quadraticCurveTo(rx - 19, ry - 152, rx, ry - 172);
    ctx.quadraticCurveTo(rx + 19, ry - 152, rx + 19, ry - 108);
    ctx.lineTo(rx + 19, ry);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9403d';
    ctx.fillRect(rx - 19, ry - 96, 38, 13);
    ctx.fillRect(rx - 19, ry - 40, 38, 10);
    ellipse(ctx, rx, ry - 122, 10, 10, '#46586a');
    ellipse(ctx, rx, ry - 122, 7, 7, '#a8dcf0');
    ellipse(ctx, rx - 2.4, ry - 125, 2.4, 2.4, 'rgba(255,255,255,0.9)');
    ctx.fillStyle = '#33404e';
    ctx.font = '700 12px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('NT-1', rx, ry - 62);
    ctx.fillStyle = '#46586a';
    ctx.beginPath();
    ctx.moveTo(rx - 12, ry); ctx.lineTo(rx + 12, ry); ctx.lineTo(rx + 7, ry + 12); ctx.lineTo(rx - 7, ry + 12);
    ctx.closePath(); ctx.fill();
    // rivets
    ctx.fillStyle = 'rgba(90,105,125,0.7)';
    for (let i = 0; i < 8; i++) {
      ellipse(ctx, rx - 15, ry - 100 + i * 13, 1.7, 1.7, 'rgba(90,105,125,0.7)');
      ellipse(ctx, rx + 15, ry - 100 + i * 13, 1.7, 1.7, 'rgba(90,105,125,0.7)');
    }
  } else {
    const rx = 512, ry = 416;
    softShadow(ctx, rx, ry + 4, 62, 10, 0.3);
    const hull = ctx.createLinearGradient(rx - 34, 0, rx + 34, 0);
    hull.addColorStop(0, '#8d9cae');
    hull.addColorStop(0.4, '#f4f8fa');
    hull.addColorStop(1, '#a8b8c8');
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(rx - 30, ry);
    ctx.quadraticCurveTo(rx - 36, ry - 84, rx - 12, ry - 142);
    ctx.quadraticCurveTo(rx, ry - 166, rx + 12, ry - 142);
    ctx.quadraticCurveTo(rx + 36, ry - 84, rx + 30, ry);
    ctx.closePath(); ctx.fill();
    // swept wings
    ctx.fillStyle = '#1f7d84';
    ctx.beginPath();
    ctx.moveTo(rx - 26, ry - 30);
    ctx.quadraticCurveTo(rx - 62, ry - 14, rx - 66, ry + 2);
    ctx.lineTo(rx - 28, ry - 2);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(rx + 26, ry - 30);
    ctx.quadraticCurveTo(rx + 62, ry - 14, rx + 66, ry + 2);
    ctx.lineTo(rx + 28, ry - 2);
    ctx.closePath(); ctx.fill();
    // canopy glass
    const glass = ctx.createLinearGradient(rx, ry - 150, rx, ry - 104);
    glass.addColorStop(0, '#bfe8fa');
    glass.addColorStop(1, '#2e6b9e');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(rx - 13, ry - 104);
    ctx.quadraticCurveTo(rx - 12, ry - 140, rx, ry - 152);
    ctx.quadraticCurveTo(rx + 12, ry - 140, rx + 13, ry - 104);
    ctx.quadraticCurveTo(rx, ry - 96, rx - 13, ry - 104);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1f7d84';
    ctx.beginPath();
    ctx.moveTo(rx - 31, ry - 58);
    ctx.quadraticCurveTo(rx, ry - 48, rx + 31, ry - 58);
    ctx.lineTo(rx + 30, ry - 44);
    ctx.quadraticCurveTo(rx, ry - 34, rx - 30, ry - 44);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#33404e';
    ctx.font = '700 12px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('NT-9', rx, ry - 78);
    for (const dx of [-16, 0, 16]) {
      ellipse(ctx, rx + dx, ry + 3, 7.4, 5, '#46586a');
      const flicker = 0.5 + 0.5 * Math.sin(t * 9 + dx);
      ellipse(ctx, rx + dx, ry + 8, 4.4, 3 + flicker * 2, 'rgba(140,220,255,0.8)');
    }
    const blink = Math.sin(t * 2.6) > 0.3;
    ellipse(ctx, rx - 64, ry - 2, 3.4, 3.4, blink ? '#ff6a5e' : '#7a2e2a');
    ellipse(ctx, rx + 64, ry - 2, 3.4, 3.4, blink ? '#3fe07a' : '#1e5e3a');
  }
  // DIFF 4: flag — mission patch flag then, colony flag with Earth now.
  flagOnPole(ctx, 96, 424, 96, now ? '#1d4390' : '#e8e2d4', t, now ? '#7fc4f0' : '#c9403d');
  // DIFF 5: solar farm then, fusion tower with glowing ring now.
  if (!now) {
    for (const [px, py, s] of [[44, 392, 1], [44, 420, 1.15]]) {
      ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px + 26 * s, py + 26); ctx.lineTo(px + 26 * s, py + 6); ctx.stroke();
      ctx.save();
      ctx.translate(px + 26 * s, py);
      ctx.rotate(-0.3);
      ctx.fillStyle = '#24425e';
      roundRect(ctx, -34 * s, -15 * s, 68 * s, 30 * s, 3); ctx.fill();
      ctx.strokeStyle = 'rgba(150,200,240,0.85)'; ctx.lineWidth = 1.4;
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-34 * s + i * 17 * s, -15 * s); ctx.lineTo(-34 * s + i * 17 * s, 15 * s); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-34 * s, 0); ctx.lineTo(34 * s, 0); ctx.stroke();
      ctx.restore();
    }
  } else {
    const tx = 70, ty = 430;
    softShadow(ctx, tx, ty + 2, 40, 8, 0.3);
    ctx.fillStyle = '#a8b8c8';
    ctx.beginPath();
    ctx.moveTo(tx - 20, ty);
    ctx.lineTo(tx - 11, ty - 78);
    ctx.lineTo(tx + 11, ty - 78);
    ctx.lineTo(tx + 20, ty);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.moveTo(tx + 4, ty); ctx.lineTo(tx + 6, ty - 78); ctx.lineTo(tx + 11, ty - 78); ctx.lineTo(tx + 20, ty);
    ctx.closePath(); ctx.fill();
    const pulse = 0.65 + 0.35 * Math.sin(t * 2.8);
    const g = ctx.createRadialGradient(tx, ty - 96, 2, tx, ty - 96, 46);
    g.addColorStop(0, `rgba(140,230,255,${0.75 * pulse})`);
    g.addColorStop(1, 'rgba(140,230,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(tx, ty - 96, 46, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#bfe8fa';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(tx, ty - 96, 26, 10, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,220,255,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(tx, ty - 96, 26, 10, 0, Math.PI, TAU); ctx.stroke();
    ellipse(ctx, tx, ty - 96, 8, 8, '#eaf8ff');
    ctx.strokeStyle = '#8d9cae'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx, ty - 78); ctx.lineTo(tx, ty - 88); ctx.stroke();
  }
  // DIFF 6: rover — six-wheel then, hovering now.
  if (!now) {
    const rx = 282, ry = 452;
    softShadow(ctx, rx, ry + 8, 52, 8, 0.28);
    ctx.fillStyle = '#d9c9a8';
    roundRect(ctx, rx - 40, ry - 34, 80, 24, 5); ctx.fill();
    ctx.fillStyle = '#b8a888';
    ctx.fillRect(rx - 40, ry - 34, 80, 7);
    ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(rx + 24, ry - 34); ctx.lineTo(rx + 24, ry - 62); ctx.stroke();
    ctx.fillStyle = '#33404e';
    roundRect(ctx, rx + 12, ry - 74, 26, 14, 3); ctx.fill();
    ellipse(ctx, rx + 20, ry - 67, 3.6, 3.6, '#7fc4f0');
    ellipse(ctx, rx + 30, ry - 67, 3.6, 3.6, '#7fc4f0');
    ctx.beginPath();
    ctx.moveTo(rx - 34, ry - 30);
    ctx.quadraticCurveTo(rx - 56, ry - 22, rx - 60, ry - 6);
    ctx.stroke();
    ellipse(ctx, rx - 60, ry - 4, 5, 5, '#8d94a0');
    for (const wx of [-30, 0, 30]) {
      ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(rx + wx * 0.7, ry - 12); ctx.lineTo(rx + wx, ry + 2); ctx.stroke();
      ellipse(ctx, rx + wx, ry + 6, 11, 11, '#46586a');
      ellipse(ctx, rx + wx, ry + 6, 6, 6, '#c8d4de');
      ellipse(ctx, rx + wx, ry + 6, 2.6, 2.6, '#33404e');
    }
    const blink = Math.sin(t * 3) > 0.2;
    ellipse(ctx, rx - 34, ry - 40, 3.4, 3.4, blink ? '#ffb84d' : '#8a5a20');
  } else {
    const hover = Math.sin(t * 1.8) * 3.4;
    const rx = 282, ry = 446 + hover;
    softShadow(ctx, rx, 462, 54, 8, 0.3);
    const hull = ctx.createLinearGradient(0, ry - 30, 0, ry + 8);
    hull.addColorStop(0, '#f4f8fa');
    hull.addColorStop(1, '#a8b8c8');
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(rx - 52, ry);
    ctx.quadraticCurveTo(rx - 46, ry - 26, rx - 14, ry - 30);
    ctx.lineTo(rx + 30, ry - 30);
    ctx.quadraticCurveTo(rx + 54, ry - 24, rx + 54, ry - 6);
    ctx.quadraticCurveTo(rx + 40, ry + 6, rx, ry + 7);
    ctx.quadraticCurveTo(rx - 40, ry + 6, rx - 52, ry);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1f7d84';
    ctx.beginPath();
    ctx.moveTo(rx - 50, ry - 8);
    ctx.quadraticCurveTo(rx, ry - 2, rx + 54, ry - 12);
    ctx.lineTo(rx + 52, ry - 3);
    ctx.quadraticCurveTo(rx, ry + 5, rx - 48, ry);
    ctx.closePath(); ctx.fill();
    const glass = ctx.createLinearGradient(0, ry - 30, 0, ry - 12);
    glass.addColorStop(0, '#bfe8fa');
    glass.addColorStop(1, '#2e6b9e');
    ctx.fillStyle = glass;
    roundRect(ctx, rx + 2, ry - 28, 38, 17, 7); ctx.fill();
    ellipse(ctx, rx + 44, ry - 16, 4.4, 4.4, '#fff2c0');
    // hover glow + dust
    const g = ctx.createRadialGradient(rx, ry + 14, 4, rx, ry + 14, 56);
    g.addColorStop(0, 'rgba(140,230,255,0.55)');
    g.addColorStop(1, 'rgba(140,230,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(rx, ry + 14, 56, 13, 0, 0, TAU); ctx.fill();
    const dust = mulberry32(277);
    for (let i = 0; i < 12; i++) {
      const dx2 = (dust() - 0.5) * 110 + Math.sin(t * 2 + i) * 6;
      ctx.globalAlpha = 0.16 + dust() * 0.24;
      ellipse(ctx, rx + dx2, 460 + dust() * 6, 4 + dust() * 6, 2.4, '#c8d4de');
    }
    ctx.globalAlpha = 1;
  }
  // DIFF 7: astronaut — bulky white suit then, slim teal suit now.
  const ax = 140, ay = 462;
  softShadow(ctx, ax, ay, 26, 6, 0.3);
  if (!now) {
    ctx.fillStyle = '#eef2f6';
    roundRect(ctx, ax - 15, ay - 58, 30, 40, 11); ctx.fill();
    ctx.fillStyle = '#c8d4de';
    roundRect(ctx, ax + 12, ay - 56, 13, 36, 5); ctx.fill();
    ellipse(ctx, ax, ay - 68, 14, 14.6, '#eef2f6');
    const visor = ctx.createRadialGradient(ax - 4, ay - 72, 2, ax, ay - 68, 12);
    visor.addColorStop(0, '#ffe9a8');
    visor.addColorStop(1, '#b87a2e');
    ctx.fillStyle = visor;
    ctx.beginPath(); ctx.ellipse(ax + 2, ay - 68, 9.4, 10.4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#eef2f6'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax - 13, ay - 50);
    ctx.quadraticCurveTo(ax - 26, ay - 38, ax - 24, ay - 24);
    ctx.moveTo(ax + 13, ay - 50);
    ctx.quadraticCurveTo(ax + 27, ay - 60, ax + 30, ay - 74);
    ctx.stroke();
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(ax - 7, ay - 20); ctx.lineTo(ax - 10, ay - 2);
    ctx.moveTo(ax + 7, ay - 20); ctx.lineTo(ax + 11, ay - 2);
    ctx.stroke();
    ctx.fillStyle = '#c9403d';
    ctx.fillRect(ax - 9, ay - 48, 18, 6);
    ellipse(ctx, ax - 4, ay - 38, 3, 3, '#2e6b9e');
    ellipse(ctx, ax + 4, ay - 38, 3, 3, '#3f9e57');
  } else {
    ctx.fillStyle = '#1f7d84';
    roundRect(ctx, ax - 12, ay - 56, 24, 38, 9); ctx.fill();
    ctx.fillStyle = '#17616a';
    roundRect(ctx, ax + 10, ay - 54, 10, 32, 5); ctx.fill();
    ellipse(ctx, ax, ay - 66, 12.4, 13, '#eef2f6');
    const visor = ctx.createRadialGradient(ax - 3, ay - 70, 2, ax, ay - 66, 11);
    visor.addColorStop(0, '#bfe8fa');
    visor.addColorStop(1, '#1d4390');
    ctx.fillStyle = visor;
    ctx.beginPath(); ctx.ellipse(ax + 2, ay - 66, 8.4, 9.4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1f7d84'; ctx.lineWidth = 8.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax - 11, ay - 48);
    ctx.quadraticCurveTo(ax - 23, ay - 36, ax - 21, ay - 22);
    ctx.moveTo(ax + 11, ay - 48);
    ctx.quadraticCurveTo(ax + 24, ay - 58, ax + 27, ay - 72);
    ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(ax - 6, ay - 19); ctx.lineTo(ax - 9, ay - 2);
    ctx.moveTo(ax + 6, ay - 19); ctx.lineTo(ax + 10, ay - 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(ax - 8, ay - 46, 16, 4.4);
    ellipse(ctx, ax, ay - 36, 4.4, 4.4, '#ffd76e');
    const blink = Math.sin(t * 3.2) > 0.2;
    ellipse(ctx, ax + 15, ay - 58, 2.8, 2.8, blink ? '#3fe07a' : '#1e5e3a');
  }
  // DIFF 8: sign — "NEW TRANQUILITY · POP 12" then, "POP 4,096" now.
  signBoard(ctx, 196, 448, 150, now ? 'NEW TRANQUILITY · POP 4,096' : 'NEW TRANQUILITY · POP 12', now ? '#1d4390' : '#46586a', '#eaf4ff', now ? 10.5 : 11);
  // DIFF 9: comms dish — small then, big array now.
  if (!now) {
    ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(452, 420); ctx.lineTo(452, 384); ctx.stroke();
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath(); ctx.ellipse(452, 372, 24, 11, -0.55, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(452, 372); ctx.lineTo(468, 358); ctx.stroke();
    ellipse(ctx, 470, 357, 3, 3, '#33404e');
  } else {
    ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(452, 420); ctx.lineTo(452, 372); ctx.stroke();
    ctx.fillStyle = '#eef2f6';
    ctx.beginPath(); ctx.ellipse(452, 338, 46, 21, -0.55, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c4d2da';
    ctx.beginPath(); ctx.ellipse(452, 338, 46, 21, -0.55, Math.PI * 0.08, Math.PI * 0.92); ctx.fill();
    ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(452, 338); ctx.lineTo(484, 310); ctx.stroke();
    ellipse(ctx, 487, 308, 4.6, 4.6, '#33404e');
    // signal arcs
    ctx.strokeStyle = 'rgba(140,220,255,0.75)';
    for (let i = 0; i < 3; i++) {
      const r = 16 + i * 13 + Math.sin(t * 2.4 - i) * 2.4;
      ctx.globalAlpha = 0.75 - i * 0.22;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(487, 308, r, -1.25, -0.25); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // DIFF 10: string lights along the path — none then, festoon now.
  const pathLights = [[120, 434], [176, 442], [356, 446], [420, 440], [470, 448]];
  if (now) {
    const cols = ['#ffd76e', '#7fc4d8', '#f28bb4', '#a8e07a'];
    ctx.strokeStyle = 'rgba(200,220,245,0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(104, 420);
    ctx.quadraticCurveTo(290, 452, 486, 434);
    ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const f = i / 12;
      const lx2 = lerp(lerp(104, 290, f), lerp(290, 486, f), f);
      const ly2 = lerp(lerp(420, 452, f), lerp(452, 434, f), f);
      const c = cols[i % 4];
      const g = ctx.createRadialGradient(lx2, ly2 + 5, 1, lx2, ly2 + 5, 13);
      g.addColorStop(0, withAlpha('#ffd76e', 0.7));
      g.addColorStop(1, 'rgba(255,215,110,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(lx2, ly2 + 5, 13, 0, TAU); ctx.fill();
      ellipse(ctx, lx2, ly2 + 5, 3.2, 4.2, c);
    }
  } else {
    for (const [lx2, ly2] of pathLights) {
      ctx.strokeStyle = '#5a6474'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(lx2, ly2 + 12); ctx.lineTo(lx2, ly2 - 8); ctx.stroke();
      ellipse(ctx, lx2, ly2 - 11, 4, 4, '#ffd76e');
      const g = ctx.createRadialGradient(lx2, ly2 - 11, 1, lx2, ly2 - 11, 17);
      g.addColorStop(0, 'rgba(255,215,120,0.65)');
      g.addColorStop(1, 'rgba(255,215,120,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(lx2, ly2 - 11, 17, 0, TAU); ctx.fill();
    }
  }
  // DIFF 11: robot dog then, real dog in a bubble helmet now.
  if (!now) {
    const dx2 = 356, dy2 = 462;
    softShadow(ctx, dx2, dy2, 34, 6, 0.28);
    ctx.fillStyle = '#c8d4de';
    roundRect(ctx, dx2 - 26, dy2 - 30, 52, 22, 9); ctx.fill();
    ellipse(ctx, dx2 + 32, dy2 - 32, 13, 11, '#dfe6ea');
    ellipse(ctx, dx2 + 36, dy2 - 34, 3.6, 3.6, '#2ee6c8');
    ctx.fillStyle = '#8d9cae';
    ctx.beginPath();
    ctx.moveTo(dx2 + 24, dy2 - 42); ctx.lineTo(dx2 + 27, dy2 - 54); ctx.lineTo(dx2 + 33, dy2 - 43);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a8b8c8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const wag = Math.sin(t * 6) * 5;
    ctx.beginPath();
    ctx.moveTo(dx2 - 26, dy2 - 26);
    ctx.quadraticCurveTo(dx2 - 40, dy2 - 34, dx2 - 42 + wag, dy2 - 44);
    ctx.stroke();
    ctx.lineWidth = 6.4;
    for (const lx2 of [-17, -7, 12, 21]) {
      ctx.beginPath(); ctx.moveTo(dx2 + lx2, dy2 - 10); ctx.lineTo(dx2 + lx2, dy2 - 1); ctx.stroke();
    }
    ctx.fillStyle = '#1f7d84';
    ctx.fillRect(dx2 - 20, dy2 - 26, 34, 6);
  } else {
    dog(ctx, 356, 464, 14, '#c98e5a');
    // bubble helmet
    ctx.fillStyle = 'rgba(190,235,250,0.28)';
    ctx.beginPath(); ctx.arc(371, 448, 17, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(220,245,255,0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(371, 448, 17, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(363, 438, 6, 3.4, -0.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c9403d';
    ctx.fillRect(356, 458, 22, 5);
  }
  // DIFF 12: landing pad lights — plain pad then, ring of lights + markings now.
  ellipse(ctx, 512, 428, 74, 15, 'rgba(70,80,100,0.8)');
  ellipse(ctx, 512, 427, 66, 12.4, 'rgba(96,108,130,0.9)');
  if (now) {
    ctx.strokeStyle = 'rgba(255,215,110,0.9)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(512, 427, 58, 10.4, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const lx2 = 512 + Math.cos(a) * 66, ly2 = 427 + Math.sin(a) * 12.4;
      const blink = Math.sin(t * 3 + i * 1.3) > 0;
      ellipse(ctx, lx2, ly2, 3.2, 3.2, blink ? '#ffd76e' : '#8a6a2e');
    }
    ctx.fillStyle = 'rgba(255,215,110,0.85)';
    ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('09', 512, 428);
  } else {
    ctx.strokeStyle = 'rgba(220,228,240,0.5)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(512, 427, 50, 9.4, 0, 0, TAU); ctx.stroke();
  }
  postcardFinish(ctx, 'rgba(110,150,255,0.05)');
}

const tranquility = {
  id: 'tranquility', name: 'New Tranquility', place: 'a lunar colony, a century on',
  pastYear: 2086, presentYear: 2186, paint: paintTranquility,
  diffs: [
    D(104, 92, 46, 'Earth was a crescent the day the colony turned one hundred. A full Earth today.'),
    D(392, 382, 56, 'The greenhouse was bare frames in 2086. It is a jungle with a palm tree now.'),
    D(512, 330, 66, 'Riveted rocket NT-1 is a museum piece; shuttle NT-9 does the Earth run.'),
    D(120, 340, 42, 'The mission flag became the colony flag, blue Earth and all, in 2110.'),
    D(70, 376, 54, 'Solar panels gave way to a fusion tower. The domes have never been warmer.'),
    D(282, 418, 44, 'The six-wheel rover became a hovercraft. No more getting stuck in craters.'),
    D(140, 420, 46, 'Bulky white suits became slim teal ones — you can actually bend in these.'),
    D(271, 442, 38, '“Pop. 12” became “Pop. 4,096”. The sign painter retired happy.'),
    D(452, 348, 52, 'The little comms dish grew into an array that talks to Earth in real time.'),
    D(392, 438, 40, 'Path marker lamps became festoon lights for the centenary street party.'),
    D(356, 438, 44, 'The robot dog’s job is done by a real dog now, bubble helmet and all.'),
    D(512, 427, 62, 'The plain landing pad got a ring of lights and its number: 09.'),
  ],
};

export const SCENES = [gullhaven, pinewood, riverbend, oasis, aurora, valdora, linden, tranquility];
export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);
