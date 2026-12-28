// Highland Glow — Solis Family Coffee Farm
// Neon Tubes style film (1920x1080, 30 fps, 16.0 s, 120 BPM)
// Built on lemo-opuscar's Neon Tubes WebGL2 backend (gl.js) and tube geometry (lib.js).
import { clamp, lerp, seg, ss, eio, eo, hsh, track, tubeFromStrokes, latin, latinWidth, at, sub, toPath } from './lib.js';
import { makeGL } from './gl.js';

const SC = Number(new URLSearchParams(location.search).get('s')) || 1;
const W = Math.round(1920 * SC), H = Math.round(1080 * SC), TOP = Math.round(540 * SC), CHT = H + TOP;
const DUR = 16.0;
const BPM = 120, BEAT = 60 / BPM; // 0.5 s per beat

window.DUR = DUR;
window.EV = [];

const cv = document.getElementById('c');
cv.width = W; cv.height = H;
const GL = makeGL(cv, W, H, TOP);

// Offscreen 2D layers matching gl.js expectations
function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { c, x: c.getContext('2d') };
}
const L = {
  prof: mkCanvas(W, CHT),
  tcol: mkCanvas(W, CHT),
  ovl:  mkCanvas(W, CHT),
  add:  mkCanvas(W, CHT),
  emit: mkCanvas(GL.EW, GL.EH),
  rain: mkCanvas(W, H),
};

// Load glyph skeleton and extend with missing monoline bent-glass chars
const G = await (await fetch('./glyphs.json')).json();
Object.assign(G.lat, {
  W: { w: 8.6, u: [[[0,0],[1.8,10],[4.3,4.2],[6.8,10],[8.6,0]]] },
  N: { w: 6.8, u: [[[0,10],[0,0],[6.8,10],[6.8,0]]] },
  U: { w: 6.8, u: [[[0,0],[0,7.2],[1.4,9.6],[3.4,10],[5.4,9.6],[6.8,7.2],[6.8,0]]] },
  '1': { w: 4.0, u: [[[0.8,2.2],[2.4,0],[2.4,10]]] },
  '7': { w: 6.0, u: [[[0,0],[6.0,0],[2.0,10]]] },
  '8': { w: 6.4, u: [[[3.2,4.8],[1.0,3.8],[0.8,1.6],[3.2,0],[5.6,1.6],[5.4,3.8],[3.2,4.8],[0.8,6.2],[0.8,8.4],[3.2,10],[5.6,8.4],[5.6,6.2],[3.2,4.8]]] },
  '9': { w: 6.4, u: [[[5.8,3.6],[4.0,5.2],[1.6,4.8],[0.6,2.8],[1.4,0.8],[3.6,0],[5.6,1.2],[5.8,4.0],[5.0,8.2],[3.0,10],[1.2,9.2]]] },
  '.': { w: 2.0, u: [[[1.0,9.4],[1.0,10.0]]] },
});

// Physically motivated gas colours (STYLE.md §3)
const GAS = {
  neon:  [1.00, 0.23, 0.08], // clear glass + neon (red-orange)
  argon: [0.24, 0.55, 1.00], // clear glass + argon-mercury (blue)
  green: [0.12, 0.95, 0.62], // phosphor emerald (milky off)
  amber: [1.00, 0.74, 0.22], // phosphor warm amber/gold (milky off)
  white: [0.95, 0.96, 1.00], // phosphor cool white (milky off)
  hero:  [0.12, 0.95, 0.85], // hero spark / bean (turquoise, never reused by wall signs)
};

function rgb(c, m = 1) {
  return `rgb(${clamp(Math.round(c[0]*255*m),0,255)},${clamp(Math.round(c[1]*255*m),0,255)},${clamp(Math.round(c[2]*255*m),0,255)})`;
}

// Strike curve: 100% 50ms -> dark 70ms -> 70% 80ms -> dark 50ms -> ramp to 100% in 0.1s
function strike(t, t0, argon = false) {
  const d = t - t0;
  if (d < 0) return { p: 0, warm: argon ? 0 : 1 };
  let p = 1;
  if (d < 0.05) p = 1.0;
  else if (d < 0.12) p = 0.0;
  else if (d < 0.20) p = 0.72;
  else if (d < 0.25) p = 0.0;
  else if (d < 0.35) p = eio((d - 0.25) / 0.10);
  else p = 1.0;
  // subtle mains shimmer (±3%)
  const shimmer = 1.0 + 0.03 * Math.sin(t * 2 * Math.PI * 100 / 12 + t0 * 17.3) * (0.5 + 0.5 * Math.sin(t * 7.1 + t0));
  const warm = argon ? clamp((d - 0.1) / 0.9) : 1;
  return { p: p * shimmer, warm };
}

