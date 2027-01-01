/* ===== Toạ độ: bản đồ phác (1 km ~ 65 đơn vị) -> thế giới 3D (x4) ===== */
const MOBILE = Math.min(innerWidth, innerHeight) < 620 || (matchMedia('(pointer:coarse)').matches && innerWidth < 1100);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = 4, CX = 400, CY = 330;
const wx = sx => (sx - CX) * S, wz = sy => (sy - CY) * S;
const sxOf = x => x / S + CX, syOf = z => z / S + CY;
let seed = 1685;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- Đường nét địa lý ---------- */
function spline(pts, step = 4, closed = false) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), closed, 'centripetal');
  const n = Math.max(4, Math.ceil(c.getLength() / step));
  return c.getSpacedPoints(n).map(p => [p.x, p.z]);
}
function offsetLine(line, off) {
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] - dy / l * off, p[1] + dx / l * off];
  });
}
const RIVER = spline([[-300, -330], [-100, -215], [120, -120], [262, -45], [352, 30], [412, 112], [467, 205], [505, 290], [530, 370], [565, 440], [640, 515], [770, 590], [1100, 700]], 5);
const RIVER_W = 84;
const DIKE = offsetLine(RIVER, 52), DIKE_E = offsetLine(RIVER, -56);
const TO_LICH = spline([[485, 279], [452, 276], [430, 262], [405, 247], [362, 242], [310, 239], [270, 228], [215, 225], [170, 222], [132, 208], [114, 218], [104, 255], [104, 290], [100, 323], [110, 400], [150, 455], [215, 518], [262, 590], [300, 700], [330, 900]], 3);
const KIM_NGUU = spline([[100, 323], [160, 350], [230, 366], [281, 404], [305, 440], [318, 478], [345, 484], [423, 483], [460, 474], [491, 468], [525, 484], [560, 522], [612, 566], [690, 640], [760, 760], [800, 900]], 3);
const blob = (cx, cy, rx, ry, rot = 0, j = .1, n = 26) => {
  const o = []; const ph = rnd() * 9;
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.2832, k = 1 + j * (Math.sin(a * 3 + ph) * .6 + Math.sin(a * 5 + ph * 2) * .4);
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    o.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  } return o;
};
const LAKES = [blob(243, 136, 92, 70, .05, .1, 40), blob(340, 197, 15, 12, 0, .12), blob(434, 335, 15, 24, .1, .1), blob(464, 424, 13, 20, -.25, .12),
  blob(345, 425, 20, 15, .2, .15), blob(385, 440, 11, 14, 0, .15), blob(250, 395, 12, 8, .4, .15), blob(440, 455, 10, 7, 0, .2), blob(300, 375, 9, 7, 0, .2), blob(205, 318, 13, 7, .1, .2)];
const ISLES = [blob(313, 174, 9, 7, 0, .12), blob(434, 341, 3.3, 3.3, 0, .08)];
const SHOALS = [blob(497, 238, 9, 34, -.38, .16), blob(484, 345, 4.5, 21, -.25, .18), blob(405, 62, 9, 30, -.75, .15)];
const VILLAGES = [[70, 120], [95, 55], [170, 28], [262, 28], [52, 245], [48, 372], [92, 480], [165, 568], [185, 455], [252, 478], [300, 545], [375, 535], [438, 548], [530, 538, 'Mai Động'], [455, 512, 'Thanh Nhàn'], [520, 503, 'Lạc Trung'], [562, 172], [600, 245], [632, 322], [676, 402], [548, 92], [650, 150], [742, 282], [770, 430], [500, 20], [690, 60], [345, 630], [520, 640], [215, 660], [640, 690], [-20, 180], [0, 420], [60, 620], [800, 160], [200, 388], [155, 395], [840, 520], [430, 660]].map(v => ({ x: v[0], y: v[1], r: rr(13, 21), name: v[2] }));
const PONDS = [];
VILLAGES.forEach(v => { const n = 1 + (rnd() * 2.4 | 0); for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = v.r * rr(.3, 1.25); PONDS.push(blob(v.x + Math.cos(a) * d, v.y + Math.sin(a) * d * .8, rr(3, 7), rr(2, 4.5), rnd() * 3, .18, 16)); } });
[[492, 498], [482, 522], [500, 530], [478, 500], [470, 535], [505, 515]].forEach(p => PONDS.push(blob(p[0], p[1], rr(4, 7), rr(2.5, 4), rnd() * 3, .2, 16)));
[[430, 400], [392, 402]].forEach(p => PONDS.push(blob(p[0], p[1], 6, 3.4, 0, .12, 18)));
const WELL = [[316, 349], [320, 349], [320, 353], [316, 353]];

const HT = [[388, 253], [388, 326], [290, 326], [232, 340], [118, 314], [120, 232], [170, 231], [215, 234], [270, 238], [310, 248], [362, 251]];
const CUNG = [[306, 262], [380, 262], [380, 316], [306, 316]];
const PHU = [[376, 368], [450, 368], [450, 411], [376, 411]];
const VM = [[311, 338], [325, 338], [325, 366], [311, 366]];
const RAMPART = offsetLine(KIM_NGUU, -7).filter(p => p[0] < 512 && p[0] > 110 && p[1] < 485);

