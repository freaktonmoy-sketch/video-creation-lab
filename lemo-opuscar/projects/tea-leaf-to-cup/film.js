// Two Leaves and a Bud — Tea: Leaf to Cup
// Isometric Infographic style (1920x1080, 24 fps, 30.0 s, 112 BPM)
// Built on lemo-opuscar's dependency-free Canvas 2D Iso engine (engine.js).
import {
  Iso, C30, S30, TAU, clamp, lerp, seg, ss, eo, eio, back, hash,
  tri, mix, hex, rgb, css, FONT, haloText, pin, inset, ring, cutLine, hatch,
  iconGrid, person, shape,
} from './engine.js';

const W = 1920, H = 1080;
const DUR = 30.0;
const BPM = 112, BEAT = 60 / BPM; // ~0.5357 s per beat

window.DUR = DUR;

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const iso = new Iso(ctx, W, H);

// ---- Colour Palette (STYLE.md §3: 1 pale ground, 6 semantic hues, 1 ink) ----
const BG = '#F3EFE6';
const PAPER = '#FBF7EE';
const INK = '#26202E';
const DOT = '#DCD4C4';

const C = {
  leaf:      tri('#4F9D69', 0.22, 0.24), // Subject hue (reserved): fresh tea
  leafDeep:  tri('#3D7D53', 0.18, 0.22), // Shaded tea terraces
  leafOlive: tri('#8F8B49', 0.20, 0.22), // Transitioning oxidation leaf
  bamboo:    tri('#C99A5B', 0.22, 0.24), // Baskets, troughs, wood frames
  amber:     tri('#C46A34', 0.22, 0.24), // Oxidized copper-amber / brewed tea
  amberLite: tri('#D98B4E', 0.24, 0.18), // Warm liquid glow
  water:     tri('#5A93B5', 0.24, 0.22), // Water, airflow, kettle, 90°C
  plate:     tri('#EAE4D6', 0.16, 0.14), // Station plates & porcelain
  porcelain: tri('#F7F3EA', 0.14, 0.16), // Teapot & cup body
  steel:     tri('#55515E', 0.22, 0.24), // Machines, conveyors, tins
  hearth:    tri('#E3923C', 0.24, 0.15), // Kiln heat indicator
  soil:      tri('#7E634D', 0.16, 0.24), // Plinth topsoil
  clay:      tri('#AD8362', 0.16, 0.24), // Plinth clay band
  slate:     tri('#5E6573', 0.18, 0.24), // Plinth bedrock
  boardTop:  tri('#E7DFCE', 0.15, 0.14), // Plinth ground surface
  grassTop:  tri('#A9C28E', 0.16, 0.16), // Soft hillside skirt
};

// Monotone cubic interpolation for smooth non-overshooting camera moves
function monotone(keys) {
  const n = keys.length, xs = keys.map(k => k[0]), ys = keys.map(k => k[1]);
  const d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 1; i < n - 1; i++) {
    m[i] = d[i - 1] * d[i] <= 0 ? 0 :
      3 * (d[i - 1] + d[i]) / ((2 * d[i] + d[i - 1]) / d[i - 1] + (d[i] + 2 * d[i - 1]) / d[i]);
  }
  return t => {
    if (t <= xs[0]) return ys[0];
    if (t >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (t > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], s = (t - xs[i]) / h, s2 = s * s, s3 = s2 * s;
    return (2*s3 - 3*s2 + 1)*ys[i] + (s3 - 2*s2 + s)*h*m[i] + (-2*s3 + 3*s2)*ys[i + 1] + (s3 - s2)*h*m[i + 1];
  };
}

// Log-interpolated zoom camera (STYLE.md §6: projection never breaks)
const CAM_KEYS = [
  // [t, x, y, z, k]
  [0.0,   -2,   -2,  6,  4.8],  // Wide opening: full floating plinth + extruded title
  [2.6,  -12,  -12,  6,  5.6],  // Gentle anticipation drift
  [4.0,  -43,  -43, 12, 13.8],  // 01 PLUCK: close on terraced hill & pickers
  [7.0,  -42,  -40, 13, 15.2],  // Slight push for focus+context tracked shoot
  [8.4,   34,  -40,  7, 13.4],  // 02 WITHER: wooden trough cutaway hall
  [11.8,  34,  -38,  7, 13.8],  // Hold while cutaway opens & air ripples
  [13.4,  28,   11,  4, 13.6],  // 03 ROLL & OXIDIZE: brass roller + trays
  [16.6,  27,   12,  4, 14.2],  // Hold as color turns green -> amber
  [18.2, -34,   17,  5, 13.0],  // 04 FIRE & SORT: copper dryer + Isotype math
  [21.6, -34,   18,  5, 13.4],  // Hold for 100g -> 22g icon math
  [23.2,   2,   53,  4, 14.8],  // 05 STEEP: porcelain teapot, cup & inset
  [26.2,   3,   54,  4, 15.2],  // Hold as tea turns amber & leaf uncurls
  [27.8,   0,    4,  5,  4.85], // Fast log pull-out to complete poster
  [30.0,   0,    4,  5,  4.85], // Clean reading hold
];
const camX = monotone(CAM_KEYS.map(k => [k[0], k[1]]));
const camY = monotone(CAM_KEYS.map(k => [k[0], k[2]]));
const camZ = monotone(CAM_KEYS.map(k => [k[0], k[3]]));
const camLK = monotone(CAM_KEYS.map(k => [k[0], Math.log(k[4])]));
const getCam = t => ({ x: camX(t), y: camY(t), z: camZ(t), k: Math.exp(camLK(t)) });