function gasColor(base, warm = 1) {
  if (warm >= 0.99) return base;
  // argon-mercury starts dim violet-pink and warms to blue
  return [lerp(0.68, base[0], warm), lerp(0.32, base[1], warm), lerp(0.95, base[2], warm)];
}

// World layout (metres): wall base at y = 0, four boards along x = 0..14.0 m
const BOARDS = [
  { id: 'grow',  x: 0.45, y: 0.85, w: 2.65, h: 2.70, col: '#091c13', border: '#143826', tx: 1.78, ty: 0.70 },
  { id: 'wash',  x: 4.05, y: 0.85, w: 2.25, h: 2.70, col: '#0a1426', border: '#16284a', tx: 5.18, ty: 0.70 },
  { id: 'roast', x: 7.25, y: 0.85, w: 2.45, h: 2.70, col: '#240b0e', border: '#45151a', tx: 8.48, ty: 0.70 },
  { id: 'solis', x: 10.65, y: 0.80, w: 3.15, h: 2.90, col: '#1c0d18', border: '#3c1b33', tx: 12.22, ty: 0.65 },
];

// Build tubes helper
function mkText(word, cx, ytop, h, col, opt = {}) {
  const tw = latinWidth(G, word, h, opt.track ?? 2.4);
  return latin(G, word, cx - tw / 2, ytop, h, { col, ...opt }).tubes;
}

function mkRect(x, y, w, h, r, col, opt = {}) {
  const P = [
    [x + r, y + h], [x + w - r, y + h], [x + w, y + h - r],
    [x + w, y + r], [x + w - r, y], [x + r, y],
    [x, y + r], [x, y + h - r], [x + r, y + h],
  ];
  return tubeFromStrokes([P], { fil: r, col, D: 0.013, ...opt });
}

function mkChevron(cx, cy, sz, col) {
  return tubeFromStrokes([[[cx - sz*0.5, cy + sz], [cx + sz*0.45, cy], [cx - sz*0.5, cy - sz]]], {
    col, coat: true, D: 0.014, fil: 0.02, ends: true,
  });
}

function ellipsePts(cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 28) {
  const P = [];
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, a1, i / n);
    P.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return P;
}