/* ---------- Phố ---------- */
const dikeX = y => { let b = DIKE[0], m = 1e9; for (const p of DIKE) { const d = Math.abs(p[1] - y); if (d < m && p[0] > 250) { m = d; b = p; } } return b[0]; };
const STREETS = [];
const YEND = 2026.99;
const street = (pts, w, o = {}) => { STREETS.push(Object.assign({ pts: pts.length > 2 ? spline(pts, 2) : spline([pts[0], [(pts[0][0] + pts[1][0]) / 2 + rr(-.6, .6), (pts[0][1] + pts[1][1]) / 2 + rr(-.6, .6)], pts[1]], 2), w, houses: 1, busy: 1 }, o)); };
[[271, 434], [278, 999], [285, 999], [292, 999], [299, 999], [306, 999], [313, 999]].forEach(([y, mx], i) => street([[392.5, y], [Math.min(mx, dikeX(y) - 1), y + rr(-1, 1.5)]], i === 2 ? 2.8 : 1.35, { busy: i === 2 ? 3 : 1.5 }));
[[403, 259], [416, 262], [429, 269], [440.5, 281]].forEach(([x, y0], i) => street([[x, y0], [x + 2.5, 318]], i === 1 ? 2.2 : 1.35, { busy: 1.5 }));
[206, 213, 220, 227, 234].forEach((y, i) => street([[i === 4 ? 372 : 352, y], [dikeX(y) - 1, y + 1]], 1.35, { busy: 1 }));
[[364, 205, 236], [380, 200, 239], [396, 203, 240], [408, 207, 243]].forEach(a => street([[a[0], a[1]], [a[0] + 1, a[2]]], 1.6, { busy: 1 }));
street([[369, 331], [392, 324], [414, 318.5], [444, 319]], 2.4, { busy: 1.6 });
street([[444, 319], [456, 345], [470, 378], [484, 420], [491, 463]], 2.2, { busy: 1 });
street([[458, 322], [466, 350], [481, 388], [497, 430], [505, 462]], 1.7, { busy: .7 });
[[335, 459, 467], [356, 462, 472], [392, 474, 485], [410, 481, 492], [440, 489, 501]].forEach(a => street([[a[1], a[0]], [a[2], a[0] + 1]], 1.5, { busy: .5 }));
street([[366, 331], [364, 360], [358, 400], [336, 440], [330, 474]], 2.2, { busy: .8 });
street([[362, 332], [338, 352], [310, 380], [286, 400]], 2, { busy: .7 });
street([[413, 414], [418, 445], [423, 478]], 2.2, { busy: .8 });
street([[364, 362], [374, 362], [420, 363], [453, 361]], 1.8, { busy: .8 });
street([[423, 489], [428, 520], [425, 560], [430, 640]], 1.6, { houses: .25, busy: .5 });
street([[491, 474], [498, 490], [500, 520], [520, 545], [560, 570]], 1.3, { houses: 0, busy: .3 });
street([[283, 406], [240, 430], [200, 440], [150, 480]], 1.5, { houses: .2, busy: .3 });
street(DIKE.filter(p => p[1] > 60 && p[1] < 520), 1.3, { houses: 0, busy: .5, dike: 1 });
const HOANG_ROAD = [[343, 318], [343, 322], [366, 322]];