// ---- Route polyline across the serpentine 5-station board ----
const ROUTE = [
  [-28, -28, 0.3],
  [-18, -42, 0.3],
  [ 14, -42, 0.3], // -> 02 WITHER
  [ 34, -22, 0.3],
  [ 30,  -6, 0.3], // -> 03 ROLL & OXIDIZE
  [  8,  14, 0.3],
  [-16,  16, 0.3], // -> 04 FIRE & SORT
  [-30,  36, 0.3],
  [-12,  52, 0.3], // -> 05 STEEP
];

// ---- Subtitles (Map-label cards at bottom centre, STYLE.md §4) ----
const SUBS = [
  { t0: 0.4,  t1: 3.1,  chip: '#4F9D69', text: 'From highland leaf to hot cup — 5 steps.' },
  { t0: 3.7,  t1: 7.4,  chip: '#4F9D69', text: 'Only the top two leaves and a bud are plucked.' },
  { t0: 8.1,  t1: 12.1, chip: '#5A93B5', text: 'Warm air dries fresh leaves until soft and pliable.' },
  { t0: 12.9, t1: 16.9, chip: '#C46A34', text: 'Rolling frees enzymes so leaves turn copper-amber.' },
  { t0: 17.7, t1: 22.1, chip: '#55515E', text: 'Firing locks aroma: 100 g fresh yields 22 g dry.' },
  { t0: 22.9, t1: 26.6, chip: '#C46A34', text: 'At 90°C, the rolled leaf opens and infuses the cup.' },
  { t0: 27.4, t1: 29.8, chip: '#4F9D69', text: 'Five steps, one hillside, one warm cup.' },
];

// ---- Sound / cue events exported by core/render/events.mjs ----
function buildEvents() {
  const ev = [];
  // Title pop
  ev.push({ t: 0.35, type: 'chime', id: 'title', note: 62 });
  // Pluck snaps (12 fps pickers)
  for (let i = 0; i < 6; i++) ev.push({ t: +(3.9 + i * 0.54).toFixed(3), type: 'snap', id: 'pluck' });
  // Wither cutaway open + air bed
  ev.push({ t: 8.35, type: 'cut', id: 'wither_cut' });
  ev.push({ t: 8.70, type: 'whoosh', id: 'wither_air' });
  // Roller rhythm
  for (let i = 0; i < 7; i++) ev.push({ t: +(13.3 + i * 0.48).toFixed(3), type: 'roll', id: 'roller' });
  // Fire & Sort tin clinks + Isotype pips (10 pips representing 100g -> 22g)
  for (let i = 0; i < 10; i++) ev.push({ t: +(18.6 + i * 0.16).toFixed(3), type: 'pip', id: 'iso_pip', idx: i });
  ev.push({ t: 20.6, type: 'tin', id: 'tin_close' });
  ev.push({ t: 21.1, type: 'tin', id: 'tin_close2' });
  // Steep pour + porcelain plink + inset pop
  ev.push({ t: 23.4, type: 'pour', id: 'kettle_pour' });
  ev.push({ t: 24.4, type: 'pop', id: 'inset_open' });
  ev.push({ t: 25.5, type: 'plink', id: 'cup_plink' });
  // Final pull-out station arpeggio
  [62, 66, 69, 71, 74].forEach((n, i) => {
    ev.push({ t: +(27.4 + i * 0.22).toFixed(3), type: 'chime', id: `fin_${i}`, note: n });
  });
  ev.sort((a, b) => a.t - b.t);
  return ev;
}
window.EV = buildEvents();

// ---- Helper: draw a station plate with dashed ink border on ground ----
function drawPlate(x, y, w, d, z = 0.08, pad = 2) {
  iso.flat([[x - pad, y - pad], [x + w + pad, y - pad], [x + w + pad, y + d + pad], [x - pad, y + d + pad]], z, PAPER, { bias: -4 });
  iso.line3([
    [x - pad, y - pad, z + 0.05],
    [x + w + pad, y - pad, z + 0.05],
    [x + w + pad, y + d + pad, z + 0.05],
    [x - pad, y + d + pad, z + 0.05],
    [x - pad, y - pad, z + 0.05],
  ], INK, 2, { dash: [8, 6], layer: 0, bias: -2 });
}

// ---- Helper: draw dashed route line progressively ----
function drawRoute(progress) {
  if (progress <= 0) return;
  let total = 0;
  const lens = [];
  for (let i = 1; i < ROUTE.length; i++) {
    const a = ROUTE[i - 1], b = ROUTE[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    lens.push(l); total += l;
  }
  let rem = total * clamp(progress);
  const pts = [ROUTE[0]];
  for (let i = 1; i < ROUTE.length && rem > 0; i++) {
    const a = ROUTE[i - 1], b = ROUTE[i], l = lens[i - 1];
    const f = Math.min(1, rem / l);
    pts.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f), a[2]]);
    rem -= l;
  }
  if (pts.length >= 2) {
    iso.line3(pts, INK, 2.8, { dash: [10, 7], layer: 0, bias: 2 });
  }
}

// ---- Background: pale paper + subtle isometric dot lattice ----
function drawBackground(cam) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  // Subtle isometric dot lattice tied lightly to screen
  const sp = 56;
  ctx.fillStyle = DOT;
  const ox = ((-cam.x * cam.k * 0.12) % sp + sp) % sp;
  const oy = ((-cam.y * cam.k * 0.12) % sp + sp) % sp;
  for (let y = oy - sp; y < H + sp; y += sp * 0.866) {
    const row = Math.round(y / (sp * 0.866));
    const rx = (row % 2) * (sp * 0.5);
    for (let x = ox - sp + rx; x < W + sp; x += sp) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, TAU);
      ctx.fill();
    }
  }
}