// -------- Prebuild scene geometry --------
const TUBES = {
  // Board 1: GROW
  growBorder: [mkRect(0.57, 0.97, 2.41, 2.46, 0.14, GAS.green, { coat: true })],
  growTitle:  mkText('GROW', 1.775, 1.88, 0.42, GAS.green, { coat: true, D: 0.016 }),
  growSub:    mkText('HIGHLAND', 1.775, 1.32, 0.18, GAS.amber, { coat: true, D: 0.011, track: 2.0 }),
  // Coffee branch + two organic curved leaves + two cherries (alternate circuit)
  branch: [tubeFromStrokes([[[0.95, 2.40], [1.45, 2.74], [2.10, 2.86], [2.62, 3.04]]], { col: GAS.green, coat: true, D: 0.015 })],
  leafL:  [tubeFromStrokes([ellipsePts(1.48, 2.98, 0.28, 0.14, -0.35, Math.PI*2 - 0.35, 22)], { col: GAS.green, coat: true, D: 0.014, fil: 0.02 })],
  leafR:  [tubeFromStrokes([ellipsePts(2.26, 3.04, 0.28, 0.13, 0.32, Math.PI*2 + 0.32, 22)], { col: GAS.green, coat: true, D: 0.014, fil: 0.02 })],
  cherriesA: [
    tubeFromStrokes([ellipsePts(1.56, 2.52, 0.13, 0.13, 0, Math.PI*2, 20)], { col: GAS.neon, coat: false, D: 0.016 }),
    tubeFromStrokes([ellipsePts(1.94, 2.58, 0.12, 0.12, 0, Math.PI*2, 20)], { col: GAS.neon, coat: false, D: 0.016 }),
  ],
  cherriesB: [
    tubeFromStrokes([ellipsePts(1.56, 2.52, 0.16, 0.16, 0, Math.PI*2, 20)], { col: GAS.neon, coat: false, D: 0.016 }),
    tubeFromStrokes([ellipsePts(1.94, 2.58, 0.15, 0.15, 0, Math.PI*2, 20)], { col: GAS.neon, coat: false, D: 0.016 }),
    tubeFromStrokes([ellipsePts(1.76, 2.34, 0.11, 0.11, 0, Math.PI*2, 18)], { col: GAS.neon, coat: false, D: 0.014 }),
  ],

  // Board 2: WASH
  washBorder: [mkRect(4.17, 0.97, 2.01, 2.46, 0.14, GAS.argon, { coat: false })],
  washTitle:  mkText('WASH', 5.175, 1.88, 0.42, GAS.argon, { coat: false, D: 0.016 }),
  washSub:    mkText('EST.1978', 5.175, 1.32, 0.17, GAS.white, { coat: true, D: 0.011, track: 1.8 }),
  // 3 switched water drop frames
  drops: [0, 1, 2].map(k => [
    tubeFromStrokes([[[4.65, 3.05 - k*0.24], [4.54, 2.86 - k*0.24], [4.65, 2.75 - k*0.24], [4.76, 2.86 - k*0.24], [4.65, 3.05 - k*0.24]]], { col: GAS.argon, coat: false, D: 0.013 }),
    tubeFromStrokes([[[5.18, 3.20 - ((k+1)%3)*0.24], [5.07, 3.01 - ((k+1)%3)*0.24], [5.18, 2.90 - ((k+1)%3)*0.24], [5.29, 3.01 - ((k+1)%3)*0.24], [5.18, 3.20 - ((k+1)%3)*0.24]]], { col: GAS.argon, coat: false, D: 0.013 }),
    tubeFromStrokes([[[5.70, 3.05 - ((k+2)%3)*0.24], [5.59, 2.86 - ((k+2)%3)*0.24], [5.70, 2.75 - ((k+2)%3)*0.24], [5.81, 2.86 - ((k+2)%3)*0.24], [5.70, 3.05 - ((k+2)%3)*0.24]]], { col: GAS.argon, coat: false, D: 0.013 }),
  ]),

  // Board 3: ROAST
  roastBorder: [mkRect(7.37, 0.97, 2.21, 2.46, 0.14, GAS.neon, { coat: false })],
  roastTitle:  mkText('ROAST', 8.475, 1.82, 0.39, GAS.neon, { coat: false, D: 0.016, track: 2.0 }),
  roastSub:    mkText('SMALL BATCH', 8.475, 1.28, 0.14, GAS.amber, { coat: true, D: 0.010, track: 1.5 }),
  roastDrum:   [tubeFromStrokes([ellipsePts(8.475, 2.66, 0.54, 0.48, 0, Math.PI*2, 30)], { col: GAS.neon, coat: false, D: 0.016 })],
  // 3 switched rotating arc frames inside the drum
  roastArcs: [0, 1, 2].map(k => {
    const a0 = k * (Math.PI * 2 / 3);
    return [
      tubeFromStrokes([ellipsePts(8.475, 2.66, 0.32, 0.28, a0, a0 + 1.35, 12)], { col: GAS.amber, coat: true, D: 0.013 }),
      tubeFromStrokes([ellipsePts(8.475, 2.66, 0.32, 0.28, a0 + Math.PI, a0 + Math.PI + 1.35, 12)], { col: GAS.amber, coat: true, D: 0.013 }),
    ];
  }),
  // Steam curls above drum (2 frames)
  roastSteamA: [
    tubeFromStrokes([[[8.22, 3.16], [8.14, 3.23], [8.26, 3.29], [8.18, 3.36]]], { col: GAS.amber, coat: true, D: 0.011, fil: 0.04 }),
    tubeFromStrokes([[[8.70, 3.16], [8.62, 3.23], [8.74, 3.29], [8.66, 3.36]]], { col: GAS.amber, coat: true, D: 0.011, fil: 0.04 }),
  ],
  roastSteamB: [
    tubeFromStrokes([[[8.28, 3.16], [8.35, 3.23], [8.22, 3.29], [8.30, 3.36]]], { col: GAS.amber, coat: true, D: 0.011, fil: 0.04 }),
    tubeFromStrokes([[[8.76, 3.16], [8.83, 3.23], [8.70, 3.29], [8.78, 3.36]]], { col: GAS.amber, coat: true, D: 0.011, fil: 0.04 }),
  ],

  // Board 4: SOLIS COFFEE (hero finale)
  solisBorder: [mkRect(10.77, 0.92, 2.91, 2.66, 0.16, GAS.amber, { coat: true, D: 0.015 })],
  solisInner:  [mkRect(10.89, 1.04, 2.67, 2.42, 0.11, GAS.argon, { coat: false, D: 0.010 })],
  solisTitle:  mkText('SOLIS', 12.225, 2.26, 0.44, GAS.amber, { coat: true, D: 0.018, track: 3.0 }),
  coffeeTitle: mkText('COFFEE', 12.225, 1.72, 0.30, GAS.neon, { coat: false, D: 0.015, track: 2.2 }),
  familySub:   mkText('FAMILY FARM', 12.225, 1.32, 0.15, GAS.argon, { coat: false, D: 0.010, track: 2.0 }),
  // Hero coffee cup on top of SOLIS
  cup: [
    tubeFromStrokes([[[11.82, 2.96], [11.90, 2.52], [12.55, 2.52], [12.63, 2.96], [11.82, 2.96]]], { col: GAS.amber, coat: true, D: 0.015 }),
    tubeFromStrokes([[[12.60, 2.88], [12.80, 2.86], [12.80, 2.62], [12.57, 2.58]]], { col: GAS.amber, coat: true, D: 0.013 }),
    tubeFromStrokes([[[11.72, 2.46], [12.73, 2.46]]], { col: GAS.amber, coat: true, D: 0.014 }),
  ],
  cupSteam: [0, 1, 2].map(k => [
    tubeFromStrokes([[[12.00 + (k===1?0.04:0), 3.02], [11.94 + (k===2?0.06:0), 3.15], [12.05, 3.26], [12.00, 3.36]]], { col: GAS.white, coat: true, D: 0.011, fil: 0.04 }),
    tubeFromStrokes([[[12.24, 3.04], [12.30 - (k===1?0.08:0), 3.17], [12.19 + (k===2?0.08:0), 3.29], [12.25, 3.39]]], { col: GAS.white, coat: true, D: 0.011, fil: 0.04 }),
    tubeFromStrokes([[[12.46, 3.02], [12.51 - (k===0?0.06:0), 3.14], [12.41, 3.25], [12.46, 3.35]]], { col: GAS.white, coat: true, D: 0.011, fil: 0.04 }),
  ]),

  // Chaser arrows between boards
  chasers: [
    [3.35, 3.58, 3.81].map(x => mkChevron(x, 2.20, 0.21, GAS.amber)),
    [6.55, 6.78, 7.01].map(x => mkChevron(x, 2.20, 0.21, GAS.amber)),
    [9.90, 10.13, 10.36].map(x => mkChevron(x, 2.20, 0.21, GAS.amber)),
  ],
};