/* ---------- Mốc năm của địa hình ---------- */
/* KY: năm mốc; KS: kiểu sông hồ của mốc; KM: có hào thành Vauban */
const KY = [1685, 1801, 1807, 1838, 1885, 1896, 1930, 1957, 1965, 1995, 2026], KS = [0, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9], KM = KY.map(y => y > 1805 && y < 1890), FS = k => FW[KS.lastIndexOf(k)];
const RX0 = -260, RY0 = -260, RW = 1240, RH = 1120;
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function geoCtx(w, h, x0 = RX0, y0 = RY0, rw = RW, rh = RH) { const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: false }); g.setTransform(w / rw, 0, 0, h / rh, -x0 * w / rw, -y0 * h / rh); g.lineCap = g.lineJoin = 'round'; return [c, g]; }
const trace = (g, pts, close) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); };
const strokeP = (g, pts, w, col) => { trace(g, pts); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
const fillP = (g, pts, col) => { trace(g, pts, true); g.fillStyle = col; g.fill(); };
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/* Dải đất bồi ở bờ Hà Nội và bãi giữa, tính theo khoảng lệch so với trục sông */
const secOf = (y0, y1) => RIVER.map((p, i) => i).filter(i => RIVER[i][1] >= y0 && RIVER[i][1] <= y1 && RIVER[i][0] > -60);
const normOf = i => { const a = RIVER[Math.max(0, i - 1)], b = RIVER[Math.min(RIVER.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l]; };
const offP = (i, o) => { const n = normOf(i); return [RIVER[i][0] + n[0] * o, RIVER[i][1] + n[1] * o]; };
const wob = i => Math.sin(i * .31) * .5 + Math.sin(i * .83 + 2) * .3 + Math.sin(i * .13 + 1) * .6;
function band(y0, y1, oOut, oIn, taperOut, j = 1.6) { const s = secOf(y0, y1), n = s.length - 1, A = [], B = []; s.forEach((i, k) => { const t = Math.min(1, Math.sin(Math.PI * clamp(k / n, .0, 1)) * 2.6), m = (oOut + oIn) / 2; B.push(offP(i, lerp(taperOut ? m : oOut, oIn, t) + wob(i) * j * t)); A.push(offP(i, taperOut ? lerp(m, oOut, t) + wob(i + 40) * j * t : oOut)); }); return A.concat(B.reverse()); }
const E_BANK = [[], [band(185, 250, 46, 36)], [band(-60, 244, 46, 30)], [band(-60, 250, 46, 28), band(330, 470, 46, 37)], [band(-60, 262, 46, 27), band(262, 480, 46, 33)], [band(-60, 500, 46, 20)], [band(-60, 510, 46, 17)], [band(-60, 510, 46, 16)], [band(-60, 515, 46, 15)], [band(-60, 515, 46, 14)]];
const E_ISLE = [[SHOALS[0], SHOALS[1]], [blob(495, 238, 12, 40, -.38, .16), blob(484, 345, 6, 26, -.25, .15)], [band(150, 320, 17, -10, 1), blob(486, 345, 5, 22, -.25, .15)], [band(160, 352, 19, -9, 1)], [band(130, 345, 17, -12, 1)], [band(85, 335, 11, -11, 1)], [band(70, 335, 10, -13, 1)], [band(70, 335, 10, -13, 1)], [band(60, 335, 10, -13, 1)], [band(55, 335, 10, -14, 1)]];
const HK2 = blob(433, 332, 11.5, 17.5, .1, .06), HV2 = blob(464, 426, 8, 12, -.25, .12), BM = blob(385, 441, 14, 17, 0, .1);
const CANAL = spline([[491, 472], [493, 515], [497, 582], [508, 650], [545, 760], [620, 900]], 3);
const CIT = (() => { const x0 = 313, x1 = 387, y0 = 251, y1 = 329, xm = 350, ym = 290, b = 5; return [[x0, y0], [xm - 12, y0], [xm - 7, y0 - b + 2], [xm + 7, y0 - b + 2], [xm + 12, y0], [x1, y0], [x1, ym - 13], [x1 + b - 2, ym - 8], [x1 + b - 2, ym + 8], [x1, ym + 13], [x1, y1], [xm + 13, y1], [xm + 8, y1 + b - 2], [xm - 8, y1 + b - 2], [xm - 13, y1], [x0, y1], [x0, ym + 13], [x0 - b + 1, ym + 8], [x0 - b + 1, ym - 8], [x0, ym - 13]]; })();
const MOAT = CIT.map(p => [p[0] + Math.sign(p[0] - 350) * 3.4, p[1] + Math.sign(p[1] - 290) * 3.1]);
const TO_W = TO_LICH.slice(TO_LICH.findIndex(p => p[0] < 112));
const KN_E = KIM_NGUU.filter(p => p[0] > 418);
function drawWater(g, k, col = '#fff', land = '#000', moat = k === 2 || k === 3) {
  strokeP(g, RIVER, RIVER_W, col);
  LAKES.forEach((l, i) => { if (i === 2 && k > 3) return fillP(g, HK2, col); if (i === 3) { if (k < 3) fillP(g, l, col); else if (k === 3) fillP(g, HV2, col); return; } if (i === 5 && k > 5) return fillP(g, BM, col); if ((i === 7 && k > 4) || (i === 8 && k > 4)) return; fillP(g, l, col); });
  PONDS.forEach((l, i) => { const ph = i >= PONDS.length - 2; if (ph ? (i === PONDS.length - 2 && k > 3) : (k === 8 && i % 2) || (k === 9 && i % 5)) return; fillP(g, l, col); });
  fillP(g, WELL, col);
  if (k < 4) strokeP(g, TO_LICH, k < 3 ? 5.4 : 4.6, col); else strokeP(g, TO_W, k < 8 ? 5 : 4.2, col);
  if (k < 6) strokeP(g, KIM_NGUU, [5, 5, 5, 4.4, 4.2, 3.8][k], col); else if (k === 6) strokeP(g, KN_E, 3.4, col); else strokeP(g, CANAL, 4, col);
  if (moat) { trace(g, MOAT, true); g.lineWidth = 3.4; g.strokeStyle = col; g.stroke(); }
  E_BANK[k].forEach(p => fillP(g, p, land)); E_ISLE[k].forEach(p => fillP(g, p, land)); fillP(g, SHOALS[2], land); ISLES.forEach(l => fillP(g, l, land)); if (k > 3) { }
}
const MK = 1.5, MW = Math.round(RW * MK), MH = Math.round(RH * MK);
function toField(draw) {
  const c = canvas(MW, MH), g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(MK, 0, 0, MK, -RX0 * MK, -RY0 * MK); g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#000'; g.fillRect(RX0, RY0, RW, RH); draw(g);
  const d = g.getImageData(0, 0, MW, MH).data; let a = new Float32Array(MW * MH); for (let i = 0; i < a.length; i++) a[i] = d[i * 4];
  for (let q = 0; q < 4; q++) { const b = new Float32Array(a.length); for (let y = 0; y < MH; y++) { const r = y * MW; for (let x = 1; x < MW - 1; x++) b[r + x] = (a[r + x - 1] + a[r + x] + a[r + x + 1]) / 3; b[r] = a[r]; b[r + MW - 1] = a[r + MW - 1]; } const e = new Float32Array(a.length); for (let y = 0; y < MH; y++) { const r = y * MW, u = y ? r - MW : r, v = y < MH - 1 ? r + MW : r; for (let x = 0; x < MW; x++) e[r + x] = (b[u + x] + b[r + x] + b[v + x]) / 3; } a = e; }
  const o = new Uint8Array(a.length); for (let i = 0; i < o.length; i++) o[i] = a[i] + .5; return o;
}
const FW = []; let F_DA, F_DB;
const sample = (f, sx, sy) => {
  const x = clamp((sx - RX0) * MK - .5, 0, MW - 1.001), y = clamp((sy - RY0) * MK - .5, 0, MH - 1.001), i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * MW + i;
  return lerp(lerp(f[k], f[k + 1], u), lerp(f[k + MW], f[k + MW + 1], u), v) / 255;
};
let YEAR = 1685, KA = 0, KT = 0, DK = 0;
function setKeys(y) { let i = 0; while (i < KY.length - 2 && KY[i + 1] <= y) i++; KA = i; KT = clamp((y - KY[i]) / (KY[i + 1] - KY[i]), 0, 1); DK = sstep(1888, 1928, y); }
const waterAt = (sx, sy) => { const a = sample(FW[KA], sx, sy); return KT < .001 ? a : lerp(a, sample(FW[KA + 1], sx, sy), KT); };
const WATER_Y = -1;
const heightS = (sx, sy) => { const m = waterAt(sx, sy), d = lerp(sample(F_DA, sx, sy), sample(F_DB, sx, sy), DK); return lerp(.5 + d * 5.2 * (1 - m), -5.5, sstep(.22, .94, m)); };
const H = (x, z) => heightS(sxOf(x), syOf(z));

/* ---------- Đường mở sau này (năm mở) ---------- */
const ROADS = [];
const road = (y, w, pts, o = {}) => ROADS.push(Object.assign({ y, w, pts: spline(pts, 3) }, o));
/* phố Pháp */
road(1886, 2.6, [[366, 339], [412, 351.5], [448, 358], [465, 363]], { f: 1 }); road(1892, 2.3, [[364, 351], [418, 366], [474, 381]], { f: 1 }); road(1893, 2.3, [[360, 363], [418, 379], [478, 395]], { f: 1 }); road(1895, 2.6, [[360, 376], [418, 392], [484, 411]], { f: 1 }); road(1898, 2, [[360, 390], [380, 394], [404, 408], [440, 418], [478, 428]], { f: 1 }); road(1902, 2.2, [[358, 412], [400, 424], [426, 430], [456, 436]], { f: 1 });
road(1890, 2.5, [[441, 358], [436, 400], [430, 440], [423, 481]], { f: 1 }); road(1893, 2.2, [[424, 353], [421, 392], [417, 430], [412, 468]], { f: 1 }); road(1894, 2.2, [[406, 350], [403, 386], [401, 424]], { f: 1 }); road(1892, 2.2, [[454, 322], [455, 360], [450, 400], [446, 434]], { f: 1 }); road(1896, 2, [[389, 346], [386, 384], [382, 414]], { f: 1 }); road(1895, 2, [[466, 366], [464, 400], [461, 432]], { f: 1 }); road(1898, 2, [[374, 342], [372, 380], [368, 412]], { f: 1 });
road(1899, 2.2, [[461, 432], [476, 448], [490, 463]], { f: 1 });
road(1886, 2, blob(433, 332, 15, 21, .1, .04, 24).concat([[448, 334]]), { loop: 1 });
road(1891, 2.6, [[366, 331], [357, 352], [353, 390], [350, 430], [348, 478]], {});
/* Ba Đình */
road(1897, 2.6, [[372, 337], [343, 331.5], [322, 318], [319, 296], [318, 262]], { f: 1 }); road(1897, 2.6, [[398, 249], [362, 245], [318, 243]], { f: 1 }); road(1898, 2.2, [[331, 247], [332, 290], [333, 322]], { f: 1 }); road(1898, 2.2, [[380, 249], [381, 290], [380, 334]], { f: 1 }); road(1898, 2, [[300, 334], [343, 334], [366, 338]], { f: 1 }); road(1900, 2, [[396, 237], [360, 233], [324, 228], [300, 236]], { f: 1 }); road(1905, 2.2, [[318, 262], [304, 250], [300, 238]], { f: 1 });
road(1905, 2, [[300, 238], [262, 232], [215, 227], [160, 222], [122, 208]], {}); road(1900, 2, [[319, 300], [296, 306], [262, 316]], { f: 1 });
/* đường vành đai, trục ra ngoại ô */
road(1905, 2.2, [[366, 334], [330, 342], [300, 332], [262, 324], [210, 330], [160, 326], [106, 322], [40, 318], [-60, 300], [-180, 282]], {}); road(1905, 2.2, [[300, 362], [284, 400], [250, 462], [215, 516], [150, 600], [60, 700], [-40, 800]], {}); road(1905, 2.2, [[348, 478], [346, 560], [343, 660], [340, 840]], {}); road(1920, 2.2, [[423, 489], [429, 540], [431, 610], [440, 700]], {});
road(1958, 2.6, [[276, 398], [306, 436], [326, 474], [360, 483], [423, 483], [456, 476], [491, 468], [520, 469]], {}); road(1960, 2.2, [[429, 572], [470, 576], [497, 582], [548, 578], [600, 566]], {}); road(1975, 2.6, [[296, 334], [270, 372], [226, 428], [188, 462], [140, 490]], {}); road(1985, 2.4, [[215, 518], [270, 524], [346, 530], [429, 540]], {}); road(1992, 2.6, [[160, 326], [166, 380], [188, 462], [215, 518]], {}); road(1994, 2.6, [[262, 316], [256, 276], [250, 230]], {}); road(1985, 2.4, [[106, 322], [104, 262], [112, 205], [150, 110], [180, 30]], {}); road(1985, 2.2, [[112, 205], [40, 200], [-60, 196], [-170, 190]], {}); road(2003, 3, [[-52, 120], [-56, 260], [-34, 400], [40, 540], [140, 640], [300, 720], [420, 760]], {}); road(2004, 2.8, [[140, 490], [60, 450], [-34, 400], [-140, 380]], {}); road(2014, 2.8, [[106, 322], [90, 250], [70, 150], [110, 20], [165, -45]], {}); road(1999, 2.2, [[336, 150], [300, 60], [230, 40], [150, 60], [122, 130], [130, 190]], { lake: 1 });
road(1990, 1.7, [[486.5, 474], [488.5, 515], [492.5, 582], [503, 650]], { kn: 1 }); road(2001, 1.7, [[496, 474], [497.5, 515], [501.5, 582], [512, 650]], { kn: 1 });
road(1965, 2, [[505, 486], [540, 512], [566, 540]], {}); road(1985, 1.7, [[452, 496], [474, 502], [489, 506]], {}); road(1970, 1.8, [[520, 469], [560, 505], [606, 545]], {});
/* Gia Lâm */
road(1903, 2.4, [[532, 192], [580, 176], [640, 186], [740, 214], [880, 250]], { e: 1 }); road(1986, 2.4, [[560, 262], [590, 236], [622, 190]], { e: 1 }); road(2005, 2.4, [[700, 486], [690, 400], [660, 320], [610, 262], [560, 262]], { e: 1 }); road(2008, 2.2, [[640, 186], [660, 320], [760, 380]], { e: 1 }); road(2012, 2.2, [[215, -128], [330, -140], [500, -60]], { e: 1 });
const BD = offsetLine(RIVER, 31).filter(p => p[1] > 205 && p[1] < 500 && p[0] > 250); road(1962, 1.7, BD.filter((p, i) => i % 4 === 0), { out: 1 });
/* phố cũ bị thay khi mở phố Pháp */
STREETS.forEach(s => { const a = s.pts[0], b = s.pts[s.pts.length - 1]; s.end = 9999; if (!s.dike && (a[1] > 326 || b[1] > 400) && b[0] > 335 && a[0] < 480 && b[1] < 500) s.end = 1891; });
const RAIL = spline([[340, 840], [342, 660], [344, 560], [345, 478], [349, 410], [352, 368], [358, 346], [376, 332], [389.5, 322], [391, 290], [393, 262], [404, 246], [428, 234.5]], 3);

/* ---------- Năm một nơi trở thành phố ---------- */
const CITY = [[350, 204], [398, 196], [416, 205], [446, 262], [466, 322], [500, 400], [516, 455], [492, 463], [423, 476], [330, 474], [300, 430], [290, 400], [312, 372], [330, 352], [360, 332], [391, 327], [391, 253], [350, 236]];
const polyHit = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const inCity = (x, y) => polyHit(CITY, x, y);
const PARKS = [rect(366, 424, 404, 462), rect(294, 244, 309, 257), blob(213, 322, 20, 13, 0, .1), rect(300, 268, 317, 302)];
const nz = (x, y) => { const h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = t => t * t * (3 - 2 * t); return lerp(lerp(h(i, j), h(i + 1, j), f(u)), lerp(h(i, j + 1), h(i + 1, j + 1), f(u)), f(v)); };
const RCO = RIVER.filter((p, i) => i % 2 === 0);
function riverOff(x, y) { let m = 1e9, b = 0; for (let i = 0; i < RCO.length; i++) { const d = (RCO[i][0] - x) ** 2 + (RCO[i][1] - y) ** 2; if (d < m) { m = d; b = i; } } const a = RCO[Math.max(0, b - 1)], c = RCO[Math.min(RCO.length - 1, b + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); return (-(x - RCO[b][0]) * dy + (y - RCO[b][1]) * dx) / l; }
const stepY = (d, T) => { for (let i = 1; i < T.length; i++) if (d < T[i][0]) return lerp(T[i - 1][1], T[i][1], (d - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return 9999; };
function urbanYear(x, y) {
  const o = riverOff(x, y), n = nz(x * .045, y * .045) * 26 - 13 + (nz(x * .2 + 9, y * .2) * 10 - 5);
  if (o > 43 && o < 55) return y > 150 && y < 500 ? 1928 + n : 9999;
  if (o > 17 && o <= 43) return y > 120 && y < 490 && x > 300 ? 1972 + (43 - o) * .7 + n * .8 : 9999;
  if (o > -58 && o <= 17) return 9999;
  if (o > 0) { const d = Math.hypot((x - 420) * .92, y - 335); return stepY(d, [[0, 1885], [80, 1905], [120, 1938], [165, 1962], [215, 1979], [290, 1994], [380, 2006], [480, 2016], [560, 2030]]) + n; }
  return stepY(Math.hypot(x - 575, y - 200), [[0, 1915], [50, 1945], [110, 1978], [190, 1998], [290, 2010], [380, 2024], [420, 2040]]) + n;
}

/* ---------- Sơn mặt đất theo mốc ---------- */
const CX0 = 90, CY0 = 50, CW = 530, CH = 540;
let baseFar, baseMid;
function paddies(w, h, a) { const [c, g] = geoCtx(w, h, ...a); const keep = seed; seed = 777; g.fillStyle = '#7d8a47'; g.fillRect(RX0, RY0, RW, RH);
  const cols = ['#8ba04a', '#7c9745', '#98a552', '#6f8c42', '#a9a75a', '#87988a', '#b5a556', '#7f9a50', '#90a08c'];
  for (let y = RY0; y < RY0 + RH; y += 22) for (let x = RX0; x < RX0 + RW; x += 30) { g.save(); g.translate(x + 15 + rr(-3, 3), y + 11 + rr(-3, 3)); g.rotate(rr(-.22, .22) + (rnd() < .25 ? 1.57 : 0)); const n = 3 + (rnd() * 4 | 0), m = 1 + (rnd() * 3 | 0), W = 31, HH = 23, base = pick(cols); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { g.fillStyle = rnd() < .6 ? base : pick(cols); g.globalAlpha = .9; g.fillRect(-W / 2 + i * W / n + .25, -HH / 2 + j * HH / m + .25, W / n - .5, HH / m - .5); } g.restore(); } seed = keep; return c; }
const URB = []; /* lưới năm đô thị hoá, tính một lần */
function calcUrb() { for (let y = -130; y < 760; y += 6) for (let x = -230; x < 900; x += 6) { const u = urbanYear(x, y); if (u < 2027) URB.push([x, y, u, riverOff(x, y)]); } }
function paint(ki, mid) {
  const k = KS[ki], cit = KM[ki], Y = KY[ki], a = mid ? [CX0, CY0, CW, CH] : [RX0, RY0, RW, RH], w = mid ? (MOBILE ? 1280 : 2048) : (MOBILE ? 512 : 1024), h = mid ? w : Math.round(w * RH / RW); const base = mid ? (baseMid || (baseMid = paddies(w, h, a))) : (baseFar || (baseFar = paddies(w, h, a)));
  const [c, g] = geoCtx(w, h, ...a); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.restore(); const ks = seed; seed = 4242;
  const urbCol = Y < 1935 ? ['#96865f', '#9b8a60', '#8c8358'] : Y < 1980 ? ['#948a72', '#8b8672', '#82835f'] : ['#8f8b84', '#86837d', '#98928a', '#7f8272'];
  const urb = out => { g.globalAlpha = .85; for (const u of URB) if (u[2] <= Y && (u[3] < 43.5 && u[3] > 0) === out) { g.fillStyle = urbCol[(u[0] * 7 + u[1] * 3 & 1023) % urbCol.length]; g.beginPath(); g.arc(u[0], u[1], 5.2, 0, 7); g.fill(); } g.globalAlpha = 1; };
  VILLAGES.forEach(v => { for (let q = 0; q < 4; q++) { g.globalAlpha = .4; fillP(g, blob(v.x, v.y, v.r * (1.15 - q * .1), v.r * (.95 - q * .1), 0, .12), '#8d8452'); } }); g.globalAlpha = 1;
  urb(false);
  for (let q = 0; q < 4; q++) { g.globalAlpha = .35; g.lineWidth = 16 - q * 4; g.strokeStyle = '#8f8658'; trace(g, CITY, true); g.stroke(); } g.globalAlpha = 1; fillP(g, CITY, Y < 1900 ? '#9b8a60' : Y < 1960 ? '#9a8c6c' : '#918b80');
  const pc = Y < 1900 ? ['#7f8a4c', '#8a7a52', '#a8976c', '#748246'] : ['#7f8a5c', '#8d8674', '#a29a88', '#808668'];
  for (let i = 0; i < 700; i++) { const x = rr(300, 510), y = rr(196, 475); g.globalAlpha = .35; fillP(g, blob(x, y, rr(1, 4), rr(1, 3), rnd() * 3, .2, 9), pick(pc)); } g.globalAlpha = 1;
  if (k < 2 && !cit) { fillP(g, HT, '#8f9458'); fillP(g, rect(130, 250, 225, 303), k ? '#929659' : '#ab9a6c'); if (!k) fillP(g, rect(140, 262, 214, 291), '#bda97a'); fillP(g, CUNG, '#a99c78'); fillP(g, rect(322, 289, 364, 312), '#b9a688'); fillP(g, rect(340, 272, 346, 326), '#c0ae90'); strokeP(g, HOANG_ROAD, 3, '#c0ae90'); strokeP(g, [[306, 292], [226, 284]], 2.4, '#b9a67c'); strokeP(g, [[380, 288], [392, 288]], 3, '#c0ae90'); }
  else if (cit) { trace(g, MOAT, true); g.lineWidth = 9; g.strokeStyle = '#87905a'; g.stroke(); fillP(g, CIT, '#8d9257'); fillP(g, rect(322, 262, 366, 318), '#a69a76'); [[[350, 249], [350, 330]], [[314, 290], [386, 290]], [[333, 290], [333, 328]], [[371, 290], [371, 328]]].forEach(r => strokeP(g, r, 2, '#b9a67c')); }
  else { fillP(g, rect(312, 247, 390, 334), Y < 1960 ? '#8d9262' : '#858d64'); fillP(g, rect(334, 258, 368, 318), '#9d987f'); fillP(g, rect(306, 272, 317, 300), k > 6 ? '#7f9a4f' : '#98966b'); if (k > 6) { g.strokeStyle = '#b9b3a4'; for (let i = 0; i < 9; i++) strokeP(g, [[306, 273 + i * 3.3], [317, 273 + i * 3.3]], .35, '#b9b3a4'); strokeP(g, [[305, 271], [305, 301]], 2.6, '#aaa59a'); } fillP(g, PARKS[1], '#5f7f3f'); }
  if (!k) { fillP(g, PHU, '#a89a70'); fillP(g, rect(398, 382, 428, 408), '#b8a688'); } else if (k < 4) { fillP(g, PHU, '#948a5c'); }
  fillP(g, VM, '#8a9058'); strokeP(g, [[318, 366], [318, 340]], 1.6, '#b8a688');
  if (k > 5) { fillP(g, PARKS[0], '#6f8f45'); fillP(g, PARKS[2], '#6f8f45'); } if (k > 3) { trace(g, HK2, true); g.lineWidth = 7; g.strokeStyle = '#6f8747'; g.stroke(); }
  const rc = Y < 1890 ? '#b6a27a' : Y < 1925 ? '#aba089' : Y < 1960 ? '#8d887c' : '#6b6a69', re = Y < 1890 ? '#8b7a55' : Y < 1960 ? '#948a72' : '#a39d92';
  const LK = k > 3 ? 8.5 : 3; LAKES.forEach((l, i) => { if (i === 2 && k > 3) return; if (i === 3 && k > 3) return; if ((i === 7 || i === 8) && k > 4) return; trace(g, i === 3 && k === 3 ? HV2 : l, true); g.lineWidth = i ? 3 : LK * .6; g.strokeStyle = '#6f7d44'; g.stroke(); });
  if (k < 4) strokeP(g, TO_LICH, 7.5, '#7c7c4c'); else { strokeP(g, TO_LICH.slice(0, TO_LICH.length - TO_W.length + 2), 6, urbCol[1]); strokeP(g, TO_W, k < 8 ? 7.2 : 6.6, k < 8 ? '#7c7c4c' : '#a8a49a'); }
  if (k < 7) strokeP(g, k === 6 ? KN_E : KIM_NGUU, 7, '#76804a'); else strokeP(g, CANAL, 6.4, k < 8 ? '#9b8f6c' : '#aaa69c');
  const both = STREETS.filter(s => Y < s.end && !s.dike).concat(ROADS.filter(r => r.y <= Y + 1 && !r.out)); both.forEach(s => strokeP(g, s.pts, s.w + .9, re)); both.forEach(s => strokeP(g, s.pts, s.w, s.y && s.y > 1950 && Y < 1966 ? '#8d887c' : rc));
  if (Y < 1890) STREETS.forEach(s => { if (s.w > 2) { g.setLineDash([.5, .35]); strokeP(g, s.pts, s.w * .55, '#a5765a'); g.setLineDash([]); } }); if (Y > 1960) ROADS.forEach(r => { if (r.w > 2.1 && r.y <= Y + 1) { g.setLineDash([1, 1.2]); strokeP(g, r.pts, .13, '#d8d4c6'); g.setLineDash([]); } });
  if (k > 4) { strokeP(g, RAIL, 2.4, '#8d8474'); strokeP(g, RAIL, .8, '#5f574c'); }
  const dg = k < 7 ? '#7f8a46' : '#8b9168', dt = k < 5 ? '#b39b70' : rc; strokeP(g, DIKE, 5.2, dg); strokeP(g, DIKE_E, 5, '#7f8a46'); strokeP(g, DIKE, k < 5 ? 1.1 : 2.6, dt); strokeP(g, DIKE_E, 1, k < 7 ? '#a8986c' : rc); if (k < 4) strokeP(g, RAMPART, 4.2, '#7a7a45');
  const bank = offsetLine(RIVER, 43), bankE = offsetLine(RIVER, -43); g.globalAlpha = .55; strokeP(g, bank, 11, '#b99f74'); strokeP(g, bankE, 13, '#b99f74'); g.globalAlpha = 1; strokeP(g, bank, 6, '#c4aa7d'); strokeP(g, bankE, 7, '#c4aa7d');
  drawWater(g, k, '#5b5136', '#cdb487', cit);
  const green = k < 2 ? 0 : k < 5 ? .35 : .9; E_BANK[k].forEach(p => { g.globalAlpha = green; fillP(g, p, '#94995a'); g.globalAlpha = 1; trace(g, p, true); g.lineWidth = 1.6; g.strokeStyle = '#cbb384'; g.stroke(); }); E_ISLE[k].forEach(p => { g.save(); trace(g, p, true); g.clip(); g.globalAlpha = green; fillP(g, p, '#8d9a55'); if (k > 4) for (let i = 0; i < 500; i++) { g.globalAlpha = .6; const x = rr(330, 540), y = rr(50, 345); g.fillStyle = pick(['#7f9a4c', '#a0a55c', '#6f8f45', '#b5a968', '#5f7f3f']); g.fillRect(x, y, rr(3, 7), rr(2, 4)); } g.restore(); g.globalAlpha = 1; trace(g, p, true); g.lineWidth = 2; g.strokeStyle = '#cbb384'; g.stroke(); });
  ISLES.forEach(l => fillP(g, l, '#8c9056')); urb(true); if (k > 4) { strokeP(g, bank, 9, urbCol[0]); strokeP(g, DIKE, 5.2, dg); strokeP(g, DIKE, 2.6, dt); } ROADS.forEach(r => { if (r.out && r.y <= Y + 1) strokeP(g, r.pts, r.w, rc); });
  seed = ks; return c;
}
function paintWater() {
  const [c, g] = geoCtx(1240, 1120); g.fillStyle = '#56745a'; g.fillRect(RX0, RY0, RW, RH);
  LAKES.slice(0, 6).forEach(l => { trace(g, l, true); g.lineWidth = 8; g.strokeStyle = g.fillStyle = '#3f7a78'; g.stroke(); g.fill(); });
  for (let k = 0; k < 6; k++) { g.globalAlpha = .3; strokeP(g, RIVER, RIVER_W + 22 - k * 9, '#9c6a4c'); } g.globalAlpha = .5; strokeP(g, RIVER, 26, '#a5714f'); g.globalAlpha = 1;
  return c;
}

/* ---------- Ô chiếm chỗ ---------- */
const OX = 60, OY = -20, ON = 1280;
const occI = (x, z) => { const i = Math.floor((sxOf(x) - OX) * 2), j = Math.floor((syOf(z) - OY) * 2); return i < 0 || j < 0 || i >= ON || j >= ON ? -1 : j * ON + i; };
function occCanvas(draw) { const c = canvas(ON, ON), g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(2, 0, 0, 2, -OX * 2, -OY * 2); g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#000'; g.fillRect(OX, OY, 640, 640); draw(g); const d = g.getImageData(0, 0, ON, ON).data, o = new Uint8Array(ON * ON); for (let i = 0; i < o.length; i++) o[i] = d[i * 4] > 90 ? 1 : 0; return o; }
const grow = (g, p, w) => { fillP(g, p, '#f00'); trace(g, p, true); g.lineWidth = w; g.strokeStyle = '#f00'; g.stroke(); };
let OCC = occCanvas(g => {
  drawWater(g, 0, '#f00', '#f00'); strokeP(g, RIVER, RIVER_W + 9, '#f00'); strokeP(g, TO_LICH, 7, '#f00'); strokeP(g, KIM_NGUU, 6.4, '#f00'); LAKES.forEach(l => grow(g, l, 2.4));
  strokeP(g, DIKE, 4.6, '#f00'); strokeP(g, DIKE_E, 4.6, '#f00'); strokeP(g, RAMPART, 4, '#f00'); [HT, CUNG, PHU, VM].forEach(p => grow(g, p, 2));
  [rect(394, 326, 414, 348), rect(310, 210, 328, 228), rect(402, 197, 420, 211.5), rect(431, 272, 447, 287), rect(458, 338, 474, 356), rect(486, 506, 497, 518)].forEach(p => fillP(g, p, '#f00')); STREETS.forEach(s => strokeP(g, s.pts, s.w + .5, '#f00'));
});
function rectCells(x, z, w, d, r, fn) { const c = Math.cos(r), s = Math.sin(r), nx = Math.max(2, Math.ceil(w / 1.6)), nz = Math.max(2, Math.ceil(d / 1.6)); for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const a = (i / nx - .5) * w, b = (j / nz - .5) * d; if (fn(occI(x + a * c + b * s, z - a * s + b * c)) === false) return false; } return true; }
const isFree = (x, z, w, d, r) => rectCells(x, z, w, d, r, k => k >= 0 && !OCC[k]);
const occupy = (x, z, w, d, r) => rectCells(x, z, w, d, r, k => { if (k >= 0) OCC[k] = 1; });
/* mọi vật cản có năm tồn tại, dùng cho đi bộ và để nhà mới né công trình */
const BLOCKS = []; let LB = -9999, LE = 9999;
const mark = (x, z, w, d, r) => { BLOCKS.push([x, z, w, d, r, LB, LE]); if (LB < 1690) occupy(x, z, w, d, r); };