// ---- Floating diorama plinth with soil / clay / slate strata ----
function drawPlinth() {
  const S = 78;
  // Soft blurred shadow underneath the floating board
  const pts = [[-S, -S], [S, -S], [S, S], [-S, S]];
  iso.add(-9000, () => {
    ctx.save();
    ctx.filter = 'blur(26px)';
    ctx.fillStyle = 'rgba(46, 37, 34, 0.16)';
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      const [sx, sy] = iso.P(px + 8, py + 8, -22);
      i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy);
    });
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }, 0);

  // Three geological strata (bottom to top)
  iso.box(-S, -S, -14, S * 2, S * 2, 5, C.slate, { layer: 0, bias: -200, cull: false });
  iso.box(-S, -S, -9,  S * 2, S * 2, 4, C.clay,  { layer: 0, bias: -180, cull: false });
  iso.box(-S, -S, -5,  S * 2, S * 2, 3, C.soil,  { layer: 0, bias: -160, cull: false });
  iso.box(-S, -S, -2,  S * 2, S * 2, 2, C.boardTop, { layer: 0, bias: -140, cull: false });
  // Small pebbles on visible +x and +y strata edges
  for (let i = 0; i < 14; i++) {
    const u = -68 + hash(i * 3.1) * 136;
    const z = -12 + hash(i * 7.3) * 8;
    iso.box(S - 0.1, u, z, 0.5, 2.2, 1.1, C.boardTop, { layer: 0, bias: -100 });
    iso.box(u, S - 0.1, z, 2.2, 0.5, 1.1, C.boardTop, { layer: 0, bias: -100 });
  }
}

// ---- Custom Tea Leaf Isotype Icon (3-tone, clean silhouette) ----
function drawLeafIcon(g, x, y, s, lit = 1, color = '#4F9D69') {
  g.save();
  g.translate(x, y);
  g.rotate(-0.45);
  const t3 = lit ? tri(color) : ['#E6DFD2', '#DDD5C5', '#D0C7B6'];
  // Left half (light)
  g.beginPath();
  g.moveTo(-s * 0.42, 0);
  g.quadraticCurveTo(0, -s * 0.36, s * 0.44, 0);
  g.closePath();
  g.fillStyle = t3[0];
  g.fill();
  // Right half (mid)
  g.beginPath();
  g.moveTo(-s * 0.42, 0);
  g.quadraticCurveTo(0, s * 0.36, s * 0.44, 0);
  g.closePath();
  g.fillStyle = t3[1];
  g.fill();
  // Center vein
  g.beginPath();
  g.moveTo(-s * 0.36, 0);
  g.lineTo(s * 0.32, 0);
  g.strokeStyle = t3[2];
  g.lineWidth = Math.max(1.2, s * 0.08);
  g.lineCap = 'round';
  g.stroke();
  g.restore();
}

// ---- 01 · PLUCK: Terraced emerald hillside (ordered composite!) ----
function drawStationPluck(t) {
  const focus = ss(seg(t, 4.8, 5.4)) * (1 - ss(seg(t, 7.1, 7.7)));
  // Base green skirt
  iso.flat([[-72, -72], [-14, -72], [-14, -14], [-72, -14]], 0.06, C.grassTop[0], { bias: -8 });

  // Draw terraces back-to-front as an ordered composite
  const tiers = [
    { x: -70, y: -70, w: 46, d: 46, h: 4.5, z: 0 },
    { x: -68, y: -68, w: 36, d: 36, h: 4.5, z: 4.5 },
    { x: -66, y: -66, w: 26, d: 26, h: 4.5, z: 9.0 },
  ];
  tiers.forEach((tr, ti) => {
    iso.box(tr.x, tr.y, tr.z, tr.w, tr.d, tr.h, ti % 2 ? C.soil : C.clay, { bias: -10 + ti * 2 });
    iso.box(tr.x, tr.y, tr.z + tr.h - 0.4, tr.w, tr.d, 0.55, C.grassTop, { bias: -6 + ti * 2 });
    // Shrub rows along each terrace lip
    const zTop = tr.z + tr.h;
    const step = 6.8;
    for (let lx = tr.x + 4; lx < tr.x + tr.w - 3; lx += step) {
      for (const ly of [tr.y + tr.d - 3.2]) {
        const isHeroBush = (ti === 2 && Math.abs(lx - (-52)) < 4);
        iso.keep = isHeroBush;
        iso.box(lx - 2.3, ly - 1.8, zTop, 4.6, 3.6, 2.8, isHeroBush ? C.leaf : C.leafDeep, { bias: 2 + ti });
        iso.box(lx - 1.6, ly - 1.2, zTop + 2.4, 3.2, 2.4, 1.4, C.leaf, { bias: 3 + ti });
        iso.keep = false;
      }
    }
    for (let ly = tr.y + 4; ly < tr.y + tr.d - 6; ly += step) {
      const lx = tr.x + tr.w - 3.2;
      iso.box(lx - 1.8, ly - 2.3, zTop, 3.6, 4.6, 2.8, C.leafDeep, { bias: 2 + ti });
      iso.box(lx - 1.2, ly - 1.6, zTop + 2.4, 2.4, 3.2, 1.4, C.leaf, { bias: 3 + ti });
    }
  });

  // Two minimal pickers stepping at 12 fps (STYLE.md §2)
  const t12 = Math.floor(t * 12) / 12;
  const armWave1 = 0.5 + 0.45 * Math.sin(t12 * 5.2);
  const armWave2 = 0.5 + 0.45 * Math.sin(t12 * 5.2 + 1.8);
  iso.bill(-41, -37, 4.5, (g) => {
    person(g, { h: 9.5, body: '#4F9D69', hat: 'straw', basket: 1, arm: armWave1, face: 1, bob: 0.25 * Math.abs(Math.sin(t12 * 3)) });
  }, { bias: 14 });
  iso.bill(-33, -49, 4.5, (g) => {
    person(g, { h: 9.2, body: '#C46A34', hat: 'straw', basket: 1, arm: armWave2, face: -1, bob: 0.25 * Math.abs(Math.cos(t12 * 3)) });
  }, { bias: 12 });

  // Bamboo plucking baskets on ground terrace
  iso.cyl(-25, -35, 0.08, 2.8, 3.6, C.bamboo, { n: 14 });
  iso.keep = true;
  iso.cyl(-25, -35, 3.4, 2.5, 0.9, C.leaf, { n: 14, bias: 2 });
  iso.keep = false;
  iso.cyl(-21, -29, 0.08, 2.4, 3.1, C.bamboo, { n: 14 });

  // Hero "two leaves and a bud" sprig perched over top terrace for focus+context
  if (focus > 0.05 || t < 7.8) {
    iso.keep = true;
    const bx = -50, by = -48, bz = 18.2 + Math.sin(t * 2.2) * 0.35;
    iso.box(bx - 0.35, by - 0.35, bz - 2.6, 0.7, 0.7, 2.6, C.leaf, { bias: 20 });
    iso.box(bx - 2.4, by - 0.6, bz - 0.4, 2.4, 1.3, 0.6, C.leaf, { bias: 22 });
    iso.box(bx + 0.1, by - 0.6, bz - 0.2, 2.4, 1.3, 0.6, C.leaf, { bias: 22 });
    iso.cone(bx, by, bz + 0.2, 0.85, 2.2, C.leaf, { n: 8, bias: 24 });
    iso.keep = false;
  }
}