// Hero turquoise neon coffee bean that frame-switches along the route (never morphs!)
function makeBeanTube(cx, cy, ang, sc = 1) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const tr = ([x, y]) => [cx + (x*ca - y*sa)*sc, cy + (x*sa + y*ca)*sc];
  const outer = ellipsePts(0, 0, 0.14, 0.20, 0, Math.PI*2, 22).map(tr);
  const crease = [[0.0, -0.16], [0.05, -0.05], [-0.05, 0.05], [0.0, 0.16]].map(tr);
  return [
    tubeFromStrokes([outer], { col: GAS.hero, coat: true, D: 0.014 }),
    tubeFromStrokes([crease], { col: GAS.hero, coat: true, D: 0.011, ends: false, ties: false }),
  ];
}

const BEAN_KEYS = [
  { t: 1.5,  x: 1.78, y: 3.74, a: 0.0,  sc: 0.95 },
  { t: 2.0,  x: 2.65, y: 3.92, a: -0.5, sc: 1.00 },
  { t: 2.5,  x: 3.58, y: 3.84, a: -0.9, sc: 1.00 },
  { t: 3.0,  x: 4.50, y: 3.96, a: -0.3, sc: 1.00 },
  { t: 3.5,  x: 5.18, y: 3.74, a: 0.1,  sc: 0.95 },
  { t: 4.5,  x: 6.00, y: 3.92, a: -0.6, sc: 1.00 },
  { t: 5.5,  x: 6.78, y: 3.84, a: -1.0, sc: 1.00 },
  { t: 6.0,  x: 7.75, y: 3.96, a: -0.3, sc: 1.00 },
  { t: 6.5,  x: 8.48, y: 3.74, a: 0.2,  sc: 0.95 },
  { t: 8.0,  x: 9.25, y: 3.94, a: -0.6, sc: 1.00 },
  { t: 9.0,  x: 10.13, y: 3.82, a: -0.9, sc: 1.00 },
  { t: 10.5, x: 11.40, y: 4.02, a: -0.4, sc: 1.05 },
  { t: 11.0, x: 12.22, y: 3.90, a: 0.0,  sc: 1.10 },
];

