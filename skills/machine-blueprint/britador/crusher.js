/* =========================================================================
   Mechanism: single-toggle jaw crusher (britador de mandíbulas).
   Driver theta = eccentric-shaft degrees. One turn = one crushing cycle.
   phi 0 = discharge opening at its widest (start of feed).
   The swing jaw is a crank-rocker: eccentric crank, pitman coupler, toggle rocker.
   Phase edges come from the discharge-gap curve, not from equal slices.
   The throw is larger than on a plant machine so the stroke can be followed.
   Numbers are a generic teaching model, not a particular crusher.
   ========================================================================= */
import { HUES, D2R, mod, clamp01, smooth } from '../kit.js';

// ---------- linkage (scene units). alpha 0 = eccentric thrown to +X ----------
const E = 0.12;                 // eccentric throw, drawn large on purpose
const OX = 0, OY = 2.15;        // shaft axis
const FX = -0.55, FY = 0.08;    // toggle seat in the frame
const TX = 0.02, TY = 0.48;     // toggle pin on the jaw, at alpha 0
const P0X = OX + E, P0Y = OY;
const LJ = Math.hypot(TX - P0X, TY - P0Y);
const LT = Math.hypot(TX - FX, TY - FY);

const LEAN = 15 * D2R;          // crushing-face lean from vertical at alpha 0
const TOP_Y = 2.02, BOT_Y = 0.42, XMID = 0.72;
const CSS_SCENE = 0.15;         // designed closed-side clearance at the discharge station
const FIXED_LEAN = 1.6 * D2R;   // fixed jaw, top leaning out
const ZONES = 5;
const NROCK = 7;
const JAW_W = 1.02;

const C = { feed: HUES.blue, comp: HUES.ochre, crush: HUES.red, drop: HUES.grey };

function intersect(px, py, r1, fx, fy, r2) {
  const dx = fx - px, dy = fy - py;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6 || d > r1 + r2 + 1e-4 || d < Math.abs(r1 - r2) - 1e-4) return null;
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const mx = px + (a * dx) / d, my = py + (a * dy) / d;
  const rx = (-dy * h) / d, ry = (dx * h) / d;
  return [[mx + rx, my + ry], [mx - rx, my - ry]];
}
function sideOf(px, py, tx, ty) {
  return (FX - px) * (ty - py) - (FY - py) * (tx - px);
}
const REF_SOL = intersect(P0X, P0Y, LJ, FX, FY, LT)
  .reduce((b, s) => ((s[0] - TX) ** 2 + (s[1] - TY) ** 2 < (b[0] - TX) ** 2 + (b[1] - TY) ** 2 ? s : b));
const SIDE = Math.sign(sideOf(P0X, P0Y, REF_SOL[0], REF_SOL[1])) || 1;

function linkage(alpha) {
  const a = alpha * D2R;
  const px = OX + E * Math.cos(a), py = OY + E * Math.sin(a);
  const sols = intersect(px, py, LJ, FX, FY, LT);
  if (!sols) return null;
  let T = sols[0], best = -Infinity;
  for (const s of sols) {
    const c = sideOf(px, py, s[0], s[1]) * SIDE;
    if (c > best) { best = c; T = s; }
  }
  return { px, py, tx: T[0], ty: T[1], ang: Math.atan2(T[1] - py, T[0] - px) };
}
const L0 = linkage(0);
if (!L0 || Math.hypot(L0.tx - TX, L0.ty - TY) > 1e-3) throw new Error('jaw linkage did not assemble');
const ANG0 = L0.ang;

const midY = (TOP_Y + BOT_Y) / 2;
const FT = [XMID - Math.sin(LEAN) * (TOP_Y - midY), TOP_Y];
const FB = [XMID - Math.sin(LEAN) * (BOT_Y - midY), BOT_Y];
const FTV = [FT[0] - P0X, FT[1] - P0Y];
const FBV = [FB[0] - P0X, FB[1] - P0Y];
function rot2(x, y, ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  return [c * x - s * y, s * x + c * y];
}
function faceOfAlpha(alpha) {
  const L = linkage(alpha);
  const d = L.ang - ANG0;
  const a = rot2(FTV[0], FTV[1], d);
  const b = rot2(FBV[0], FBV[1], d);
  return { top: [L.px + a[0], L.py + a[1]], bot: [L.px + b[0], L.py + b[1]], L };
}
function xOn(top, bot, y) {
  const u = (y - top[1]) / (bot[1] - top[1]);
  const uu = Math.min(1, Math.max(0, u));
  return top[0] + (bot[0] - top[0]) * uu;
}