// ---- 02 · WITHER: Wooden trough hall with Cutaway roof & wall ----
function drawStationWither(t) {
  const ox = 16, oy = -60;
  drawPlate(ox, oy, 36, 32, 0.08, 3);

  // Cutaway timing: cut line (7.9-8.3) -> skin slides out (8.3-8.9) -> hatched rims remain
  const cutA = seg(t, 7.9, 8.35);
  const slide = eo(seg(t, 8.35, 9.05));
  const airFlow = seg(t, 8.8, 12.2);

  // Floor & back walls (always visible)
  iso.box(ox, oy, 0, 36, 32, 1.4, C.bamboo, { bias: -4 });
  iso.box(ox, oy, 1.4, 36, 2.2, 15, C.plate); // Back -y wall
  iso.box(ox, oy, 1.4, 2.2, 32, 15, C.plate); // Back -x wall

  // Slate-blue air duct & blower fan clearly visible on back wall
  iso.box(ox + 2.4, oy + 2.2, 6.2, 31, 3.0, 4.4, C.water, { bias: 2 });
  iso.cyl(ox + 7, oy + 5.2, 8.4, 2.3, 2.2, C.steel, { axis: 'y', n: 12, spin: t * 4.5, stripe: i => i % 2 ? C.water[0] : C.steel[2], bias: 4 });
  iso.cyl(ox + 20, oy + 5.2, 8.4, 2.3, 2.2, C.steel, { axis: 'y', n: 12, spin: t * 4.5 + 1.0, stripe: i => i % 2 ? C.water[0] : C.steel[2], bias: 4 });

  // Inside: Two raised bamboo-mesh withering troughs
  const shrink = 1 - 0.16 * clamp(airFlow);
  for (let i = 0; i < 2; i++) {
    const ty = oy + 8.8 + i * 11.4;
    iso.box(ox + 5, ty, 1.4, 25, 7.2, 3.2, C.bamboo);
    // Leaves shift slightly softer olive-green as moisture drops
    const leafCol = [
      hex(mix(C.leaf[0], C.leafOlive[0], airFlow * 0.48)),
      hex(mix(C.leaf[1], C.leafOlive[1], airFlow * 0.48)),
      hex(mix(C.leaf[2], C.leafOlive[2], airFlow * 0.48)),
    ];
    iso.box(ox + 6, ty + 0.8, 4.6, 23, 5.6, 1.8 * shrink, leafCol);
    // Animated airflow ripple dashes sweeping clearly above trough
    if (airFlow > 0.01 && airFlow < 0.99) {
      for (let w = 0; w < 3; w++) {
        const u = ((t * 14 + w * 8 + i * 3) % 21);
        iso.line3([[ox + 6 + u, ty + 3.2, 8.2], [ox + 10.5 + u, ty + 3.2, 8.2]], C.water[0], 3.2, { bias: 14 });
      }
    }
  }

  // Removable near front wall (+y) & roof skin — motion only, slides cleanly off & hides!
  if (slide < 0.98) {
    const dx = slide * 28, dy = slide * 16, dz = slide * 18;
    iso.push(dx, dy, dz, 0, 1);
    iso.alpha = 1 - ss(seg(slide, 0.25, 0.95));
    iso.box(ox, oy + 29.8, 1.4, 36, 2.2, 15, C.bamboo, { bias: 18 });
    iso.box(ox + 33.8, oy, 1.4, 2.2, 32, 15, C.bamboo, { bias: 18 });
    iso.roof(ox - 1, oy - 1, 16.4, 38, 34, 8.5, C.bamboo, { ridge: 'x', over: 1.5, bias: 24 });
    iso.alpha = 1;
    iso.pop();
  }

  // Draw hatched section rims & dashed cut line in screen space after flush (handled in overlay)
  return { cutA, slide, ox, oy };
}