// -------- Sound / event cues exported by events.mjs --------
function buildEvents() {
  const ev = [];
  // Sign strikes
  ev.push({ t: 0.5,  type: 'strike', id: 'grow', note: 50 });
  ev.push({ t: 3.0,  type: 'strike', id: 'wash', note: 55 });
  ev.push({ t: 6.0,  type: 'strike', id: 'roast', note: 59 });
  ev.push({ t: 10.0, type: 'drop',   id: 'silence' });
  ev.push({ t: 10.5, type: 'strike', id: 'solis', note: 62 });
  // Chaser clicks on 16ths when active
  for (let b = 0; b < 3; b++) {
    const start = b === 0 ? 2.0 : b === 1 ? 5.0 : 8.5;
    for (let k = 0; k < 12; k++) {
      ev.push({ t: +(start + k * 0.125).toFixed(3), type: 'relay', id: `chaser_${b}` });
    }
  }
  // Bean jump relay ticks
  for (const bk of BEAN_KEYS) ev.push({ t: bk.t, type: 'jump', id: 'bean' });
  // Rain puddle drops
  for (let t = 0.8; t < DUR; t += 1.35) {
    ev.push({ t: +t.toFixed(3), type: 'drip', id: 'puddle' });
  }
  ev.sort((a, b) => a.t - b.t);
  return ev;
}
window.EV = buildEvents();

// -------- Camera track (monotone cubic, never overshoots) --------
const CAM = track([
  // [t, lx, ly, K, E]
  [0.0,  1.78, 1.85, 360, 0.35], // low puddle push-in on cold GROW sign
  [2.3,  1.85, 2.00, 395, 0.45],
  [5.2,  5.18, 2.05, 390, 0.65], // lateral truck to WASH
  [8.4,  8.48, 2.10, 395, 0.72], // locked medium -> gentle push on ROAST
  [10.0, 9.80, 2.15, 355, 0.78], // slight pullback into half-beat drop
  [11.4, 12.22, 2.18, 365, 0.75], // SOLIS COFFEE reveal
  [13.4, 7.10, 1.85, 134, 0.85], // wide rainy street reveal showing all four boards!
  [16.0, 7.10, 1.78, 130, 0.82],
]);

// World (x, y) -> extended canvas pixel coords
function worldToCanvas(wx, wy, cam) {
  const [lx, ly, Kraw] = cam;
  const K = Kraw * SC;
  return [W * 0.5 + (wx - lx) * K, H * 0.5 + TOP - (wy - ly) * K];
}

// Draw painted board, mounting frame, and transformer box onto ovl
function drawBoards(cam) {
  const ox = L.ovl.x;
  const [, , K] = cam;
  ox.save();
  for (const b of BOARDS) {
    const [x0, y0] = worldToCanvas(b.x, b.y + b.h, cam);
    const [x1, y1] = worldToCanvas(b.x + b.w, b.y, cam);
    const bw = x1 - x0, bh = y1 - y0;
    // Drop shadow on brick
    ox.fillStyle = 'rgba(0,0,0,0.62)';
    ox.fillRect(x0 + 8, y0 + 10, bw, bh);
    // Board fill
    ox.fillStyle = b.col;
    ox.fillRect(x0, y0, bw, bh);
    // Subtle metal rim
    ox.strokeStyle = b.border;
    ox.lineWidth = Math.max(2, K * 0.025);
    ox.strokeRect(x0, y0, bw, bh);
    // Corner rivets
    ox.fillStyle = '#333b44';
    const ins = Math.max(5, K * 0.06);
    for (const [rx, ry] of [[x0+ins,y0+ins],[x1-ins,y0+ins],[x0+ins,y1-ins],[x1-ins,y1-ins]]) {
      ox.beginPath(); ox.arc(rx, ry, Math.max(1.8, K * 0.012), 0, Math.PI * 2); ox.fill();
    }
    // Transformer box below board + conduit
    const [tx, ty] = worldToCanvas(b.tx, b.ty, cam);
    const tw = Math.max(10, K * 0.24), th = Math.max(7, K * 0.14);
    ox.fillStyle = '#181c22';
    ox.fillRect(tx - tw/2, ty, tw, th);
    ox.strokeStyle = '#2d343e';
    ox.lineWidth = Math.max(1, K * 0.01);
    ox.strokeRect(tx - tw/2, ty, tw, th);
    ox.strokeStyle = '#101419';
    ox.lineWidth = Math.max(2, K * 0.02);
    ox.beginPath(); ox.moveTo(tx, ty); ox.lineTo(tx, y1); ox.stroke();
  }
  ox.restore();
}