let yBotMax = -Infinity, yTopMin = Infinity;
for (let a = 0; a < 360; a++) {
  if (!linkage(a)) throw new Error('jaw linkage locks');
  const f = faceOfAlpha(a);
  yBotMax = Math.max(yBotMax, f.bot[1]);
  yTopMin = Math.min(yTopMin, f.top[1]);
}
const YD = yBotMax + 0.05;     // discharge station, on the face for the whole turn
const YG = yTopMin - 0.05;     // gape station
let xMaxD = -Infinity;
for (let a = 0; a < 360; a++) xMaxD = Math.max(xMaxD, xOn(faceOfAlpha(a).top, faceOfAlpha(a).bot, YD));
const XFIX = xMaxD + CSS_SCENE;
const fx = (y) => XFIX + Math.tan(FIXED_LEAN) * (y - YD);
function gapAt(alpha, y) {
  const f = faceOfAlpha(alpha);
  return fx(y) - xOn(f.top, f.bot, y);
}
const gd = Array.from({ length: 360 }, (_, a) => gapAt(a, YD));
let aOpen = 0, aClosed = 0;
for (let a = 1; a < 360; a++) {
  if (gd[a] > gd[aOpen]) aOpen = a;
  if (gd[a] < gd[aClosed]) aClosed = a;
}
const ALPHA_OPEN = aOpen;
const GMIN = Math.min(...gd), GMAX = Math.max(...gd), STROKE = GMAX - GMIN;
const MM = 120 / GMIN;         // closed side reads 120 mm; the picture's stroke is the rest
function gapPhi(phi) {
  const a = mod(phi + ALPHA_OPEN, 360);
  const i = Math.floor(a), f = a - i;
  return gd[i % 360] * (1 - f) + gd[(i + 1) % 360] * f;
}
const gapMm = (phi) => gapPhi(phi) * MM;
const gapeMm = (phi) => gapAt(mod(phi + ALPHA_OPEN, 360), YG) * MM;
const PHI_CLOSED = mod(aClosed - ALPHA_OPEN, 360);

// Feed while the gap is still in the top of the stroke, crush while it is
// pressed against the closed setting, discharge once it is clearly opening.
function fallTo(p) {
  const target = GMAX - p * STROKE;
  for (let i = 0; i <= 360; i++) if (gapPhi(i) <= target) return i;
  return 120;
}
function riseTo(p) {
  const target = GMIN + p * STROKE;
  for (let i = Math.round(PHI_CLOSED); i <= 360; i++) if (gapPhi(i) >= target) return i;
  return 320;
}
const B1 = fallTo(0.20);
const B2 = fallTo(0.72);
const B3 = riseTo(0.18);
if (!(8 < B1 && B1 + 8 < B2 && B2 + 8 < B3 && B3 < 350)) {
  throw new Error(`phase bounds out of order: ${B1}, ${B2}, ${B3}`);
}
const BOUNDS = [0, B1, B2, B3];
const DROP_START = B3;
const FEED_END = B1;
const DROP_SPAN = (360 - DROP_START) + FEED_END;

function nipDeg(phi) {
  const f = faceOfAlpha(mod(phi + ALPHA_OPEN, 360));
  const mang = Math.atan2(f.top[0] - f.bot[0], f.top[1] - f.bot[1]);
  return (FIXED_LEAN - mang) / D2R;
}
function closedGapU(u) {
  const y = YG + (YD - YG) * clamp01(u);
  let m = Infinity;
  for (let a = 0; a < 360; a += 2) m = Math.min(m, gapAt(a, y));
  return m;
}
const BROKEN = Array.from({ length: ZONES }, (_, z) => closedGapU((z + 0.82) / ZONES) * 0.9);
const FEED_SIZE = Math.min(closedGapU(0.05) * 0.72, gapAt(ALPHA_OPEN, YG) * 0.58);