// ---- 03 · ROLL & OXIDIZE: Brass roller drum + 3 colour-shifting trays ----
function drawStationRoll(t) {
  const ox = 10, oy = -4;
  drawPlate(ox, oy, 36, 30, 0.08, 3);

  const oxProg = seg(t, 12.6, 16.8);

  // Rolling machine base & rotating horizontal drum
  iso.box(ox + 3, oy + 4, 0, 14, 10, 3.0, C.steel);
  iso.box(ox + 4, oy + 5, 3, 2.4, 8, 6.2, C.steel);
  iso.box(ox + 13.6, oy + 5, 3, 2.4, 8, 6.2, C.steel);
  iso.cyl(ox + 6.4, oy + 9, 6.8, 3.6, 7.2, C.bamboo, {
    axis: 'x', n: 16, spin: t * 2.8,
    stripe: i => (i % 4 === 0) ? C.amber[0] : (i % 2 === 0 ? C.bamboo[0] : C.bamboo[1]),
  });

  // Three oxidation trays transitioning fresh green -> olive -> copper-amber
  const stages = [
    { x: ox + 20, y: oy + 3,  p: clamp(oxProg * 0.6) },
    { x: ox + 20, y: oy + 11, p: clamp(0.35 + oxProg * 0.55) },
    { x: ox + 20, y: oy + 19, p: clamp(0.65 + oxProg * 0.35) },
  ];
  stages.forEach((st, i) => {
    iso.box(st.x, st.y, 0, 13, 6.2, 1.5, C.bamboo);
    const col = st.p < 0.5
      ? [hex(mix(C.leaf[0], C.leafOlive[0], st.p * 2)), hex(mix(C.leaf[1], C.leafOlive[1], st.p * 2)), hex(mix(C.leaf[2], C.leafOlive[2], st.p * 2))]
      : [hex(mix(C.leafOlive[0], C.amber[0], (st.p - 0.5) * 2)), hex(mix(C.leafOlive[1], C.amber[1], (st.p - 0.5) * 2)), hex(mix(C.leafOlive[2], C.amber[2], (st.p - 0.5) * 2))];
    iso.box(st.x + 0.9, st.y + 0.8, 1.5, 11.2, 4.6, 1.1, col);
    // Tiny leaf bumps
    for (let k = 0; k < 4; k++) {
      iso.sphere(st.x + 2.4 + k * 2.6, st.y + 3.1, 2.75, 0.72, col, { hi: false, bias: 2 });
    }
  });

  // Front oxidation progress meter box (flat iso bar)
  iso.box(ox + 3, oy + 20, 0, 14, 4.2, 1.2, C.steel);
  iso.box(ox + 3.6, oy + 20.6, 1.2, 12.8 * Math.max(0.08, oxProg), 3.0, 0.9, C.amber);
}

// ---- 04 · FIRE & SORT: Copper dryer kiln, conveyor & steel tea tins ----
function drawStationFire(t) {
  const ox = -54, oy = 4;
  drawPlate(ox, oy, 36, 30, 0.08, 3);

  // Twin copper drying chamber
  iso.box(ox + 3, oy + 4, 0, 15, 14, 12, C.amber);
  iso.box(ox + 3.8, oy + 4.8, 12, 13.4, 12.4, 2.2, C.steel);
  // Subtle warm kiln glow strip on +y face
  iso.box(ox + 6, oy + 17.8, 3.0, 9.0, 0.6, 3.6, C.hearth, { bias: 2 });
  // Exhaust chimney with gentle rising isometric puffs
  iso.cyl(ox + 9, oy + 8, 14.2, 2.0, 7.5, C.steel, { n: 12 });
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.6 + i / 3) % 1;
    iso.sphere(ox + 9 + ph * 3.5, oy + 8 - ph * 1.5, 22 + ph * 10, 1.6 + ph * 1.4, C.plate, { hi: false, bias: 8 });
  }

  // Belt conveyor carrying curled dried leaves
  iso.box(ox + 18, oy + 8, 2.2, 12, 5.2, 1.8, C.steel);
  for (let i = 0; i < 5; i++) {
    const u = ((t * 5.0 + i * 2.4) % 11.2);
    iso.sphere(ox + 18.4 + u, oy + 10.6, 4.4, 0.68, C.amber, { hi: false, bias: 3 });
  }

  // Stacked sealed steel tea tins (arriving with squash/bounce!)
  const tinT = [19.8, 20.4, 20.9];
  const tinPos = [
    [ox + 30.5, oy + 8.5, 0],
    [ox + 30.5, oy + 15.0, 0],
    [ox + 30.5, oy + 11.8, 5.2],
  ];
  tinPos.forEach(([tx, ty, tz], i) => {
    const drop = eo(seg(t, tinT[i] - 0.5, tinT[i]));
    const zOff = (1 - drop) * 8;
    if (t > tinT[i] - 0.55) {
      iso.box(tx, ty, tz + zOff, 4.4, 4.4, 4.8, C.steel, { bias: 4 });
      iso.box(tx - 0.1, ty - 0.1, tz + zOff + 4.8, 4.6, 4.6, 0.8, C.amber, { bias: 5 });
    }
  });
}