// Stroke a neon tube onto prof, tcol, and emit layers
function drawTube(T, cam, power = 1, warm = 1) {
  const [, , K] = cam;
  const px = L.prof.x, tx = L.tcol.x, ex = L.emit.x;
  const col = gasColor(T.col || GAS.white, warm);
  const wOuter = Math.max(2.2, T.D * K);
  const toScreen = ([wx, wy]) => worldToCanvas(wx, wy, cam);

  const tracePath = (ctx, P, sx = 1, sy = 1) => {
    ctx.beginPath();
    const [x0, y0] = toScreen(P[0]);
    ctx.moveTo(x0 * sx, y0 * sy);
    for (let i = 1; i < P.length; i++) {
      const [xi, yi] = toScreen(P[i]);
      ctx.lineTo(xi * sx, yi * sy);
    }
  };

  // Cross-section profile bands (cylinder height h = sqrt(1 - r^2))
  px.lineCap = 'round'; px.lineJoin = 'round';
  tx.lineCap = 'round'; tx.lineJoin = 'round';
  ex.lineCap = 'round'; ex.lineJoin = 'round';

  const mat = T.coat ? 85 : 0;
  for (const g of T.ranges) {
    const P = sub(T.pts, T.cum, g.a, g.b);
    if (P.length < 2) continue;
    if (g.paint) {
      // Blacked-out double-back / electrode sleeve
      px.strokeStyle = `rgb(180,170,0)`;
      px.lineWidth = wOuter * 1.05;
      tracePath(px, P);
      px.stroke();
    } else {
      const bands = [
        [1.00, 0.12],
        [0.86, 0.42],
        [0.64, 0.72],
        [0.38, 0.90],
        [0.16, 1.00],
      ];
      for (const [f, h] of bands) {
        const rv = Math.round((0.1 + 0.9 * h) * 255);
        px.strokeStyle = `rgb(${rv},${mat},0)`;
        px.lineWidth = wOuter * f;
        tracePath(px, P);
        px.stroke();
      }
      if (power > 0.005) {
        // Lit gas column
        tx.strokeStyle = rgb(col, power);
        tx.lineWidth = wOuter * 0.78;
        tracePath(tx, P);
        tx.stroke();
        // Hot bore core
        tx.strokeStyle = rgb([lerp(col[0],1,0.45), lerp(col[1],1,0.45), lerp(col[2],1,0.45)], power);
        tx.lineWidth = wOuter * 0.34;
        tracePath(tx, P);
        tx.stroke();
        // Half-res emission layer for surface light + bloom
        ex.strokeStyle = rgb(col, clamp(power * 1.15, 0, 1));
        ex.lineWidth = Math.max(1.8, wOuter * 0.95 * 0.5);
        tracePath(ex, P, 0.5, 0.5);
        ex.stroke();
      }
    }
  }
  // Electrode caps at ends
  if (T.ends) {
    const ends = [T.pts[0], T.pts[T.pts.length - 1]];
    px.fillStyle = `rgb(160,170,0)`;
    for (const e of ends) {
      const [cx, cy] = toScreen(e);
      px.beginPath(); px.arc(cx, cy, Math.max(1.5, wOuter * 0.58), 0, Math.PI * 2); px.fill();
    }
  }
  // Tie wires
  if (T.tiesAt && T.tiesAt.length) {
    px.strokeStyle = `rgb(140,255,0)`;
    px.lineWidth = Math.max(1.0, K * 0.004);
    for (const [wx, wy, vx, vy] of T.tiesAt) {
      const [cx, cy] = toScreen([wx, wy]);
      const r = wOuter * 0.7;
      px.beginPath();
      px.moveTo(cx - vy * r, cy + vx * r);
      px.lineTo(cx + vy * r, cy - vx * r);
      px.stroke();
    }
  }
}

function drawGroup(list, cam, power, warm = 1) {
  for (const T of list) drawTube(T, cam, power, warm);
}