function dropFrac(phi) {
  const p = mod(phi, 360);
  if (p >= DROP_START) return (p - DROP_START) / DROP_SPAN;
  if (p <= FEED_END) return ((360 - DROP_START) + p) / DROP_SPAN;
  return 1;
}
function rockRaw(theta, i) {
  const phi = mod(theta, 360);
  const started = Math.floor((theta - DROP_START) / 360);
  return started + dropFrac(phi) + 11 + i * (ZONES / NROCK);
}
function rockVisual(theta, i) {
  const phi = mod(theta, 360);
  const started = Math.floor((theta - DROP_START) / 360);
  const off = 11 + i * (ZONES / NROCK);
  const frac = dropFrac(phi);
  const dropping = phi >= DROP_START || phi <= FEED_END;
  const raw = started + frac + off;
  const sizeRaw = dropping ? started + off : raw;
  const z = mod(Math.floor(sizeRaw), ZONES);
  let k = 0;
  if (dropping) k = 1;
  else if (phi >= B2) k = smooth(B2, Math.min(B3 - 1, B2 + 36), phi);
  const incoming = z === 0 ? FEED_SIZE : BROKEN[z - 1];
  const nominal = incoming + (BROKEN[z] - incoming) * k;
  return { travel: mod(raw, ZONES), nominal, k, dropping, frac };
}

const springMid = { x: 0, y: 0, z: 0.36 };