// ---- 05 · STEEP: Porcelain teapot, glass teacup & pouring kettle ----
function drawStationSteep(t) {
  const ox = -14, oy = 40;
  drawPlate(ox, oy, 32, 26, 0.08, 3);

  const pour = ss(seg(t, 23.2, 24.4)) * (1 - ss(seg(t, 25.0, 25.5)));
  const fill = ss(seg(t, 23.5, 25.4));

  // Low pale tasting table
  iso.box(ox + 4, oy + 4, 0, 24, 18, 2.2, C.bamboo);
  iso.box(ox + 3.4, oy + 3.4, 2.2, 25.2, 19.2, 1.1, C.porcelain);

  // Porcelain teapot (back-left on table)
  iso.cyl(ox + 10, oy + 10, 3.3, 4.2, 5.6, C.porcelain, { n: 20 });
  iso.cyl(ox + 10, oy + 10, 8.9, 3.2, 0.9, C.water, { n: 20 });
  iso.sphere(ox + 10, oy + 10, 10.4, 1.0, C.water, { hi: true });
  // Spout
  iso.box(ox + 13.5, oy + 9.4, 5.2, 3.2, 1.2, 1.2, C.porcelain);

  // Slate-blue pouring kettle slightly raised and animated
  const kz = 11.2 + pour * 1.4;
  iso.cyl(ox + 16.5, oy + 8.5, kz, 3.6, 5.4, C.water, { n: 18, bias: 10 });
  iso.box(ox + 18.8, oy + 7.9, kz + 1.0, 3.8, 1.0, 0.9, C.water, { bias: 11 });
  // Pouring stream into the cup
  if (pour > 0.05) {
    iso.line3([
      [ox + 22.4, oy + 8.4, kz + 1.2],
      [ox + 21.8, oy + 14.5, 7.6],
    ], C.water[0], 5.5 * pour, { bias: 14 });
  }

  // Hero porcelain teacup (front-right on table): fills clear -> rich copper-amber!
  const cx = ox + 21.5, cy = oy + 15.0;
  // Saucer
  iso.cyl(cx, cy, 3.3, 4.7, 0.55, C.porcelain, { n: 22, bias: 2 });
  // Handle on +x side
  iso.box(cx + 3.1, cy - 0.55, 5.0, 1.8, 1.1, 2.2, C.porcelain, { bias: 4 });
  // Outer porcelain cup body (always clean white outside!)
  iso.cyl(cx, cy, 3.85, 3.55, 4.2, C.porcelain, { n: 22, bias: 6 });
  // Inner liquid surface inside cup rim (r=2.85 inside r=3.55) shifting clear -> rich amber tea
  if (fill > 0.02) {
    const liqCol = [
      hex(mix(C.water[0], C.amberLite[0], fill)),
      hex(mix(C.water[1], C.amber[1], fill)),
      hex(mix(C.water[2], C.amber[2], fill)),
    ];
    iso.keep = true;
    iso.cyl(cx, cy, 7.6 - (1 - fill) * 1.4, 2.85, 0.45, liqCol, { n: 22, bias: 14 });
    iso.keep = false;
  }

  // Soft rising steam curls above cup
  if (fill > 0.2) {
    for (let s = 0; s < 3; s++) {
      const ph = (t * 0.75 + s / 3) % 1;
      const sx = cx + Math.sin(t * 2.5 + s * 2.1) * 1.1;
      const sy = cy - 0.5 + (s - 1) * 1.1;
      iso.sphere(sx, sy, 8.6 + ph * 8.5, 0.8 + ph * 0.7, C.porcelain, { hi: false, bias: 18 });
    }
  }
}

// ---- Subtitle map-label card (STYLE.md §4) ----
function drawSubtitle(t) {
  const s = SUBS.find(x => t >= x.t0 && t <= x.t1);
  if (!s) return;
  const enter = eo(seg(t, s.t0, s.t0 + 0.28));
  const exit = ss(seg(t, s.t1 - 0.25, s.t1));
  const a = enter * (1 - exit);
  const dy = exit * 10;

  ctx.save();
  ctx.font = `500 36px ${FONT}`;
  const tw = ctx.measureText(s.text).width;
  const pw = tw + 86, ph = 68;
  const px = (W - pw) * 0.5, py = H - 64 - ph + dy;

  ctx.globalAlpha = a;
  // Soft drop shadow
  ctx.fillStyle = 'rgba(38, 32, 46, 0.12)';
  ctx.beginPath(); ctx.roundRect(px + 4, py + 6, pw, ph, 10); ctx.fill();
  // Cream card body
  ctx.fillStyle = PAPER;
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 10); ctx.fill();
  // Border draw-in
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 10); ctx.stroke();

  // Tiny isometric legend cube chip
  const cx = px + 34, cy = py + ph * 0.5;
  const chip = tri(s.chip);
  const drawFace = (pts, col) => {
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  };
  drawFace([[cx, cy - 12], [cx + 11, cy - 6], [cx, cy], [cx - 11, cy - 6]], chip[0]);
  drawFace([[cx - 11, cy - 6], [cx, cy], [cx, cy + 12], [cx - 11, cy + 6]], chip[1]);
  drawFace([[cx + 11, cy - 6], [cx, cy], [cx, cy + 12], [cx + 11, cy + 6]], chip[2]);

  // Text wipe left-to-right
  ctx.save();
  const wipe = eo(seg(t, s.t0 + 0.08, s.t0 + 0.42));
  ctx.beginPath();
  ctx.rect(px + 56, py, (tw + 14) * wipe, ph);
  ctx.clip();
  ctx.fillStyle = INK;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(s.text, px + 58, py + ph * 0.5 + 1);
  ctx.restore();
  ctx.restore();
}