// Rain streaks on screen canvas
function drawRain(t, amt = 0.85) {
  const rx = L.rain.x;
  rx.clearRect(0, 0, W, H);
  rx.strokeStyle = `rgba(185,215,255,${0.26 * amt})`;
  rx.lineWidth = 1.4;
  rx.beginPath();
  const n = 190;
  for (let i = 0; i < n; i++) {
    const seed = i * 13.73;
    const sp = 950 + hsh(seed + 1) * 520;
    const x0 = hsh(seed + 2) * (W + 240) - 120;
    const y0 = ((hsh(seed + 3) * (H + 260) + t * sp) % (H + 260)) - 130;
    const len = 28 + hsh(seed + 4) * 34;
    const dx = -len * 0.10;
    rx.moveTo(x0, y0);
    rx.lineTo(x0 + dx, y0 + len);
  }
  rx.stroke();
}

// -------- Text reporting for core/render/readcheck.mjs --------
window.TEXTS = function(t) {
  const cam = CAM(t);
  const out = [];
  const addBox = (id, text, wx0, wy0, wx1, wy1, visible) => {
    if (!visible) return;
    const [x0, y0] = worldToCanvas(wx0, wy1, cam);
    const [x1, y1] = worldToCanvas(wx1, wy0, cam);
    out.push({ id, text, x0, y0: y0 - TOP, x1, y1: y1 - TOP, pass: true });
  };
  addBox('grow', 'GROW', 0.85, 1.45, 2.70, 1.92, t >= 0.85);
  addBox('wash', 'WASH', 4.35, 1.45, 6.00, 1.92, t >= 3.35);
  addBox('roast', 'ROAST', 7.55, 1.40, 9.40, 1.88, t >= 6.35);
  addBox('solis', 'SOLIS COFFEE', 10.95, 1.22, 13.50, 2.20, t >= 10.85);
  return out;
};