export default {
  id: 'crusher',
  meta: {
    pageTitle: 'Como funciona um britador de mandíbulas',
    fig: 'Fig. 01',
    caption: 'Britador de mandíbulas · eixo excêntrico · uma placa de articulação',
    title: 'Como um <em>britador de mandíbulas</em> quebra a rocha',
    lede: 'O britador primário pega a rocha e a quebra até ela passar pela abertura fechada. Um eixo excêntrico balança a mandíbula móvel uma vez por volta. O curso está desenhado maior do que numa máquina de usina, para o balanço aparecer.',
    titleBlock: { title: 'Britador de mandíbulas', dwg: 'BRM-01-001', scale: 'NTS' },
    alt: 'Corte interativo de um britador de mandíbulas com câmara, eixo excêntrico e ciclo',
    layout: 'sheet',
  },
  cycle: 360,
  start: 16,
  phases: [
    { name: 'Alimentação', nick: 'enche', list: 'Enche', short: 'ALIM', key: 'Enche', color: C.feed,
      text: 'A mandíbula está aberta e a câmara em V tem espaço. Os blocos caem pela boca e o que já estava dentro desce um degrau. A mordida, o ângulo entre as duas faces, ainda não prendeu a pedra.' },
    { name: 'Compressão', nick: 'aperta', list: 'Aperta', short: 'COMP', key: 'Aperta', color: C.comp,
      text: 'O excêntrico continua a volta e a mandíbula móvel fecha. A placa de articulação empurra a base da mandíbula, e os blocos maiores que a folga ficam presos entre os revestimentos. A força sobe, mas a rocha ainda não partiu.' },
    { name: 'Britagem', nick: 'quebra', list: 'Quebra', short: 'BRITA', key: 'Quebra', color: C.crush,
      text: 'A abertura fica perto da regulagem fechada por um longo trecho da volta, e a tensão passa a resistência da rocha. Os blocos racham e ficam do tamanho da folga daquela zona. Os volantes devolvem agora a energia que guardaram no resto do giro.' },
    { name: 'Descarga', nick: 'solta', list: 'Solta', short: 'DESC', key: 'Solta', color: C.drop,
      text: 'A mandíbula abre. O que ficou menor que a abertura fechada (a APF, ou CSS) cai pela saída, e o que ainda está grande desce uma zona. A mola do tirante puxa a mandíbula de volta: a placa de articulação só trabalha comprimida.' },
  ],
  bounds: () => BOUNDS,
  instances: { count: 1, label: 'Ciclo', short: 'Ciclo', offset: [0] },
  driver: {
    inputLabel: 'Rotações',
    inputHint: 'Giro do eixo excêntrico. Um britador deste porte fica perto de 200 rpm.',
    input: 0.32,
    target: (x) => 140 + 140 * x,
    inputFormat: (x) => `${Math.round(140 + 140 * x)} rpm`,
    inertia: 1.7,
    degPerSec: (rpm) => (rpm / 60) * 360,
  },
  speeds: [30, 10, 3],
  speed: 10,
  gauge: {
    max: 300, red: 260, minor: 10, major: 50, label: 'EIXO', unit: 'rpm',
    value: (s) => s.rate, readout: (v) => Math.round(v),
  },
  plot: {
    label: 'Abertura na descarga × ângulo do eixo',
    x: (phi) => Math.min(phi, 360) / 360,
    y: (phi) => gapMm(phi),
    yUnit: 'mm',
    xTicks: ['0°', 'ângulo do eixo', '360°'],
    yMin: 240,
  },
  chart: {
    label: 'Ciclo do eixo',
    note: 'Arraste para percorrer uma volta. O traço marca a abertura fechada, quando a folga na descarga é mínima.',
    markers: [{ at: PHI_CLOSED, kind: 'tick' }],
  },
  layers: [
    { key: 'frame', label: 'Estrutura', on: true },
    { key: 'rocks', label: 'Minério', on: true },
  ],
  view: {
    target: [0.42, 1.28, 0],
    dir: [3.2, 1.65, 5.6],
    radius: 3.15,
    radiusFigure: 2.95,
    radiusCompact: 3.55,
    minDist: 4,
    maxDist: 28,
    box: [[-1.45, -0.2, -1.25], [1.8, 3.0, 1.25]],
  },
  compactCallouts: [2, 3, 4, 6, 9],

  build(kit, { state }) {
    const { THREE, part, ghost, M, toon, lineMat, xCyl, markLine, stream, scene } = kit;
    const root = new THREE.Group();
    scene.add(root);
    const zCyl = (r, len, seg = 28) => new THREE.CylinderGeometry(r, r, len, seg).rotateX(Math.PI / 2);
    const STONE = new THREE.Color('#d7ccbc');
    const RED = new THREE.Color(C.crush);
    const PALE = new THREE.Color('#efe8dc');

    function cheekShape() {
      const s = new THREE.Shape();
      const pts = [[-1.22, 0.14], [-1.22, 1.62], [-0.78, 2.48], [-0.15, 2.68], [0.62, 2.66], [1.22, 2.28], [1.55, 1.45], [1.55, 0.24], [1.12, 0.14]];
      pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
      const hole = new THREE.Path();
      hole.absarc(OX, OY, 0.18, 0, Math.PI * 2, true);
      s.holes.push(hole);
      return s;
    }
    function extrude(shape, depth) {
      const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 });
      g.translate(0, 0, -depth / 2);
      return g;
    }
    function linerGeo(top, bot, back, tooth, nTeeth, depth, teethToPlusX) {
      const dx = bot[0] - top[0], dy = bot[1] - top[1];
      const L = Math.hypot(dx, dy) || 1;
      let nx = -dy / L, ny = dx / L;
      if ((teethToPlusX && nx < 0) || (!teethToPlusX && nx > 0)) { nx = -nx; ny = -ny; }
      const s = new THREE.Shape();
      s.moveTo(top[0] - nx * back, top[1] - ny * back);
      s.lineTo(bot[0] - nx * back, bot[1] - ny * back);
      const steps = nTeeth * 2;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const h = i % 2 === 0 ? tooth : tooth * 0.2;
        s.lineTo(bot[0] + dx * u + nx * h, bot[1] + dy * u + ny * h);
      }
      s.closePath();
      return extrude(s, depth);
    }
    function flywheelGeo(r, thick) {
      const s = new THREE.Shape();
      s.absarc(0, 0, r, 0, Math.PI * 2, false);
      const hub = new THREE.Path();
      hub.absarc(0, 0, r * 0.2, 0, Math.PI * 2, true);
      s.holes.push(hub);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + 0.2;
        const h = new THREE.Path();
        h.absarc(Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, r * 0.15, 0, Math.PI * 2, true);
        s.holes.push(h);
      }
      return extrude(s, thick);
    }

    /* ---------- frame: base, far cheek (solid), near cheek (ghost cutaway) ---------- */
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.45, 0, 0), new THREE.Vector3(1.85, 0, 0)]), lineMat));
    const base = part(new THREE.BoxGeometry(2.9, 0.16, 1.72), M.steel);
    base.position.set(0.16, 0.08, 0);
    root.add(base);
    [[-1.1, -0.72], [-1.1, 0.72], [1.38, -0.72], [1.38, 0.72]].forEach(([x, z]) => {
      const foot = part(new THREE.BoxGeometry(0.32, 0.1, 0.38), M.dark);
      foot.position.set(x, -0.04, z);
      root.add(foot);
    });

    const farCheek = part(extrude(cheekShape(), 0.09), M.steel);
    farCheek.position.z = -0.8;
    root.add(farCheek);
    [-0.72, 0.28, 1.15].forEach((x) => {
      const rib = part(new THREE.BoxGeometry(0.055, 1.15, 0.07), M.dark);
      rib.position.set(x, 0.78, -0.9);
      root.add(rib);
    });
    const nearGroup = new THREE.Group();
    root.add(nearGroup);
    const nearCheek = ghost(extrude(cheekShape(), 0.07));
    nearCheek.position.z = 0.8;
    nearGroup.add(nearCheek);
    [-0.8, 0.8].forEach((z) => {
      const ring = part(new THREE.TorusGeometry(0.16, 0.032, 8, 22), M.dark);
      ring.position.set(OX, OY, z);
      (z > 0 ? nearGroup : root).add(ring);
    });

    const fixTop = [fx(YG + 0.05), YG + 0.05];
    const fixBot = [fx(YD - 0.04), YD - 0.04];
    const fixedLiner = part(linerGeo(fixTop, fixBot, 0.08, 0.046, 8, JAW_W + 0.04, false), toon('#9aa6b5', { side: THREE.DoubleSide }));
    root.add(fixedLiner);
    const backH = (fixTop[1] - fixBot[1]) + 0.02;
    const backing = part(new THREE.BoxGeometry(0.2, backH, JAW_W + 0.12), M.steel);
    backing.position.set((fixTop[0] + fixBot[0]) / 2 + 0.16, (fixTop[1] + fixBot[1]) / 2, 0);
    backing.rotation.z = -FIXED_LEAN;
    root.add(backing);
    for (let i = 0; i < 4; i++) {
      const u = 0.18 + i * 0.2;
      const y = fixBot[1] + (fixTop[1] - fixBot[1]) * u;
      const bolt = part(xCyl(0.028, 0.16, 12), M.rubber, { outline: false });
      bolt.position.set(fx(y) + 0.1, y, JAW_W * 0.28);
      bolt.rotation.z = -FIXED_LEAN;
      root.add(bolt);
    }

    const frameSeat = part(zCyl(0.095, 0.78, 18), M.steel);
    frameSeat.position.set(FX, FY, 0);
    root.add(frameSeat);
    for (let i = 0; i < 5; i++) {
      const shim = part(new THREE.BoxGeometry(0.022, 0.3, 0.56), i % 2 ? M.alloy : M.valve, { outline: false });
      shim.position.set(FX - 0.14 - i * 0.028, FY + 0.02, 0);
      root.add(shim);
    }
    const shimBlock = part(new THREE.BoxGeometry(0.1, 0.38, 0.64), M.dark);
    shimBlock.position.set(FX - 0.34, FY + 0.02, 0);
    root.add(shimBlock);

    const chute = part(new THREE.BoxGeometry(0.9, 0.04, 1.0), M.dark);
    chute.position.set(1.28, 0.3, 0);
    chute.rotation.z = -0.4;
    root.add(chute);

    /* ---------- eccentric shaft and flywheels ---------- */
    const shaft = new THREE.Group();
    shaft.position.set(OX, OY, 0);
    root.add(shaft);
    const shaftMat = M.steel;
    [-1, 1].forEach((s) => {
      const seg = part(zCyl(0.07, 0.72, 20), shaftMat);
      seg.position.z = s * 0.7;
      shaft.add(seg);
    });
    const ecc = part(zCyl(0.2, 0.58, 28), M.copper);
    ecc.position.set(E, 0, 0);
    shaft.add(ecc);
    const eccMark = markLine(0.1, 0.2);
    eccMark.position.set(E, 0, 0.3);
    shaft.add(eccMark);
    const flywheels = [];
    [-1, 1].forEach((s) => {
      const fw = new THREE.Group();
      fw.position.z = s * 0.98;
      shaft.add(fw);
      fw.add(part(flywheelGeo(0.66, 0.11), M.steel));
      const hub = part(zCyl(0.14, 0.16, 18), M.dark);
      hub.position.z = s * 0.02;
      fw.add(hub);
      const mark = markLine(0.16, 0.5);
      mark.position.z = 0.07 * s;
      fw.add(mark);
      flywheels.push(fw);
    });

    /* ---------- swing jaw ---------- */
    const jaw = new THREE.Group();
    root.add(jaw);
    const pitmanPts = [
      [-0.2, 0.02], [0.16, -0.12],
      [FT[0] - P0X - 0.12, FT[1] - P0Y + 0.04],
      [FB[0] - P0X - 0.12, FB[1] - P0Y + 0.08],
      [TX - P0X + 0.12, TY - P0Y + 0.14],
      [TX - P0X - 0.16, TY - P0Y],
      [-0.26, -0.62],
    ];
    const pitShape = new THREE.Shape();
    pitmanPts.forEach((p, i) => (i ? pitShape.lineTo(p[0], p[1]) : pitShape.moveTo(p[0], p[1])));
    jaw.add(part(extrude(pitShape, 0.86), M.alloy));
    const dieMat = toon('#9aa6b5', { side: THREE.DoubleSide });
    const movingLiner = part(linerGeo(FT, FB, 0.08, 0.048, 8, JAW_W + 0.04, true).translate(-P0X, -P0Y, 0), dieMat);
    jaw.add(movingLiner);
    const bearing = part(new THREE.TorusGeometry(0.27, 0.058, 10, 28), M.alloy);
    jaw.add(bearing);
    const jawSeat = part(zCyl(0.09, 0.74, 16), M.steel);
    jawSeat.position.set(TX - P0X, TY - P0Y, 0);
    jaw.add(jawSeat);
    const lug = part(new THREE.SphereGeometry(0.046, 14, 10), M.dark);
    lug.position.set(TX - P0X + 0.04, TY - P0Y - 0.18, 0.36);
    jaw.add(lug);

    /* ---------- toggle plate ---------- */
    const toggle = new THREE.Group();
    root.add(toggle);
    toggle.add(part(new THREE.BoxGeometry(LT - 0.1, 0.055, 0.44), M.alloy));
    [-1, 1].forEach((s) => {
      const cap = part(zCyl(0.075, 0.52, 16), M.dark);
      cap.position.x = s * (LT / 2 - 0.02);
      toggle.add(cap);
    });

    /* ---------- tension rod and spring ---------- */
    const bracket = part(new THREE.BoxGeometry(0.18, 0.12, 0.16), M.dark);
    const SEAT = new THREE.Vector3(-1.02, 0.16, 0.36);
    bracket.position.copy(SEAT);
    root.add(bracket);
    const rod = part(new THREE.CylinderGeometry(0.02, 0.02, 1, 10).translate(0, 0.5, 0), M.steel, { outline: false });
    root.add(rod);
    const spring = part(kit.springGeometry(0.055, 8, 0.011), M.dark, { edges: false });
    root.add(spring);
    const up = new THREE.Vector3(0, 1, 0);
    const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();

    /* ---------- ore ---------- */
    const rockGroup = new THREE.Group();
    root.add(rockGroup);
    const flow = new THREE.Group();
    root.add(flow);
    const rocks = [];
    for (let i = 0; i < NROCK; i++) {
      const mat = toon('#d7ccbc');
      const mesh = part(new THREE.BoxGeometry(1, 0.72 + (i % 3) * 0.08, 0.78 + (i % 2) * 0.12), mat);
      rockGroup.add(mesh);
      const chipMat = toon('#d7ccbc');
      const chip = part(new THREE.BoxGeometry(1, 0.66, 0.7), chipMat, { edges: 46 });
      rockGroup.add(chip);
      rocks.push({ mesh, mat, chip, chipMat, i, spin: (i * 1.7) % 1 });
    }
    const feedStream = stream([
      new THREE.Vector3(0.86, 2.9, 0.02), new THREE.Vector3(0.8, 2.5, 0.04),
      new THREE.Vector3(0.74, 2.12, 0), new THREE.Vector3(0.66, 1.78, 0.05),
    ], C.feed, { parent: flow, count: 26, size: 5 });
    const finesX = fx(YD) - 0.12;
    const fines = stream([
      new THREE.Vector3(finesX, YD - 0.02, 0), new THREE.Vector3(finesX + 0.16, YD - 0.22, 0.05),
      new THREE.Vector3(finesX + 0.4, 0.22, 0.08), new THREE.Vector3(finesX + 0.62, 0.05, 0.14),
    ], C.drop, { parent: flow, count: 34, size: 4.5 });
    let feedOp = 0, finesOp = 0, lastTheta = state.theta;

    function placeAlong(obj, from, to, unitFromZero) {
      tmpB.copy(to).sub(from);
      const len = Math.max(0.02, tmpB.length());
      tmpB.multiplyScalar(1 / len);
      obj.position.copy(unitFromZero ? from : tmpA.copy(from).addScaledVector(tmpB, len / 2));
      obj.quaternion.setFromUnitVectors(up, tmpB);
      obj.scale.set(1, len, 1);
    }

    function pose(theta, dt, s) {
      const dTheta = theta - lastTheta;
      lastTheta = theta;
      const step = Math.abs(dTheta) < 180 ? dTheta : 0;
      const phi = s.phi[0];
      const alpha = mod(phi + ALPHA_OPEN, 360);
      const face = faceOfAlpha(alpha);
      const L = face.L;
      shaft.rotation.z = alpha * D2R;
      jaw.position.set(L.px, L.py, 0);
      jaw.rotation.z = L.ang - ANG0;
      const tang = Math.atan2(L.ty - FY, L.tx - FX);
      toggle.position.set((L.tx + FX) / 2, (L.ty + FY) / 2, 0);
      toggle.rotation.z = tang;

      lug.getWorldPosition(tmpA);
      placeAlong(rod, SEAT, tmpA, true);
      placeAlong(spring, SEAT, tmpA, true);
      springMid.x = (SEAT.x + tmpA.x) / 2;
      springMid.y = (SEAT.y + tmpA.y) / 2;
      springMid.z = (SEAT.z + tmpA.z) / 2;

      const p = mod(phi, 360);
      const ph = p >= B3 ? 3 : p >= B2 ? 2 : p >= B1 ? 1 : 0;
      rocks.forEach((rk) => {
        const v = rockVisual(theta, rk.i);
        const u = v.travel / ZONES;
        const y = YG + (YD - YG) * u + ((rk.i % 3) - 1) * 0.02;
        const alphaR = alpha;
        const f = faceOfAlpha(alphaR);
        const xm = xOn(f.top, f.bot, y);
        const xf = fx(y);
        const gap = Math.max(0.03, xf - xm);
        const width = Math.min(v.nominal, gap * 0.86);
        const appear = Math.min(1, v.travel / 0.16, (ZONES - v.travel) / 0.2);
        const show = width * Math.min(1, appear * 1.35);
        const stress = clamp01((v.nominal - width) / Math.max(0.04, v.nominal));
        rk.mat.color.copy(STONE).lerp(PALE, v.k * 0.45).lerp(RED, stress * 0.9);
        rk.mesh.visible = appear > 0.05;
        rk.mesh.scale.set(Math.max(0.02, show), Math.max(0.02, show * 0.78), Math.max(0.02, show * 0.82));
        rk.mesh.position.set((xm + xf) / 2, y, ((rk.i % 3) - 1) * 0.18);
        rk.mesh.rotation.set(0, rk.spin * 0.5 - 0.2, (rk.spin - 0.4) * 0.35 + (v.dropping ? (v.frac - 0.5) * 0.45 : 0));
        const chipOn = v.travel > 2.1 && v.k > 0.4 && appear > 0.45;
        rk.chip.visible = chipOn;
        if (chipOn) {
          rk.chipMat.color.copy(rk.mat.color);
          const cs = show * 0.42 * v.k;
          rk.chip.scale.set(cs, cs * 0.7, cs * 0.75);
          rk.chip.position.set(rk.mesh.position.x + 0.04, y - show * 0.42, rk.mesh.position.z + 0.14);
          rk.chip.rotation.z = -0.4 - rk.spin;
        }
      });

      feedOp += (((ph === 0 || (ph === 3 && dropFrac(phi) > 0.45)) ? 1 : 0) - feedOp) * Math.min(1, (dt || 0) * 6);
      finesOp += (((ph === 3) ? 1 : 0) - finesOp) * Math.min(1, (dt || 0) * 6);
      feedStream.advance(Math.max(0, step) * 0.0032);
      fines.advance(Math.max(0, step) * 0.004);
      feedStream.mat.opacity = feedOp * 0.9;
      fines.mat.opacity = finesOp * 0.9;
    }

    return {
      root,
      pose,
      setLayer(key, on) {
        if (key === 'frame') nearGroup.visible = on;
        if (key === 'rocks') { rockGroup.visible = on; flow.visible = on; }
      },
      callouts: [
        { n: 1, name: 'Estrutura', at: (v) => v.set(-1.05, 0.45, 0.86) },
        { n: 2, name: 'Mandíbula fixa', at: (v) => v.set(fx(1.35) + 0.04, 1.35, 0.42) },
        { n: 3, name: 'Mandíbula móvel', at: (v) => jaw.localToWorld(v.set(FT[0] - P0X - 0.02, FT[1] - P0Y - 0.22, 0.5)) },
        { n: 4, name: 'Eixo excêntrico', at: (v, st) => {
          const a = mod(st.phi[0] + ALPHA_OPEN, 360) * D2R;
          v.set(OX + Math.cos(a) * E, OY + Math.sin(a) * E, 0.34);
        } },
        { n: 5, name: 'Volante', at: (v) => v.set(OX, OY + 0.5, 0.98) },
        { n: 6, name: 'Placa de articulação', at: (v) => toggle.localToWorld(v.set(0, 0.04, 0.28)) },
        { n: 7, name: 'Tirante e mola', at: (v) => v.set(springMid.x, springMid.y, springMid.z) },
        { n: 8, name: 'Boca de alimentação', at: (v) => v.set((fx(YG) + FT[0]) / 2, YG + 0.06, 0.1) },
        { n: 9, name: 'Abertura fechada', at: (v, st) => {
          const f = faceOfAlpha(mod(st.phi[0] + ALPHA_OPEN, 360));
          const y = YD + 0.16;
          const xm = xOn(f.top, f.bot, y);
          v.set((xm + fx(y)) / 2, y, 0.42);
        } },
        { n: 10, name: 'Calços da APF', at: (v) => v.set(FX - 0.24, FY + 0.16, 0.22) },
      ],
      readouts: [
        { label: 'Eixo', value: ({ phi }) => `${Math.round(mod(phi, 360))}°` },
        { label: 'Descarga', value: ({ phi }) => {
          const mm = gapMm(phi);
          return mm < 120 + 10 ? { text: `${mm.toFixed(0)} mm`, cls: 'hot' } : `${mm.toFixed(0)} mm`;
        } },
        { label: 'Boca', value: ({ phi }) => `${gapeMm(phi).toFixed(0)} mm` },
        { label: 'Mordida', value: ({ phi }) => `${Math.abs(nipDeg(phi)).toFixed(0)}°` },
        { label: 'Mandíbula', value: ({ phi }) => (gapPhi(mod(phi + 3, 360)) < gapPhi(phi) ? { text: 'fechando', cls: 'on' } : 'abrindo') },
      ],
    };
  },
};