// ---- Final Legend / Key Poster Card (visible on opening & closing pull-out) ----
function drawLegendCard(a) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = a;
  const lx = 78, ly = 72;
  haloText(ctx, 'TEA · LEAF TO CUP', lx, ly + 28, { font: `700 44px ${FONT}`, track: 5.5, color: INK });
  haloText(ctx, 'FIVE-STEP ISOMETRIC PROCESS', lx, ly + 60, { font: `500 18px ${FONT}`, track: 3.5, color: '#6E6676' });

  // Legend chips in top-right
  const rx = W - 80, ry = 80;
  const keys = [
    ['FRESH LEAF', '#4F9D69'],
    ['WITHER / AIR', '#5A93B5'],
    ['OXIDIZED / BREW', '#C46A34'],
    ['TIMBER / BAMBOO', '#C99A5B'],
  ];
  keys.forEach(([label, col], i) => {
    const yy = ry + i * 32;
    ctx.fillStyle = col;
    ctx.fillRect(rx - 18, yy - 12, 16, 16);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(rx - 18, yy - 12, 16, 16);
    haloText(ctx, label, rx - 28, yy + 1, { font: `600 15px ${FONT}`, track: 2.2, align: 'right', color: INK });
  });

  // Bottom-right honesty tag
  haloText(ctx, '100 g FRESH → 22 g DRY  ·  NOT TO SCALE', W - 80, H - 154, {
    font: `500 15px ${FONT}`, track: 2.5, align: 'right', color: '#6E6676',
  });
  ctx.restore();
}

// ---- Circular Inset: Rolled leaf uncurling in 90°C water ----
function drawUnfurlInset(t) {
  const a = seg(t, 24.1, 24.75) * (1 - seg(t, 26.5, 26.95));
  if (a <= 0.01) return;
  const [ax, ay] = iso.P(7.5, 55, 7.6);
  const cx = 1480, cy = 440, r = 145;
  const unfurl = ss(seg(t, 24.3, 26.1));

  inset(iso, ax, ay, cx, cy, r, a, (g, mx, my, R) => {
    // Warm water gradient backdrop
    g.fillStyle = hex(mix('#E8F1F5', '#F0C795', unfurl * 0.68));
    g.fillRect(mx - R, my - R, R * 2, R * 2);

    // Expanding thermal ripples
    for (let i = 0; i < 3; i++) {
      const rr = ((t * 48 + i * 42) % 130);
      g.strokeStyle = `rgba(90, 147, 181, ${0.35 * (1 - rr / 130)})`;
      g.lineWidth = 2;
      g.beginPath(); g.arc(mx, my + 12, rr, 0, TAU); g.stroke();
    }

    // Two leaves and a bud uncurling smoothly!
    const spread = lerp(0.18, 0.92, unfurl);
    const sc = lerp(0.55, 1.0, unfurl);
    g.save();
    g.translate(mx, my + 14);
    g.scale(sc, sc);
    // Stem
    g.strokeStyle = '#4F9D69'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 56); g.lineTo(0, -10); g.stroke();
    // Left leaf opening
    g.save(); g.translate(0, 16); g.rotate(-spread);
    drawLeafIcon(g, -46, 0, 96, 1, '#4F9D69');
    g.restore();
    // Right leaf opening
    g.save(); g.translate(0, 8); g.rotate(spread);
    drawLeafIcon(g, 46, 0, 96, 1, '#58A873');
    g.restore();
    // Central bud
    g.save(); g.translate(0, -28); g.rotate(Math.PI / 2);
    drawLeafIcon(g, -10, 0, 62, 1, '#79BD82');
    g.restore();
    g.restore();

    haloText(g, '90°C · UNFURLING', mx, my + R - 46, {
      font: `600 15px ${FONT}`, track: 2.0, align: 'center', color: INK,
    });
  });
}

// ---- Reading-time reporting (core/render/readcheck.mjs) ----
window.TEXTS = function(t) {
  const out = [];
  const s = SUBS.find(x => t >= x.t0 && t <= x.t1);
  if (s) out.push({ id: 'sub', text: s.text, x0: 400, y0: 940, x1: 1520, y1: 1020, pass: true });
  return out;
};