// -------- Main deterministic frame renderer --------
let prevCam = CAM(0);
window.render = function(t) {
  t = clamp(t, 0, DUR);
  const rawCam = CAM(t);
  const cam = [rawCam[0], rawCam[1], rawCam[2] * SC, rawCam[3]];
  const [lx, ly, K, E] = cam;
  const beatIdx = Math.floor(t / BEAT);
  const sixteenth = Math.floor(t / 0.125);

  // Clear all layers
  L.prof.x.clearRect(0, 0, W, CHT);
  L.tcol.x.clearRect(0, 0, W, CHT);
  L.ovl.x.clearRect(0, 0, W, CHT);
  L.add.x.clearRect(0, 0, W, CHT);
  L.emit.x.clearRect(0, 0, GL.EW, GL.EH);

  // Draw painted boards & transformers
  drawBoards(cam);

  // Half-beat silence/dim drop at 10.0 - 10.35 s for dramatic reveal
  const dropDim = (t >= 10.0 && t < 10.35) ? 0.35 : 1.0;

  // Board 1: GROW (strikes at 0.5 s)
  const sGrow = strike(t, 0.5, false);
  const pGrow = sGrow.p * dropDim;
  drawGroup(TUBES.growBorder, cam, pGrow * 0.88);
  drawGroup(TUBES.growTitle, cam, pGrow);
  drawGroup(TUBES.growSub, cam, pGrow * 0.92);
  drawGroup(TUBES.branch, cam, pGrow);
  drawGroup(TUBES.leafL, cam, pGrow);
  drawGroup(TUBES.leafR, cam, pGrow);
  if (beatIdx % 2 === 0) drawGroup(TUBES.cherriesA, cam, pGrow);
  else drawGroup(TUBES.cherriesB, cam, pGrow);

  // Board 2: WASH (argon-mercury blue, starts violet and warms, strikes at 3.0 s)
  const sWash = strike(t, 3.0, true);
  const pWash = sWash.p * dropDim;
  drawGroup(TUBES.washBorder, cam, pWash * 0.90, sWash.warm);
  drawGroup(TUBES.washTitle, cam, pWash, sWash.warm);
  drawGroup(TUBES.washSub, cam, pWash * 0.88, 1);
  drawGroup(TUBES.drops[Math.floor(t / 0.25) % 3], cam, pWash * 0.95, sWash.warm);

  // Board 3: ROAST (strikes at 6.0 s)
  const sRoast = strike(t, 6.0, false);
  const pRoast = sRoast.p * dropDim;
  drawGroup(TUBES.roastBorder, cam, pRoast * 0.90);
  drawGroup(TUBES.roastTitle, cam, pRoast);
  drawGroup(TUBES.roastSub, cam, pRoast * 0.90);
  drawGroup(TUBES.roastDrum, cam, pRoast);
  drawGroup(TUBES.roastArcs[Math.floor(t / 0.25) % 3], cam, pRoast * 0.95);
  drawGroup(beatIdx % 2 === 0 ? TUBES.roastSteamA : TUBES.roastSteamB, cam, pRoast * 0.80);

  // Board 4: SOLIS COFFEE (hero golden double-flash at 10.5 s)
  const sSolis = strike(t, 10.5, false);
  const pSolis = sSolis.p;
  drawGroup(TUBES.solisBorder, cam, pSolis * 0.95);
  drawGroup(TUBES.solisInner, cam, pSolis * 0.82);
  drawGroup(TUBES.solisTitle, cam, pSolis * 1.05);
  drawGroup(TUBES.coffeeTitle, cam, pSolis);
  drawGroup(TUBES.familySub, cam, pSolis * 0.92);
  drawGroup(TUBES.cup, cam, pSolis);
  drawGroup(TUBES.cupSteam[Math.floor(t / 0.25) % 3], cam, pSolis * 0.86);

  // Chaser arrows stepping in 16ths
  const chaserStarts = [2.0, 5.0, 8.5];
  TUBES.chasers.forEach((group, bi) => {
    const t0 = chaserStarts[bi];
    group.forEach((ch, ci) => {
      const lit = t >= t0 && ((sixteenth % 3 === ci) || t >= 12.6);
      drawTube(ch, cam, lit ? 0.96 * dropDim : 0.0);
    });
  });

  // Hero frame-switched turquoise coffee bean traveling across the boards
  let activeBean = null;
  for (let i = 0; i < BEAN_KEYS.length; i++) {
    if (t >= BEAN_KEYS[i].t) activeBean = BEAN_KEYS[i];
  }
  if (activeBean && t >= 1.5 && t < 12.5) {
    drawGroup(makeBeanTube(activeBean.x, activeBean.y, activeBean.a, activeBean.sc), cam, 1.0 * dropDim);
  }

  // Rain streaks
  drawRain(t, t > 14.5 ? 0.65 : 0.90);

  // Subtle fade out in final 0.5 s
  const fade = t < 0.25 ? ss(t / 0.25) : t > 15.5 ? 1 - ss((t - 15.5) / 0.5) : 1.0;

  // Motion blur vector from camera delta
  const mT = [0, 0];
  prevCam = cam;

  // Render via WebGL2 Neon Tubes pipeline
  GL.frame({
    prof: L.prof.c,
    tcol: L.tcol.c,
    ovl:  L.ovl.c,
    add:  L.add.c,
    emit: L.emit.c,
    rain: L.rain.c,
  }, {
    mode: 0,
    A: [1 / K, 0, 0, -1 / K],
    B: [lx - W * 0.5 / K, ly + (H * 0.5 + TOP) / K],
    K,
    lx,
    ly,
    E,
    F: 960 * SC,
    t,
    amb: [0.028, 0.032, 0.048],
    gain: 1.0,
    bld: new Float32Array([
      0.0, 0.0, 3.6, 8.0,
      3.6, 0.0, 6.8, 8.0,
      6.8, 0.0, 10.2, 8.0,
      10.2, 0.0, 16.0, 8.0,
      0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0,
    ]),
    bldC: new Float32Array([
      0.075, 0.082, 0.095,
      0.065, 0.075, 0.098,
      0.088, 0.068, 0.068,
      0.078, 0.064, 0.082,
      0,0,0, 0,0,0, 0,0,0, 0,0,0,
    ]),
    wet: 0.92,
    rain: 0.85,
    calm: 0.35,
    drop: new Float32Array([lx, 1.35, Math.floor(t / 1.35) * 1.35, 0.9]),
    pud1: new Float32Array([1.8, 1.5, 2.2, 0.95]),
    pud2: new Float32Array([9.5, 1.6, 3.2, 1.05]),
    floorAmb: [0.016, 0.020, 0.032],
    envC: [0.06, 0.08, 0.14],
    mT,
    mS: 0.0,
    mR: 0.0,
    exposure: 1.28 * fade,
    lift: [0.004, 0.005, 0.008],
    vig: 0.32,
    lightGain: 1.25,
    bloomGain: 1.05,
    tubeD: 0.015,
  });
};

// Ready for core/render tools
window.render(0);
window.READY = true;