// ---- Main deterministic frame renderer ----
window.render = function(t) {
  t = clamp(t, 0, DUR);
  const cam = getCam(t);
  iso.cam = cam;

  // Focus + context desaturation during the "two leaves & a bud" highlight (4.9 - 7.3 s)
  iso.desat = 0.62 * ss(seg(t, 4.8, 5.4)) * (1 - ss(seg(t, 7.0, 7.6)));
  iso.keep = false;
  iso.alpha = 1;

  drawBackground(cam);
  drawPlinth();

  // Route line grows progressively ahead of the camera
  const routeProg = ss(seg(t, 0.8, 25.0));
  drawRoute(routeProg);

  // Build all 5 stations
  drawStationPluck(t);
  const witherState = drawStationWither(t);
  drawStationRoll(t);
  drawStationFire(t);
  drawStationSteep(t);

  // Extruded isometric title on empty front-right plinth apron (zero overlap!)
  const titleShow = 1 - ss(seg(t, 2.8, 3.6)) + ss(seg(t, 26.8, 27.5));
  if (titleShow > 0.02) {
    iso.keep = true;
    iso.alpha = clamp(titleShow);
    iso.text3('LEAF TO CUP', 57, 52, 0.35, {
      plane: 'xy', size: 7.2, extrude: 2.4, tri: C.leaf, weight: 700, align: 'center', bias: 20,
    });
    iso.alpha = 1;
    iso.keep = false;
  }

  // Depth-sort and flush all isometric solids
  iso.flush();

  // ---- Screen-space infographic overlay layer ----
  // Wither cutaway line & hatched rim overlay
  if (witherState.cutA > 0 && witherState.slide < 0.99) {
    const { ox, oy, cutA } = witherState;
    const clPts = [
      iso.P(ox, oy + 32, 1.4),
      iso.P(ox, oy + 32, 16.4),
      iso.P(ox + 36, oy + 32, 16.4),
      iso.P(ox + 36, oy, 16.4),
    ];
    cutLine(ctx, clPts, cutA);
  }
  if (witherState.slide > 0.55) {
    const { ox, oy } = witherState;
    const rim = [
      iso.P(ox, oy + 2.2, 16.4),
      iso.P(ox + 36, oy + 2.2, 16.4),
      iso.P(ox + 36, oy + 0.0, 16.4),
      iso.P(ox, oy + 0.0, 16.4),
    ];
    hatch(ctx, rim, { sp: 7 });
  }

  // Tracking ring around hero shoot during Station 01 focus+context
  const ringA = ss(seg(t, 4.7, 5.1)) * (1 - ss(seg(t, 7.1, 7.5)));
  if (ringA > 0.01) {
    const [rx, ry] = iso.P(-50, -48, 18.8);
    ring(ctx, rx, ry, 58, ringA, t, 'TWO LEAVES + BUD', { color: INK, ts: 22, ang: -2.2 });
  }

  // Station Pins (tailored for both close-up framing and zero-overlap wide poster!)
  const wide = ss(seg(t, 27.1, 27.9));
  const isWide = wide > 0.5;
  const pinA = (t0, t1) => Math.max(ss(seg(t, t0, t0 + 0.45)) * (1 - ss(seg(t, t1 - 0.35, t1))), wide);

  pin(iso, -44, -44, 15.5, {
    title: '01 · PLUCK', num: isWide ? '' : 'TOP 3', unit: isWide ? '' : 'SHOOTS',
    dir: isWide ? -1 : 1, up: isWide ? 70 : 128, len: isWide ? 82 : 74, a: pinA(3.6, 7.6), dot: '#4F9D69',
  });
  pin(iso, 34, -42, 13, {
    title: '02 · WITHER', num: isWide ? '' : '75%', unit: isWide ? '' : 'MOISTURE LOST',
    dir: isWide ? 1 : -1, up: isWide ? 82 : 122, len: isWide ? 82 : 60, a: pinA(8.4, 12.4), dot: '#5A93B5',
  });
  pin(iso, 28, 10, 9.5, {
    title: '03 · ROLL & OXIDIZE', num: isWide ? '' : `${Math.round(seg(t, 12.8, 16.5) * 100)}%`,
    unit: isWide ? '' : 'AMBER',
    dir: isWide ? 1 : -1, up: isWide ? 24 : 148, len: isWide ? 355 : 68, a: pinA(13.0, 17.1), dot: '#C46A34',
  });
  // Isotype math pin for Station 04: 25 icons (100g fresh) -> 5.5 icons (22g dry)
  const isoShow = ss(seg(t, 18.0, 18.5)) * (1 - ss(seg(t, 22.1, 22.5)));
  const p4A = pinA(17.9, 22.5);
  pin(iso, -36, 16, 15.5, {
    title: '04 · FIRE & SORT',
    num: isWide ? '' : `${Math.round(lerp(100, 22, ss(seg(t, 18.6, 20.8))))} g`,
    unit: isWide ? '' : 'FROM 100 g FRESH',
    dir: isWide ? -1 : 1, up: isWide ? 110 : 132, len: isWide ? 98 : 62, a: p4A, dot: '#55515E',
    icons: (isoShow > 0.05 && !isWide) ? (g, tx, ty) => {
      const lit = lerp(25, 5.5, ss(seg(t, 18.7, 20.9)));
      iconGrid(g, tx, ty + 8, 25, lit, 5, 28, (gg, x, y, s, on) => {
        drawLeafIcon(gg, x, y, s, on, on ? '#C46A34' : '#4F9D69');
      });
    } : null,
  });
  pin(iso, 8, 55, 8.5, {
    title: '05 · STEEP', num: isWide ? '' : '90°C', unit: isWide ? '' : 'INFUSION',
    dir: -1, up: isWide ? 48 : 152, len: isWide ? 132 : 76, a: pinA(23.0, 26.8), dot: '#C46A34',
  });

  // Circular detail inset during Step 05
  drawUnfurlInset(t);

  // Legend poster header on opening & finale
  drawLegendCard(Math.max(1 - ss(seg(t, 2.5, 3.2)), wide));

  // Bottom-centre map-label subtitle card
  drawSubtitle(t);
};

// Preload font cleanly before marking READY
await document.fonts.load('700 48px Jost');
await document.fonts.load('500 36px Jost');
await document.fonts.ready;

window.render(0);
window.READY = true;
