requestAnimationFrame(()=>setTimeout(async()=>{try{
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

/* ===== Bộ dựng hình gộp, mái cong, nhà, cây, thuyền ===== */
class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.l = []; this.m = new THREE.Matrix4(); this.stack = []; }
  at(x, y, z, ry = 0) { this.m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)); return this; }
  geo(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    if (g.index) g = g.toNonIndexed(); const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)).premultiply(this.m);
    const nm = new THREE.Matrix3().getNormalMatrix(m), P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Color(col);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b); this.l.push(LB, LE); } return this;
  }
  box(w, h, d, col, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { return this.geo(G_BOX, col, x, y + h / 2, z, rx, ry, rz, w, h, d); }
  cyl(r, h, col, x = 0, y = 0, z = 0, seg = 6, r2 = r) { return this.geo(new THREE.CylinderGeometry(r2, r, h, seg), col, x, y + h / 2, z); }
  quad(a, b, c, d, col, col2) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), C = new THREE.Vector3(...c), D = new THREE.Vector3(...d); [A, B, C, D].forEach(v => v.applyMatrix4(this.m)); const n = B.clone().sub(A).cross(D.clone().sub(A)); if (n.lengthSq() < 1e-9) n.copy(C.clone().sub(B).cross(D.clone().sub(B))); n.normalize(); const k = new THREE.Color(col), k2 = new THREE.Color(col2 || col);
    [[A, k], [B, k], [C, k2], [A, k], [C, k2], [D, k2]].forEach(([v, q]) => { this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(q.r, q.g, q.b); this.l.push(LB, LE); }); return this; }
  life(a, e) { LB = a; LE = e; return this; }
  out() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); if (this.keepLife) g.setAttribute('aLife', new THREE.Float32BufferAttribute(this.l, 2)); return g; }
}
/* hộp không có mặt đáy, vì đáy nhà không bao giờ thấy */
const G_FULL = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), G_BOX = new THREE.BufferGeometry(); ['position', 'normal'].forEach(k => { const a = G_FULL.attributes[k].array, o = []; for (let i = 0; i < 36; i++) if (i < 18 || i >= 24) o.push(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); G_BOX.setAttribute(k, new THREE.Float32BufferAttribute(o, 3)); });
/* mái bốn phía, góc đao cong */
function roof(b, w, d, h, y, col, lift = 1.4, x0 = 0, z0 = 0) {
  const rx = Math.max(w * .12, (w - d) / 2 + d * .12), N = 8, M = 4, dark = new THREE.Color(col).multiplyScalar(.62).getStyle(), mid = new THREE.Color(col).multiplyScalar(.9).getStyle();
  const P = (f, u, v) => { const t = u * 2 - 1, k = Math.pow(Math.abs(t), 4) * (1 - v) * (1 - v), e = 1 + .05 * k; let ex, ez, tx, tz; if (f < 2) { ex = t * w / 2 * e; ez = (f ? -1 : 1) * d / 2 * e; tx = t * rx; tz = 0; } else { ex = (f === 2 ? 1 : -1) * w / 2 * e; ez = t * d / 2 * e; tx = (f === 2 ? 1 : -1) * rx; tz = 0; } return [x0 + lerp(ex, tx, v), y + h * Math.pow(v, 1.45) + lift * k, z0 + lerp(ez, tz, v)]; };
  for (let f = 0; f < 4; f++) for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N, v0 = j / M, v1 = (j + 1) / M; const a = P(f, u0, v0), q = P(f, u1, v0), c = P(f, u1, v1), e = P(f, u0, v1); const fl = f === 1 || f === 2; const cl = i % 2 ? col : mid; fl ? b.quad(q, a, e, c, cl) : b.quad(a, q, c, e, cl); }
  b.box(w * .95, .25, d * .95, '#4a3222', x0, y - .1, z0); b.box(rx * 2 + .8, .7, .8, dark, x0, y + h - .25, z0);
  if (lift > .5) [-1, 1].forEach(s => b.box(1.5, 1, .6, dark, x0 + s * (rx + .7), y + h, z0, 0, 0, s * .6));
}
function hall(b, x, z, ry, o) {
  const { w, d, h = 5, roofC = '#8a4a33', tiers = 1, base = 1.2, col = '#7d2a20', wall = '#6a4630', stair = 1, open = 0 } = o, y = o.y ?? .4; b.at(x, y, z, ry);
  b.box(w + 3, base, d + 3, '#a79a84'); if (stair) b.box(Math.min(8, w * .25), base * .55, 3, '#b8ab95', 0, 0, d / 2 + 2.6);
  const nx = Math.max(2, Math.round(w / 5)), nz = Math.max(1, Math.round(d / 6));
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (i === 0 || j === 0 || i === nx || j === nz) b.cyl(.38, h, col, (i / nx - .5) * w, base, (j / nz - .5) * d);
  if (!open) { b.box(w - 3.2, h, d - 3.2, wall, 0, base, 0); for (let i = 0; i < nx - 1; i++) b.box(w / nx * .55, h * .72, .2, '#3a2418', (i - (nx - 2) / 2) * w / nx * .92, base + .2, d / 2 - 1.55); }
  let W = w + 4.4, D = d + 4.4, Y = base + h; const RH0 = D * .34;
  if (tiers > 1) { roof(b, W, D, RH0 * .72, Y, roofC, 1.5); for (let t = 1; t < tiers; t++) { const k = 1 - .3 * t, bw = w * k, bd = d * k; Y += RH0 * .5; b.box(bw, h * .72, bd, wall, 0, Y, 0); for (let i = 0; i <= nx; i++) [-1, 1].forEach(s => b.cyl(.3, h * .72, col, (i / nx - .5) * bw, Y, s * bd / 2)); Y += h * .72; W = bw + 4; D = bd + 4; roof(b, W, D, D * (t === tiers - 1 ? .42 : .28), Y, roofC, 1.4); } }
  else roof(b, W, D, RH0 * 1.15, Y, roofC, 1.4);
}
function wall(b, pts, h, t, col, gates = [], closed = true, cap = '#7c4a36') {
  const n = pts.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const A = [wx(pts[i][0]), wz(pts[i][1])], B = [wx(pts[(i + 1) % n][0]), wz(pts[(i + 1) % n][1])], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; let cuts = [[-t / 2, L + t / 2]];
    gates.forEach(g => { const px = wx(g[0]) - A[0], pz = wz(g[1]) - A[1], s = px * ux + pz * uz, o = Math.abs(-px * uz + pz * ux); if (o < 5 && s > 0 && s < L) cuts = cuts.flatMap(([a, e]) => s > a && s < e ? [[a, s - g[2]], [s + g[2], e]] : [[a, e]]); });
    cuts.forEach(([a, e]) => { if (e - a < .5) return; const s = (a + e) / 2, r = -Math.atan2(dz, dx), x = A[0] + ux * s, z = A[1] + uz * s; b.at(x, .2, z, r); b.box(e - a, h, t, col); b.box(e - a, .5, t + .8, cap, 0, h, 0); mark(x, z, e - a, t, r); }); }
}
function gate(b, sx, sy, ry, o = {}) {
  const { w = 26, d = 11, h = 8, arches = 3, roofC = '#8a4a33', tiers = 1, col = '#8a6654' } = o, x = wx(sx), z = wz(sy); b.at(x, .2, z, ry); const aw = arches === 3 ? [4, 6.4, 4] : [5.4], ax = arches === 3 ? [-7.6, 0, 7.6] : [0];
  let L = -w / 2; aw.forEach((a, i) => { const l = ax[i] - a / 2; b.box(l - L, h, d, col, (l + L) / 2, 0, 0); L = ax[i] + a / 2; const ah = i === 1 || arches === 1 ? h * .72 : h * .55; b.box(a, h - ah, d, col, ax[i], ah, 0); }); b.box(w / 2 - L, h, d, col, (w / 2 + L) / 2, 0, 0);
  b.box(w + 1, .7, d + 1, '#a98a70', 0, h, 0); const c = Math.cos(ry), s = Math.sin(ry); hall(b, x, z, ry, { w: w * .6, d: d * .62, h: 3.6, y: h + .9, base: .3, stair: 0, roofC, tiers, open: 1 });
  let L2 = -w / 2; [...aw.map((a, i) => [ax[i] - a / 2, ax[i] + a / 2]), [w / 2, 0]].forEach(([l, r]) => { const m = (L2 + l) / 2; mark(x + m * c, z - m * s, Math.max(.5, l - L2 - 1), d, ry); L2 = r; });
}
const blk = (sx, sy, w, d, r = 0) => mark(wx(sx), wz(sy), w, d, r);


/* nhà kiểu Pháp: tường vàng, cửa chớp xanh, mái ngói */
function colonial(b, sx, sy, r, o) {
  const { w, d, fl = 2, col = '#d9b566', rc = '#8a4a38', fh = 4.2, flat = 0, arc = 0 } = o, x = wx(sx), z = wz(sy), h = fl * fh; b.at(x, .3, z, r); b.box(w + 1.4, .8, d + 1.4, '#b9b0a0'); b.box(w, h, d, col, 0, .8, 0);
  for (let f = 0; f < fl; f++) { b.box(w + .5, .35, d + .5, '#efe6cf', 0, .8 + (f + 1) * fh - .35, 0); const n = Math.max(2, Math.floor(w / 3.6)); for (let i = 0; i < n; i++) [-1, 1].forEach(s => b.box(1.5, 2.4, .25, f || arc ? '#4c6f58' : '#5d4a3a', (i - (n - 1) / 2) * w / n, .8 + f * fh + .9, s * d / 2)); const m = Math.max(1, Math.floor(d / 4)); for (let i = 0; i < m; i++) [-1, 1].forEach(s => b.box(.25, 2.4, 1.5, '#4c6f58', s * w / 2, .8 + f * fh + .9, (i - (m - 1) / 2) * d / m)); }
  if (flat) b.box(w + 1, 1.1, d + 1, '#e6dcc2', 0, .8 + h, 0); else roof(b, w + 2.4, d + 2.4, Math.min(w, d) * .36, .8 + h, rc, 0); mark(x, z, w + 2, d + 2, r);
}
function slab(b, sx, sy, r, w, h, d, col, o = {}) { const x = wx(sx), z = wz(sy); b.at(x, .3, z, r); b.box(w, h, d, col); const n = Math.round(h / (o.fh || 3.6)); for (let i = 1; i < n; i++) b.box(w + .3, o.band || 1.3, d + .3, o.win || '#5b6d7c', 0, i * h / n + .6, 0); b.box(w * .5, 2.6, d * .5, '#8f8d88', 0, h, 0); mark(x, z, w, d, r); }
const beam = (b, A, B, t, col) => { const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz), ry = Math.atan2(dx, dz), rx = -Math.asin(dy / L); const e = new THREE.Euler(rx, ry, 0, 'YXZ'), q = new THREE.Quaternion().setFromEuler(e); const g = G_FULL.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2), q, new THREE.Vector3(t, t, L))); b.at(0, 0, 0); b.geo(g, col); };
const BRIDGES = {};
function bridge(b, id, A, B, o) {
  const a = [wx(A[0]), wz(A[1])], e = [wx(B[0]), wz(B[1])], L = Math.hypot(e[0] - a[0], e[1] - a[1]), ux = (e[0] - a[0]) / L, uz = (e[1] - a[1]) / L, nx = -uz, nz = ux, Y = o.y || 9, W = o.w || 8, P = (s, off, y) => [a[0] + ux * s + nx * off, y, a[1] + uz * s + nz * off], ramp = s => Math.min(Y, 4.6 + Math.min(s, L - s) * .09), N = Math.round(L / (o.span || 22)), st = L / N;
  BRIDGES[id] = { a, ux, uz, L, ramp, W };
  for (let i = 0; i < N; i++) { const s0 = i * st, s1 = s0 + st, sm = (s0 + s1) / 2; b.at(0, 0, 0); const q = [P(s0, -W / 2, ramp(s0)), P(s0, W / 2, ramp(s0)), P(s1, W / 2, ramp(s1)), P(s1, -W / 2, ramp(s1))]; b.quad(q[0], q[1], q[2], q[3], o.deck || '#77746e'); const lo = q.map(v => [v[0], v[1] - .9, v[2]]); b.quad(lo[1], lo[0], lo[3], lo[2], '#55524d'); b.quad(q[0], q[3], lo[3], lo[0], o.side || '#8d8a83'); b.quad(q[2], q[1], lo[1], lo[2], o.side || '#8d8a83');
    if (i && i % (o.pier || 1) === 0) { const p = P(s0, 0, 0), h = ramp(s0) + 6; b.at(p[0], -6.5, p[2], Math.atan2(-uz, ux)); b.box(o.pw || 2.4, h, W * .8, o.pc || '#a59f92'); }
    if (o.truss && s0 > 20 && s1 < L - 20) { const top = s => ramp(s) + o.truss(i, N, (s - s0) / st); [-1, 1].forEach(sd => { const w = sd * (W / 2 + (o.in ? -o.in : .2)), c = o.tc; beam(b, P(s0, w, top(s0)), P(sm, w, top(sm)), .5, c); beam(b, P(sm, w, top(sm)), P(s1, w, top(s1)), .5, c); beam(b, P(s0, w, ramp(s0)), P(s0, w, top(s0)), .42, c); beam(b, P(sm, w, ramp(sm)), P(sm, w, top(sm)), .3, c); beam(b, P(s0, w, top(s0)), P(sm, w, ramp(sm)), .3, c); beam(b, P(sm, w, ramp(sm)), P(s1, w, top(s1)), .3, c); }); beam(b, P(s0, -W / 2, top(s0)), P(s0, W / 2, top(s0)), .3, o.tc); } }
  if (o.cable) for (let i = 0; i < o.cable; i++) { const s = L * (.2 + .6 * (i + .5) / o.cable), hw = L * .6 / o.cable / 2, T = 46; [-1, 1].forEach(sd => { beam(b, P(s, sd * W * .75, -4), P(s, sd * .8, T), 1.5, '#d8d4ca'); for (let c = 1; c < 7; c++) [-1, 1].forEach(q => beam(b, P(s, sd * .6, T - 2 - c * 2), P(s + q * hw * (.95 - (6 - c) * 0 - c * .13 + .1), sd * W / 2, Y), .18, ['#d2b13c', '#c8533d', '#4f86b8', '#6b9a58', '#c77f3a'][i % 5])); }); beam(b, P(s, -.8, T), P(s, .8, T + 5), 1.4, '#d8d4ca'); }
}
const ROFF = (y, o) => { let m = 1e9, b = 0; RIVER.forEach((p, i) => { const d = Math.abs(p[1] - y); if (d < m) { m = d; b = i; } }); return offP(b, o); };
function viaduct(b, pts, Y, W, col) { const l = spline(pts, 6).map(p => [wx(p[0]), wz(p[1])]); for (let i = 1; i < l.length; i++) { const A = l[i - 1], B = l[i], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), nx = -dz / L * W / 2, nz = dx / L * W / 2; b.at(0, 0, 0); b.quad([A[0] - nx, Y, A[1] - nz], [A[0] + nx, Y, A[1] + nz], [B[0] + nx, Y, B[1] + nz], [B[0] - nx, Y, B[1] - nz], '#a9a69f'); b.quad([A[0] - nx, Y, A[1] - nz], [B[0] - nx, Y, B[1] - nz], [B[0] - nx, Y - 1.8, B[1] - nz], [A[0] - nx, Y - 1.8, A[1] - nz], col); b.quad([B[0] + nx, Y, B[1] + nz], [A[0] + nx, Y, A[1] + nz], [A[0] + nx, Y - 1.8, A[1] + nz], [B[0] + nx, Y - 1.8, B[1] + nz], col); b.at(A[0], .2, A[1], Math.atan2(-dz, dx)); b.box(1.8, Y - 1.6, 2.2, '#b5b2aa'); if (i % 9 === 4) { b.box(34, 6, W + 5, '#8fa3ae', 0, Y + .2, 0); b.box(37, .7, W + 9, '#5f7c8c', 0, Y + 6.2, 0); } } return l; }
const METRO_A = [[262, 338], [256, 372], [226, 422], [196, 470], [160, 530], [110, 600], [40, 690], [-40, 790]], METRO_B = [[112, 318], [60, 312], [0, 303], [-90, 292], [-190, 276]];
const PHUC = (y, o) => { const p = ROFF(y, o); return p; };
function buildLater(b, P, tile, royal, dark) {
  const Y = '#d8b367', W = '#e3d9c0';
  /* Văn Miếu: Khuê Văn Các */
  b.life(1805, 9999); hall(b, wx(318), wz(355), 0, { w: 7, d: 6, h: 5, roofC: tile, tiers: 2, open: 1, base: 1 });
  /* thành Vauban */
  b.life(1805, 1895); wall(b, CIT, 5.4, 3.4, '#8c7566', [[350, 248, 9], [390, 290, 9], [309, 290, 9], [371, 329, 8], [330, 329, 8]], true, '#7d6656'); [[390, 290, 1.57], [309, 290, 1.57], [371, 329, 0], [330, 329, 0]].forEach(g => gate(b, g[0], g[1], g[2], { arches: 1, w: 18, d: 9, h: 6.4, col: '#84705f' })); b.life(1805, 9999); gate(b, 350, 248, 0, { arches: 1, w: 20, d: 10, h: 7, col: '#84705f' });
  b.life(1805, 1895); [[322, 262], [322, 272], [376, 262], [376, 272], [322, 304], [376, 304], [376, 314]].forEach(p => P(p[0], p[1], 0, { w: 34, d: 11, h: 4, roofC: dark, base: .5 })); [[349, 258], [360, 258]].forEach(p => P(p[0], p[1], 0, { w: 30, d: 9, h: 4, roofC: '#8f7d54', base: .5 }));
  b.life(1816, 1886); P(343, 283, 0, { w: 46, d: 20, h: 6, roofC: tile, tiers: 1, base: 1, y: 3.5 }); b.life(1887, 9999); b.at(wx(343), 3.6, wz(282)); b.box(62, 7.4, 15, Y); roof(b, 66, 19, 5, 7.4, '#87493a', 0); for (let i = 0; i < 15; i++) [0, 1].forEach(f => [-1, 1].forEach(s => b.box(2, 2.3, .25, '#54725c', (i - 7) * 4, .7 + f * 3.6, s * 7.5)));
  /* Cột Cờ */
  b.life(1812, 9999); b.at(wx(343), .3, wz(322.6)); b.box(23, 3.1, 23, '#9a7763'); b.box(17, 3.3, 17, '#a07d68', 0, 3.1, 0); b.box(11.5, 3.6, 11.5, '#a5826c', 0, 6.4, 0); b.cyl(2.6, 13, '#a5826c', 0, 10, 0, 8, 2); b.cyl(2.5, 2.4, '#b08f78', 0, 23, 0, 8, 2.5); b.cyl(.18, 9, '#77716a', 0, 25.4, 0, 5); mark(wx(343), wz(322.6), 23, 23, 0); b.life(1954, 9999); b.at(wx(343), .3, wz(322.6)); b.box(6.4, 4, .15, '#c8321f', 3.3, 30, 0); b.cyl(0, .1, '#ffd23f', 3.3, 32, 0, 5); b.geo(new THREE.CylinderGeometry(.9, .9, .24, 5), '#ffd23f', 3.3, 32, 0, Math.PI / 2); 
  /* Đền Ngọc Sơn, cầu Thê Húc, tháp Rùa, Báo Ân */
  b.life(1841, 9999); hall(b, wx(437), wz(321.8), 0, { w: 11, d: 7, h: 3.8, roofC: tile, base: 1, stair: 0 }); b.life(1865, 9999); beam(b, [wx(440), 1, wz(322)], [wx(443), 3, wz(322.4)], .8, '#b23a28'); beam(b, [wx(443), 3, wz(322.4)], [wx(446), 1, wz(322.8)], .8, '#b23a28');
  b.life(1886, 9999); b.at(wx(434), .5, wz(341)); [[7.4, 3], [5.6, 2.6], [4, 2.4]].reduce((y, [w, h], i) => { b.box(w, h, w * .8, '#a9a08c', 0, y, 0); for (let k = -1; k < 2; k++) [-1, 1].forEach(s => b.box(w * .16, h * .55, .2, '#4b463c', k * w * .28, y + h * .18, s * w * .4)); b.box(w + .7, .4, w * .8 + .7, '#8d8472', 0, y + h - .1, 0); return y + h + .2; }, 0); roof(b, 4, 3.6, 1.6, 8.5, '#8d8472', .6);
  b.life(1842, 1888); P(456, 333, 0, { w: 34, d: 12, h: 5, roofC: tile, tiers: 2 }); P(456, 340, 0, { w: 30, d: 10, h: 4.6, roofC: tile }); P(456, 346, 0, { w: 24, d: 9, h: 4.4, roofC: dark }); [[449.5, 330], [449.5, 347], [463, 331], [463, 346]].forEach(p => { b.at(wx(p[0]), .3, wz(p[1])); [[4.2, 3.4], [3.3, 3], [2.4, 2.8]].reduce((y, [w, h]) => { b.box(w, h, w, '#b9ac90', 0, y, 0); b.box(w + .8, .4, w + .8, '#8d8472', 0, y + h, 0); return y + h + .4; }, 0); }); b.life(1846, 9999); b.at(wx(447.2), .3, wz(338)); [[4, 3.4], [3, 3], [2.2, 2.6]].reduce((y, [w, h]) => { b.box(w, h, w, '#b9ac90', 0, y, 0); b.box(w + .7, .35, w + .7, '#8d8472', 0, y + h, 0); return y + h + .3; }, 0);
  /* Nhượng địa Đồn Thủy và nhà công */
  b.life(1876, 9999); [[481, 388], [483, 396], [485, 404]].forEach((p, i) => colonial(b, p[0], p[1], .28, { w: 34, d: 12, fl: 2, col: i % 2 ? W : Y })); b.life(1886, 9999); { b.at(wx(400), .3, wz(340), Math.PI / 2); b.box(34, 13, 13, '#8d8980'); roof(b, 36, 15, 7, 13, '#5d5650', 0); [-1, 1].forEach(s => { b.box(6, 25, 6, '#959187', 17, 0, s * 5.2); b.box(6.8, .8, 6.8, '#7d796f', 17, 17, s * 5.2); b.box(6.8, .9, 6.8, '#7d796f', 17, 25, s * 5.2); [-1, 1].forEach(q => b.box(1, 2.4, 1, '#959187', 17 + q * 2.4, 25.9, s * 5.2 + q * 2.4)); for (let f = 0; f < 3; f++) b.box(.3, 4, 1.6, '#3b3935', 20.1, 4 + f * 7, s * 5.2); }); b.box(4, 16, 5, '#959187', 17.6, 0, 0); b.cyl(1.5, .3, '#3b3935', 19.8, 11, 0, 10); mark(wx(400), wz(340), 16, 40, 0); }
  b.life(1890, 9999); { b.at(wx(405), .3, wz(262)); for (let i = 0; i < 5; i++) { const x = (i - 2) * 13; b.box(12.4, 5.5, 34, '#c9bda0', x, 0, 0); b.geo(new THREE.CylinderGeometry(7.2, 7.2, 34.6, 3), '#7b6a5c', x, 6.6, 0, Math.PI / 2, Math.PI, 0, 1, 1, .62); b.box(12.6, 3.4, .5, W, x, 5.2, 17.2); b.box(7, 4.4, .3, '#4b4239', x, .2, 17.35); } mark(wx(405), wz(262), 66, 36, 0); }
  b.life(1894, 9999); colonial(b, 456, 336, 1.57, { w: 40, d: 13, fl: 3, col: Y, flat: 1 }); b.life(1902, 9999); { colonial(b, 357.5, 368, 1.5, { w: 30, d: 13, fl: 2, fh: 5, col: W, rc: '#6e5a52' }); [[357.8, 361], [357, 375]].forEach(p => colonial(b, p[0], p[1], 1.5, { w: 22, d: 10, fl: 2, col: Y })); }
  b.life(1906, 9999); colonial(b, 306, 262, 1.57, { w: 46, d: 24, fl: 3, fh: 5.2, col: '#dcae45', rc: '#7c6a5c' }); colonial(b, 377, 369, 1.3, { w: 40, d: 18, fl: 2, fh: 5, col: Y, rc: '#6b625a' }); b.life(1899, 1994); colonial(b, 394, 362, 1.3, { w: 38, d: 30, fl: 1, fh: 6, col: '#b8a77c' });
  b.life(1911, 9999); { const x = wx(469.5), z = wz(366); b.at(x, .3, z, -1.3); b.box(28, 13, 44, '#e0c98c'); roof(b, 30, 46, 6, 13, '#5f6a66', 0); b.box(24, 5, 26, '#d8bf80', 0, 13, -4); roof(b, 26, 28, 7, 18, '#5f6a66', 0); for (let i = 0; i < 7; i++) b.cyl(.8, 9.5, '#f0e6ca', (i - 3) * 3.7, 1.6, 22.8, 8); b.box(30, 1.6, 6, '#c9bb95', 0, 0, 23.5); [-1, 1].forEach(s => { b.cyl(3.4, 15, '#e0c98c', s * 12.5, 0, 20, 10); b.geo(new THREE.SphereGeometry(3.6, 10, 6, 0, 6.3, 0, 1.6), '#5f6a66', s * 12.5, 15, 20, 0, 0, 0, 1, 1.25, 1); }); mark(x, z, 46, 32, .27); }
  b.life(1919, 9999); colonial(b, 460, 349, 1.57, { w: 30, d: 15, fl: 3, col: Y, rc: '#5f6a66' }); b.life(1926, 9999); colonial(b, 471, 398, .2, { w: 40, d: 16, fl: 3, col: '#cfa655', rc: '#7c4a3a' }); b.life(1931, 9999); colonial(b, 481, 372, .25, { w: 36, d: 18, fl: 2, fh: 5, col: '#d2ab58', rc: '#85503c' }); colonial(b, 464, 340, 1.57, { w: 26, d: 17, fl: 3, fh: 4.6, col: '#cfc8b8', flat: 1 }); b.life(1932, 9999); colonial(b, 341, 239, 0, { w: 24, d: 11, fl: 2, fh: 5, col: '#c9a566' }); b.at(wx(345), .3, wz(239)); b.box(6, 20, 6, '#c9a566'); roof(b, 8, 8, 4, 20, '#85503c', .4);
  /* doanh trại trong thành cũ */
  b.life(1899, 9999); [[325, 258], [325, 272], [325, 302], [373, 262], [373, 276], [373, 300], [373, 314]].forEach(p => colonial(b, p[0], p[1], p[0] > 350 ? 0 : 1.57, { w: 38, d: 11, fl: 2, col: '#cdb06c' }));
  /* cầu */
  const cant = (i, N, t) => 5 + 5.2 * Math.pow(Math.abs(Math.cos(Math.PI * ((i + t) / 2))), 1.6); b.life(1902, 9999); bridge(b, 'lb', [428, 234.5], [532, 192], { y: 10, w: 9, span: 21, truss: cant, tc: '#6f6257', deck: '#6b655c', pc: '#a29a8a' });
  b.life(1985, 9999); bridge(b, 'cd', [450, 295], [560, 262], { y: 10.5, w: 13, span: 24, truss: () => 7, tc: '#8b9a9c', in: 2, pier: 2, pw: 3.4 }); b.life(2009, 9999); bridge(b, 'vt', ROFF(532, 62), ROFF(532, -70), { y: 12, w: 14, span: 28, deck: '#8b8a86', side: '#c4c1b8', pier: 2, pw: 3.6 }); b.life(2007, 9999); bridge(b, 'tt', ROFF(632, 62), ROFF(632, -70), { y: 12, w: 14, span: 28, deck: '#8b8a86', side: '#c4c1b8', pier: 2, pw: 3.6 }); b.life(2014.5, 9999); bridge(b, 'nt', ROFF(-92, 66), ROFF(-92, -78), { y: 12, w: 15, span: 26, deck: '#8b8a86', side: '#d6d3ca', pier: 2, cable: 5 });
  b.life(2025.5, 9999); [[62, 9], [415, 8]].forEach(([y, n]) => { for (let i = 0; i < n; i++) { const p = ROFF(y, 40 - i * 88 / (n - 1)); b.at(wx(p[0]), -6, wz(p[1]), .4); b.box(4, 11 + (i * 7 % 5), 11, '#c9c5ba'); if (i % 3 === 1) { b.cyl(.5, 34, '#d9a63a', 6, 0, 0, 4); b.box(26, .7, .7, '#d9a63a', 1, 33, 0); } } });
  /* sau 1954 */
  b.life(1963, 2008); colonial(b, 323, 284, 1.57, { w: 40, d: 18, fl: 2, fh: 5.5, col: '#d8cfa8', flat: 1 }); b.life(2014, 9999); { b.at(wx(324), .3, wz(284)); b.box(40, 14, 40, '#cbbd9c'); for (let i = -4; i < 5; i++) [-1, 1].forEach(s => { b.box(.9, 13, .9, '#e6dcc2', i * 4.4, 0, s * 21); b.box(.9, 13, .9, '#e6dcc2', s * 21, 0, i * 4.4); }); b.box(46, 1.6, 46, '#d8ccb0', 0, 13.4, 0); b.cyl(13, 6, '#b6a98c', 0, 15, 0, 20, 15); mark(wx(324), wz(284), 46, 46, 0); }
  b.life(1975, 9999); { b.at(wx(301.5), .3, wz(286), 1.57); [[40, 2], [34, 2], [28, 2.2]].reduce((y, [w, h]) => { b.box(w, h, w * .8, '#9a9791', 0, y, 0); return y + h; }, 0); b.box(19, 9, 17, '#85827d', 0, 6.2, 0); for (let i = 0; i < 6; i++) { [-1, 1].forEach(s => b.box(1.5, 9, 1.5, '#a3a09a', (i - 2.5) * 4.4, 6.2, s * 9.6)); } [[27, 1.2], [24, 1.2], [20, 1.4]].reduce((y, [w, h]) => { b.box(w, h, w * .84, '#8f8c87', 0, y, 0); return y + h; }, 15.2); mark(wx(301.5), wz(286), 34, 42, 0); }
  b.life(1985, 9999); slab(b, 376, 386, .28, 44, 15, 26, '#e2ded4', { fh: 5 }); b.life(1990, 9999); slab(b, 286, 300, .7, 32, 12, 32, '#e6e3da', { fh: 6 }); b.life(1998, 9999); { b.at(wx(307), .4, wz(171)); for (let i = 0; i < 9; i++) { const w = 4.4 - i * .34; b.cyl(w / 2, 1.1, '#a8503a', 0, i * 1.25, 0, 6, w / 2); b.cyl(w / 2 + .35, .2, '#7f3a2b', 0, i * 1.25 + 1.05, 0, 6); } }
  /* nhà máy Dệt 8-3, nhà máy rượu */
  b.life(1899, 2012); [[474, 455], [480, 449]].forEach(p => colonial(b, p[0], p[1], .7, { w: 30, d: 12, fl: 2, col: '#b97c56' })); b.at(wx(483), .3, wz(455)); b.cyl(1.8, 26, '#9c5c42', 0, 0, 0, 8, 1.2); b.life(1962, 2009); for (let i = 0; i < 6; i++) { b.at(wx(528 + i * 4.2), .3, wz(566)); b.box(15.6, 6, 62, '#b8ae97'); b.quad([-7.8, 6, 31], [7.8, 6, 31], [7.8, 10, -31], [-7.8, 10, -31], '#7d6a5b'); b.quad([7.8, 10, -31], [-7.8, 10, -31], [-7.8, 6, -31], [7.8, 6, -31], '#9fb0b5'); } mark(wx(538.5), wz(566), 104, 64, 0); b.at(wx(524), .3, wz(557)); b.cyl(2, 34, '#9c5c42', 0, 0, 0, 8, 1.3);
  /* cao ốc mốc, cao bằng 0,6 lần thật theo tỷ lệ nhà cửa */
  b.life(1997, 9999); slab(b, 394, 362, .28, 26, 54, 22, '#c9b9a4'); b.life(2011, 9999); slab(b, -29, 417, .3, 34, 205, 26, '#9fb2bf', { win: '#4d6678', fh: 4.4, band: 2.4 }); [[-20, 408], [-17, 420]].forEach(p => slab(b, p[0], p[1], .3, 28, 126, 20, '#b9c2c6', { win: '#5b7182' })); b.life(2013, 9999); slab(b, 462, 326, .2, 22, 48, 20, '#9fb4bd', { win: '#48606e', band: 2.3 }); b.life(2014, 9999); { const x = wx(160), z = wz(308); b.at(x, .3, z, .1); for (let i = 0; i < 9; i++) b.box(42 - i * 1.7 + (i % 2), 18, 30 - i * 1.1, i % 2 ? '#8fa9b8' : '#7f9cae', 0, i * 18, 0); for (let i = 1; i < 36; i++) b.box(41 - i * .4, .6, 29.6 - i * .25, '#cfd9dd', 0, i * 4.5, 0); mark(x, z, 44, 32, .1); } b.life(2018, 9999); slab(b, 262, 352, .2, 30, 74, 22, '#aebbc0', { win: '#516675', band: 2.2 });
  b.life(2018, 9999); viaduct(b, METRO_A, 11, 8, '#c9c6bd'); b.life(2021, 9999); viaduct(b, METRO_B, 11, 8, '#c9c6bd'); LB = -9999; LE = 9999;
}
function buildMonuments() {
  const b = new Builder(); b.keepLife = 1; const tile = '#7c4838', royal = '#b08a3c', dark = '#63402f';
  const P = (sx, sy, r, o) => { hall(b, wx(sx), wz(sy), r, o); blk(sx, sy, o.w + 2, o.d + 2, r); };
  /* Hoàng thành + cung vua */
  b.life(-9999, 1804);
  wall(b, HT, 7, 3, '#8a6a58', [[366, 326, 13], [388, 288, 12], [340, 249.6, 9], [119, 274, 9]]); gate(b, 366, 326, 0, { w: 30, d: 13, h: 9, tiers: 2 }); gate(b, 388, 288, Math.PI / 2, { arches: 1, w: 24 }); gate(b, 340, 249.8, 0, { arches: 1, w: 18, h: 7 }); gate(b, 119, 274, Math.PI / 2, { arches: 1, w: 18, h: 7 });
  wall(b, CUNG, 5, 2, '#9a7461', [[343, 316, 15], [380, 288, 6], [306, 292, 6]]); b.life(-9999, 9999); gate(b, 343, 316, 0, { w: 32, d: 12, h: 8, tiers: 2, roofC: royal }); b.life(-9999, 1804);
  P(343, 301, 0, { w: 44, d: 16, h: 6, roofC: tile, base: 2 });
  b.life(-9999, 9999); b.at(wx(343), .3, wz(283.5)); b.box(76, 1.6, 46, '#a99d88'); b.box(68, 1.6, 38, '#b3a792', 0, 1.6, 0); [[-1, 0], [1, 0], [0, 0]].forEach(([s], i) => { for (let k = 0; k < 4; k++) b.box(i === 2 ? 9 : 5, .8, 1.6, '#c0b59f', s * 11, k * .8, 27.6 - k * 1.6); }); [-5.2, 5.2].forEach(x => b.box(.9, 1.6, 8, '#8f9a86', x, 1, 24, 0, .38));
  b.life(-9999, 1816); P(343, 283, 0, { w: 54, d: 24, h: 7.5, roofC: royal, tiers: 2, base: 1, y: 3.5 }); b.life(-9999, 1804); P(320.5, 284, 0, { w: 34, d: 15, h: 5.5, roofC: tile }); P(365.5, 284, 0, { w: 34, d: 15, h: 5.5, roofC: tile }); b.life(-9999, 9999); P(343, 269, 0, { w: 50, d: 15, h: 5.5, roofC: tile }); b.life(-9999, 1804); P(318, 269, 0, { w: 26, d: 12, roofC: dark }); P(367, 269, 0, { w: 26, d: 12, roofC: dark });
  [[310, 302], [375.5, 302]].forEach(p => P(p[0], p[1], Math.PI / 2, { w: 46, d: 9, h: 4, roofC: dark })); [[326, 307], [360, 307]].forEach(p => P(p[0], p[1], 0, { w: 20, d: 9, h: 4, roofC: dark }));
  /* Chùa Một Cột */
  b.life(-9999, 9999);
  b.at(wx(287), .3, wz(290)); b.box(14, .8, 14, '#a99d88'); b.cyl(1.1, 4, '#9c9382', 0, .6, 0, 10); b.box(5.4, 3, 5.4, '#6a3526', 0, 4.6, 0); roof(b, 9, 9, 3, 7.6, tile, 1.2); blk(287, 290, 14, 14);
  /* Giảng Võ */
  b.life(-9999, 1789);
  P(178, 255, 0, { w: 46, d: 15, h: 5.5, tiers: 2, roofC: tile }); [[150, 297], [170, 299], [192, 299], [214, 298]].forEach(p => P(p[0], p[1], 0, { w: 50, d: 9, h: 3.6, roofC: dark })); [[134, 268], [134, 286], [220, 268], [220, 284]].forEach(p => P(p[0], p[1], Math.PI / 2, { w: 42, d: 9, h: 3.6, roofC: '#9a7c4c' }));
  /* Phủ chúa */
  b.life(-9999, 1788);
  wall(b, PHU, 5.5, 2, '#90695a', [[413, 411, 12], [450, 388, 9], [376, 388, 9]]); gate(b, 413, 411, 0, { w: 28, tiers: 2 }); gate(b, 450, 388, Math.PI / 2, { arches: 1, w: 20 }); gate(b, 376, 388, Math.PI / 2, { arches: 1, w: 20 });
  P(413, 388, 0, { w: 52, d: 22, h: 7, tiers: 2, roofC: tile, base: 2.2 }); P(413, 374, 0, { w: 56, d: 16, h: 6, tiers: 2, roofC: tile }); [[394, 376], [432, 376], [394, 388], [432, 388]].forEach(p => P(p[0], p[1], 0, { w: 28, d: 13, h: 5.4, tiers: p[1] < 380 ? 2 : 1, roofC: tile })); [[382, 378], [444, 378], [382, 400], [444, 402]].forEach(p => P(p[0], p[1], Math.PI / 2, { w: 28, d: 9, h: 4.4, roofC: dark })); [[403, 401], [423, 401]].forEach(p => P(p[0], p[1], Math.PI / 2, { w: 30, d: 8, h: 4.4, roofC: dark }));
  /* Hồ Tả Vọng */
  b.life(-9999, 1789);
  hall(b, wx(434), wz(341), 0, { w: 8, d: 8, h: 4, roofC: tile, tiers: 2, open: 1, stair: 0, base: .8 }); hall(b, wx(451), wz(331), -Math.PI / 2, { w: 18, d: 9, h: 4.4, roofC: tile, open: 1 });
  /* Chùa Báo Thiên + nền tháp đổ */
  b.life(-9999, 1883);
  P(400, 343, 0, { w: 26, d: 13, h: 5, roofC: dark }); b.at(wx(405), .2, wz(332)); [[22, 2.6], [17, 2.4], [12, 2.6]].reduce((y, [w, h], i) => { b.box(w, h, w, ['#8c8468', '#968c74', '#9a7a62'][i], i * .6, y, 0, i * .12); return y + h; }, 0); for (let i = 0; i < 16; i++) b.box(rr(1, 2.6), rr(.6, 1.6), rr(1, 2), '#94705a', rr(-15, 15), 0, rr(-14, 14), rnd() * 3); blk(405, 332, 22, 22);
  /* Văn Miếu */
  b.life(-9999, 9999);
  wall(b, VM, 3.2, 1.4, '#9a6c54', [[318, 366, 5], [318, 338, 4]]); gate(b, 318, 366, 0, { arches: 1, w: 14, d: 6, h: 5.4 }); P(318, 358.5, 0, { w: 18, d: 7, h: 4.4, roofC: tile, open: 1 }); P(318, 345.5, 0, { w: 32, d: 11, h: 5, roofC: tile }); P(318, 341.3, 0, { w: 32, d: 10, h: 5, roofC: tile }); [[312.8, 352], [323.2, 352]].forEach(p => P(p[0], p[1], Math.PI / 2, { w: 20, d: 4.5, h: 3, roofC: dark }));
  /* Trấn Vũ, Trấn Quốc */
  P(319, 219, 0, { w: 24, d: 14, h: 5.4, roofC: tile, tiers: 2 }); P(319, 226, 0, { w: 14, d: 6, h: 4, roofC: tile, open: 1 }); hall(b, wx(313), wz(172), 0, { w: 24, d: 11, h: 4.6, roofC: tile }); hall(b, wx(313), wz(177), 0, { w: 16, d: 7, h: 4, roofC: dark }); hall(b, wx(308), wz(174.5), Math.PI / 2, { w: 14, d: 6, h: 3.4, roofC: dark, stair: 0 });
  b.at(wx(325), .1, wz(178)); b.box(36, .8, 4, '#a58f68', -2, 0, 0, -.25);
  /* Đền Bạch Mã */
  P(436, 280, 0, { w: 20, d: 10, h: 4.6, roofC: tile }); P(436, 276.8, 0, { w: 16, d: 8, h: 4.6, roofC: tile });
  /* Thương điếm */
  b.life(-9999, 1700);
  [[409, 201.5, '#cdbda4', 0], [413.5, 208.3, '#b88a70', 1]].forEach(([x, y, c, dut]) => { const r = 1.02; b.at(wx(x), .3, wz(y), r); b.box(28, 5, 10, c); roof(b, 31, 13, 4, 5, '#a0553b', .3); b.box(16, 4, 7, c, 0, 0, -12); roof(b, 18, 9, 3, 4, '#a0553b', .3, 0, -12); for (let i = -3; i <= 3; i++) b.box(1.5, 2.3, .2, '#3b2a20', i * 3.8, i ? 1.4 : 0, 5.05); b.cyl(.18, 15, '#6b5138', 9, 0, 9); const F = dut ? ['#a83232', '#ece6d6', '#2f4b86'] : ['#a83232', '#ece6d6', '#a83232', '#ece6d6', '#a83232']; F.forEach((f, i) => b.box(5, 3 / F.length, .1, f, 11.6, 14.6 - (i + 1) * 3 / F.length, 9)); if (!dut) b.box(1.8, 1.6, .14, '#ece6d6', 10, 13, 9); mark(wx(x), wz(y), 30, 14, r); });
  /* Kho vũ khí bên sông */
  b.life(-9999, 1788);
  [[462.5, 342], [465.5, 348], [468, 353.5]].forEach(p => P(p[0], p[1], 0.35, { w: 26, d: 11, h: 4.4, roofC: dark, base: .6 }));
  /* Cửa ô ở luỹ đất */
  b.life(-9999, 1893);
  [[423, 478, 0], [491, 464, -.2], [287, 399, -.9]].forEach(p => gate(b, p[0], p[1], p[2], { arches: 1, w: 15, d: 7, h: 5.6, col: '#8f7a5a' }));
  /* Cầu qua Tô Lịch và Kim Ngưu */
  [[416, 253.5, .3, 32, 1890], [380, 243.5, 0, 32, 1890], [340, 241.5, 0, 30, 1890], [423, 484, 0, 30, 1950], [492, 469.5, -.3, 30, 1957], [283, 405, -.7, 30, 1955]].forEach(p => { b.life(-9999, p[4]); b.at(wx(p[0]), .5, wz(p[1]), p[2]); b.box(6, .5, p[3], '#7c6246', 0, .6, 0); [-3, 3].forEach(x => b.box(.3, 1, p[3], '#5f4833', x, 1, 0)); [-6, 0, 6].forEach(z => [-2, 2].forEach(x => b.box(.5, 6, .5, '#5f4833', x, -5, z))); });
  buildLater(b, P, tile, royal, dark);
  b.life(-9999, 9999);
  return b.out();
}

/* ---------- Hình mẫu cho InstancedMesh ---------- */
function houseGeo(tile) {
  const b = new Builder(), w = 5.4, d = 8, h = 2.7, rc = tile ? '#84503d' : '#96845c', r2 = tile ? '#6d4030' : '#776846', wc = tile ? '#b0a088' : '#a08a68'; b.at(0, 0, 0);
  b.box(w - .3, h, d - .6, wc); b.box(w * .7, h * .78, .25, '#33261a', 0, .1, d / 2 - .35); b.box(w - .2, .25, 1.6, '#8d774d', 0, h * .84, d / 2 + .55, 0, .28);
  [-1, 1].forEach(s => b.box(.14, h * .85, .14, '#6c5636', s * w * .44, 0, d / 2 + 1.15));
  const e = d / 2 + .8, W = w / 2 + .15, t = tile ? .25 : .55, H0 = h - .2, R = h + (tile ? 2.5 : 3.3), my = (H0 + R) / 2 - .25;
  [1, -1].forEach(s => { const A = (x, y, z) => [x * s, y, z * s]; b.quad(A(-W, H0, e), A(W, H0, e), A(W, my, e / 2), A(-W, my, e / 2), r2, rc); b.quad(A(-W, my, e / 2), A(W, my, e / 2), A(W, R, 0), A(-W, R, 0), rc); b.quad(A(-W, H0 - t, e), A(W, H0 - t, e), A(W, H0, e), A(-W, H0, e), '#6f5a36'); b.quad(A(W, H0 - t, e), A(W, H0 - t, -e), A(W, H0, -e), A(W, H0, e), '#7d683f'); b.quad(A(W, H0, e), A(W, H0, -e), A(W, R, 0), A(W, R, 0), wc); });
  b.box(w + .4, .35, .7, '#7a6540', 0, R - .1, 0); return b.out();
}
function jitter(g, k) { const p = g.attributes.position, m = new Map(); for (let i = 0; i < p.count; i++) { const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); if (!m.has(key)) m.set(key, 1 + (rnd() - .5) * k); const s = m.get(key); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); } g.computeVertexNormals(); return g; }
function treeGeo() { const b = new Builder(); b.at(0, 0, 0); b.cyl(.55, 5, '#5c4a33', 0, 0, 0, 5, .3); [[0, 7.4, 0, 3.6, '#5d7a38', 1], [2, 6, 1, 2.5, '#688640'], [-1.9, 6.3, -.9, 2.6, '#527034']].forEach(a => b.geo(jitter(new THREE.IcosahedronGeometry(1, a[5] ? 1 : 0), .3), a[4], a[0], a[1], a[2], 0, rnd() * 3, 0, a[3], a[3] * .82, a[3])); return b.out(); }
function bambooGeo() { const b = new Builder(), o = new THREE.OctahedronGeometry(1, 0); b.at(0, 0, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + rnd() * .6, r = rr(.2, 1.1), t = rr(.1, .3), h = rr(7, 11), x = Math.cos(a), z = Math.sin(a); b.geo(new THREE.CylinderGeometry(.05, .12, h, 3, 1, true), '#8d9a52', x * (r + t * h * .5), h / 2, z * (r + t * h * .5), z * t, 0, -x * t); [[.62, .8], [.86, .62], [1.02, .42]].forEach(([k, q], n) => b.geo(o, (i + n) % 2 ? '#6f8b40' : '#839d4e', x * (r + t * h * k * (1 + n * .22)), h * k * (1 - n * .03), z * (r + t * h * k * (1 + n * .22)), z * t * (2 + n * 1.5), rnd() * 3, -x * t * (2 + n * 1.5), q * 1.5, h * .15, q * 1.5)); } return b.out(); }
function arecaGeo() { const b = new Builder(); b.at(0, 0, 0); b.cyl(.24, 10, '#8f846a', 0, 0, 0, 5, .16); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, c = Math.cos(a), s = Math.sin(a); b.quad([-s * .5, 10, c * .5], [s * .5, 10, -c * .5], [c * 2 + s * .4, 11, s * 2 - c * .4], [c * 2 - s * .4, 11, s * 2 + c * .4], '#6d8b3c'); b.quad([c * 2 - s * .4, 11, s * 2 + c * .4], [c * 2 + s * .4, 11, s * 2 - c * .4], [c * 3.6, 9.5, s * 3.6], [c * 3.6, 9.5, s * 3.6], '#7c9a46'); } return b.out(); }
function hull(b, L, B, D, col, sheer = 1) { const N = 12, M = 6, P = (i, j) => { const t = i / N * 2 - 1, a = j / M * Math.PI, hw = B / 2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), .7) + .12, up = sheer * Math.pow(Math.abs(t), 2.4); return [-Math.cos(a) * hw, -Math.sin(a) * D * (1 - Math.abs(t) * .55) + up, t * L / 2]; }; for (let i = 0; i < N; i++) { for (let j = 0; j < M; j++) b.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), col); const a = P(i, 0), e = P(i, M), c = P(i + 1, M), d = P(i + 1, 0), k = .28; [a, e, c, d].forEach(v => v[1] -= k); b.quad(a, d, c, e, '#8b7350'); } }
function sampanGeo() { const b = new Builder(); b.at(0, .7, 0); hull(b, 11, 2.3, 1.1, '#5d452f', .9); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI, c = (i + 1) / 6 * Math.PI; b.quad([-Math.cos(a) * 1.1, Math.sin(a) * 1.5 - .1, -2], [-Math.cos(a) * 1.1, Math.sin(a) * 1.5 - .1, 2.4], [-Math.cos(c) * 1.1, Math.sin(c) * 1.5 - .1, 2.4], [-Math.cos(c) * 1.1, Math.sin(c) * 1.5 - .1, -2], '#a48c58'); } b.cyl(.28, 1.2, '#5a4636', 0, 0, 4, 5, .2); b.geo(new THREE.ConeGeometry(.55, .4, 7), '#cdb67c', 0, 1.45, 4); return b.out(); }
function junkGeo() { const b = new Builder(); b.at(0, 1, 0); hull(b, 20, 5, 2, '#5f4730', 1.9); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI, c = (i + 1) / 6 * Math.PI; b.quad([-Math.cos(a) * 2.2, Math.sin(a) * 2.3, -7], [-Math.cos(a) * 2.2, Math.sin(a) * 2.3, 1], [-Math.cos(c) * 2.2, Math.sin(c) * 2.3, 1], [-Math.cos(c) * 2.2, Math.sin(c) * 2.3, -7], '#9d8654'); } b.cyl(.28, 15, '#5b4330', 0, -1, 3, 6, .16); const sl = '#a67b4e'; for (let i = 0; i < 5; i++) { const y0 = 3 + i * 2.1, y1 = y0 + 2, w0 = 4.2 - i * .35, w1 = 4.2 - (i + 1) * .35; b.quad([.3, y0, 3 - w0], [.3, y0, 3 + w0 * .5], [.5, y1, 3 + w1 * .5], [.5, y1, 3 - w1], i % 2 ? sl : '#99704a'); b.box(.15, .15, w0 * 1.5, '#5b4330', .35, y0 - .05, 3 - w0 * .25); } return b.out(); }
function galleyGeo() { const b = new Builder(); b.at(0, 1, 0); hull(b, 34, 4.4, 1.7, '#8f2f22', 2.6); b.box(3, 2.4, 7, '#6f2b1f', 0, 0, -8); roof(b, 5, 9, 1.8, 2.4, '#b98a34', .8, 0, -8); b.box(.3, 2, 5, '#b98a34', 0, 1.6, 15.6, 0, -.7); [-13, 13].forEach(z => { b.cyl(.12, 7, '#4b3526', 0, 0, z, 5); b.box(.08, 1.8, 2.6, '#c9982f', 0, 5, z - 1.4); }); for (let i = 0; i < 9; i++) [-1, 1].forEach(s => { b.cyl(.3, 1.1, '#8a5a36', s * 1.3, -.2, -2 + i * 1.6, 5, .24); b.geo(new THREE.SphereGeometry(.24, 6, 5), '#8d6244', s * 1.3, 1.1, -2 + i * 1.6); }); return b.out(); }
function elephantGeo() { const b = new Builder(), c = '#6f6860', sp = new THREE.SphereGeometry(1, 10, 8); b.at(0, 0, 0); b.geo(sp, c, 0, 3, 0, 0, 0, 0, 1.5, 1.6, 2.4); b.geo(sp, c, 0, 3.7, 2.7, 0, 0, 0, 1, 1.15, 1); [-1, 1].forEach(s => { b.geo(sp, '#655e57', s * 1.15, 3.7, 2.4, 0, s * .5, 0, .18, .95, .75); [-1.4, 1.3].forEach(z => b.cyl(.5, 2.4, c, s * .8, 0, z, 7)); b.geo(new THREE.ConeGeometry(.13, 1.5, 5), '#e6dcc4', s * .45, 2.7, 3.8, 1.9); }); b.cyl(.22, 2.9, c, 0, .5, 3.75, 6, .42); b.box(2.2, .25, 2, '#8d2c22', 0, 4.5, -.2); b.cyl(.4, 1.3, '#4c5a7c', 0, 4.5, 1.2, 6, .28); b.geo(new THREE.SphereGeometry(.28, 6, 5), '#9a6d4b', 0, 6, 1.2); return b.out(); }
const personBody = () => { const b = new Builder(); b.at(0, 0, 0); [-.1, .1].forEach(x => b.cyl(.1, .5, '#8a8078', x, .04, 0, 5, .09)); b.cyl(.27, .62, '#ffffff', 0, .38, 0, 7, .2); b.cyl(.2, .4, '#f2efe8', 0, .98, 0, 7, .17); [-1, 1].forEach(s => b.geo(new THREE.CylinderGeometry(.07, .09, .6, 5), '#ece6da', s * .25, 1.05, .04, -.15, 0, s * .2)); return b.out(); };
const personHead = () => { const b = new Builder(); b.at(0, 0, 0); b.geo(new THREE.SphereGeometry(.17, 6, 5), '#a9774f', 0, 1.52, 0); b.geo(new THREE.ConeGeometry(.38, .24, 10), '#d6c088', 0, 1.72, 0); return b.out(); };
const personPole = () => { const b = new Builder(); b.at(0, 0, 0); b.box(.06, .06, 2.4, '#7b6038', .2, 1.3, 0); [-1.1, 1.1].forEach(z => { b.cyl(.3, .35, '#b29a5e', .2, .3, z, 7, .4); b.geo(new THREE.SphereGeometry(.3, 6, 4), z > 0 ? '#7d9a44' : '#c08a3c', .2, .68, z, 0, 0, 0, 1, .5, 1); b.box(.03, .75, .03, '#7b6038', .2, .6, z); }); return b.out(); };
function stallGeo() { const b = new Builder(); b.at(0, 0, 0); [[-1.3, -1], [1.3, -1], [-1.3, 1], [1.3, 1]].forEach(p => b.box(.1, 2.2, .1, '#6c5636', p[0], 0, p[1])); b.box(3.4, .12, 2.8, '#b8a067', 0, 2.25, 0, 0, .14); b.box(2.5, .45, 1.5, '#8a7146', 0, .1, 0); [['#b5532f', -.8, .3], ['#8aa047', 0, .25], ['#d3c9a6', .8, .3], ['#c79a3c', -.4, -.35], ['#7c4a34', .5, -.35]].forEach(a => b.geo(new THREE.SphereGeometry(.34, 6, 4), a[0], a[1], .62, a[2], 0, 0, 0, 1, .55, 1)); return b.out(); }

/* ---------- Nhà các thời sau ---------- */
function gable(b, w, d, h, hr, wc, rc, x = 0, z = 0, ov = .6) { b.box(w, h, d, wc, x, 0, z); const e = d / 2 + ov, W = w / 2 + .1; [1, -1].forEach(s => { const A = (X, y, Z) => [x + X * s, y, z + Z * s]; b.quad(A(-W, h - .15, e), A(W, h - .15, e), A(W, h + hr, 0), A(-W, h + hr, 0), rc); b.quad(A(W, h, e - ov), A(W, h, -e + ov), A(W, h + hr, 0), A(W, h + hr, 0), wc); }); }
function shopGeo() { const b = new Builder(); b.at(0, 0, 0); gable(b, 5.2, 9.6, 6.4, 2, '#e2cf9f', '#8b5442'); b.box(5, .2, 1, '#cbbd9a', 0, 3.2, 5.2); b.box(4.8, .8, .12, '#5d7a66', 0, 3.4, 5.7); return b.out(); }
function villaGeo() { const b = new Builder(); b.at(0, 0, 0); b.box(10, 7.6, 8.5, '#e0c078'); b.box(4.4, 7.6, 3, '#e0c078', -2.4, 0, 5); roof(b, 11.6, 10, 3.4, 7.6, '#8f5040', 0); roof(b, 5.4, 4.4, 2, 7.5, '#8f5040', 0, -2.4, 5); b.box(.9, 3, .9, '#a8785a', 3, 8.4, -1.5); return b.out(); }
function tubeGeo(f, v) { const b = new Builder(), h = f * 3.3; b.at(0, 0, 0); b.box(5, h, 10, '#ffffff'); for (let i = 1; i < Math.min(f, 4); i++) { const y = i * 3.3; b.quad([-2.3, y, 5], [2.3, y, 5], [2.3, y, 5.9], [-2.3, y, 5.9], '#cfcac0'); b.quad([-2.3, y, 5.9], [2.3, y, 5.9], [2.3, y + .9, 5.9], [-2.3, y + .9, 5.9], '#b9b6ae'); } if (v) { b.box(3.4, 2.6, 4, '#e8e4da', 0, h, -2); b.at(0, h, 0); gable(b, 5.2, 5, .1, 1.3, '#9aa3a6', '#7b4a3e', 0, 2.2, .2); } else { b.box(5.1, 2.3, 4.6, '#ece8de', 0, h, -1.6); b.box(5.4, .16, 5, '#6f8a99', 0, h + 2.6, -1.6, 0, .06); } b.at(0, h + (v ? 2.6 : 2.7), 0); b.geo(new THREE.CylinderGeometry(.62, .62, 1.9, 6, 1, true), '#c9ced1', 1, .9, -2.4, 0, 0, Math.PI / 2); return b.out(); }
const TC = ['#ffffff', '#f3e6c4', '#e8d3a4', '#dfe6e2', '#f0d9c8', '#d6dfe6', '#efe9dc', '#e6c98f', '#cfd8c8'];
function clusterGeo(tall) { const b = new Builder(); for (const s of [1, -1]) { let x = -17.6; while (x < 15) { const w = rr(4.4, 5.8), f = tall ? pick([2, 3, 3, 4, 4, 5, 6]) : rnd() < .25 ? 2 : 1, h = f * 3.3 + (tall ? 0 : .2), d = rr(10, 13), z = s * (d / 2 + .6); if (x + w > 18.4) break; const X = x + w / 2; b.at(X, 0, z, s > 0 ? 0 : Math.PI); if (tall) { b.box(w, h, d, pick(TC)); const k = rnd(), y = h; b.at(X, y, z, s > 0 ? 0 : Math.PI); if (k >= .4) b.box(w * .8, 2.2, d * .35, '#e4e0d6', 0, 0, -d * .2); else gable(b, w, d * .6, .1, 1.3, '#a9aeb0', pick(['#8b4a3a', '#6f8a99', '#7d5146']), 0, 0, .1); } else gable(b, w, d * .9, h, 1.9, pick(['#d9cba6', '#cdbd95', '#c4b79c', '#ded3b8']), pick(['#8a5241', '#7c4a3a', '#94604a']), 0, 0, .5); x += w + .08; } } return b.out(); }
function kttGeo() { const b = new Builder(); b.at(0, 0, 0); b.box(52, 14.5, 9.5, '#d8c999'); for (let i = 1; i <= 4; i++) b.box(52.4, .3, 11.4, '#bfb494', 0, i * 3.6 - .2, .4); for (let i = 0; i < 3; i++) b.box(4, 16.6, 10.2, '#c9b987', (i - 1) * 18, 0, -.2); b.box(53, .5, 10.5, '#8f8a78', 0, 14.5, 0); return b.out(); }
function towerGeo(v) { const b = new Builder(); b.at(0, 0, 0); if (v === 0) { b.box(1, 1, 1, '#dcd6c8'); b.box(.5, .05, .5, '#9c9a94', 0, 1, 0); } else if (v === 1) { b.box(1, .97, .62, '#cfd6d8'); b.box(.62, 1, 1, '#c4ccd0'); b.box(.4, .04, .4, '#8f9698', 0, 1, 0); } else { b.box(1, .1, 1.1, '#b9b4a8'); b.box(.9, .9, .8, '#b7c6cf', 0, .1, 0); } return b.out(); }
/* hình đơn giản cho vật ở xa */
const farGeo = {
  tree: () => { const b = new Builder(), o = new THREE.OctahedronGeometry(1, 0); b.at(0, 0, 0); b.geo(o, '#5b7737', 0, 6.4, 0, 0, .4, 0, 4, 4.2, 4); return b.out(); },
  bamboo: () => { const b = new Builder(), o = new THREE.OctahedronGeometry(1, 0); b.at(0, 0, 0); b.geo(o, '#77934a', 0, 5, 0, 0, .3, 0, 2.7, 5.2, 2.7); return b.out(); },
  areca: () => { const b = new Builder(), o = new THREE.OctahedronGeometry(1, 0); b.at(0, 0, 0); b.geo(o, '#6d8b3c', 0, 10, 0, 0, 0, 0, 2.8, 1, 2.8); return b.out(); },
  tube: (f, v) => { const b = new Builder(); b.at(0, 0, 0); b.box(5, f * 3.3, 10, '#ffffff'); b.box(4.4, 2, 4.6, v ? '#9a6a5c' : '#e6e2d8', 0, f * 3.3, -1); return b.out(); },
  villa: () => { const b = new Builder(); b.at(0, 0, 0); gable(b, 10, 9, 7.6, 3.2, '#e0c078', '#8f5040'); return b.out(); },
  house: t => { const b = new Builder(); b.at(0, 0, 0); gable(b, 5.2, 8, 2.6, t ? 2.4 : 3.2, t ? '#b0a088' : '#a08a68', t ? '#84503d' : '#96845c', 0, 0, .8); return b.out(); }
};
/* ---------- Xe cộ ---------- */
const wheel = (b, r, x, z) => b.geo(new THREE.CylinderGeometry(r, r, .08, 10), '#2e2b28', x, r, z, 0, 0, Math.PI / 2);
const rider = (b, y, z, c, hat) => { b.cyl(.25, .8, c, 0, y, z, 6, .18); b.geo(new THREE.SphereGeometry(.19, 6, 5), hat || '#a9774f', 0, y + .95, z); };
function rickGeo() { const b = new Builder(); b.at(0, 0, 0); wheel(b, .6, -.55, -.7); wheel(b, .6, .55, -.7); b.box(.95, .5, .9, '#5b3a2c', 0, .7, -.8); b.box(1, .9, .1, '#3d3a36', 0, 1.1, -1.25, 0, -.2); rider(b, .95, -.8, '#d9d2c2'); [-.45, .45].forEach(x => b.box(.05, .05, 2, '#6c5636', x, .8, .6)); b.cyl(.2, 1.3, '#6b5a46', 0, 0, 1.5, 6, .2); b.geo(new THREE.ConeGeometry(.42, .28, 8), '#d6c088', 0, 1.6, 1.5); return b.out(); }
function bikeGeo() { const b = new Builder(); b.at(0, 0, 0); wheel(b, .34, 0, -.5); wheel(b, .34, 0, .55); b.box(.06, .06, 1, '#3c4a44', 0, .55, 0); b.box(.45, .05, .05, '#55524d', 0, .98, .45); rider(b, .75, -.1, '#ffffff'); return b.out(); }
function motoGeo() { const b = new Builder(); b.at(0, 0, 0); wheel(b, .3, 0, -.62); wheel(b, .3, 0, .68); b.box(.34, .4, 1.25, '#ffffff', 0, .35, 0); b.box(.3, .5, .2, '#ffffff', 0, .5, .55); b.box(.62, .06, .06, '#3c3a37', 0, 1, .5); rider(b, .8, -.15, '#5b6470', '#d8d8d4'); return b.out(); }
function carGeo() { const b = new Builder(); b.at(0, 0, 0); b.box(1.8, .75, 4.2, '#ffffff', 0, .35, 0); b.box(1.6, .62, 2.3, '#39444c', 0, 1.1, -.2); b.box(1.5, .1, 2, '#ffffff', 0, 1.7, -.2); [[-.85, 1.3], [.85, 1.3], [-.85, -1.3], [.85, -1.3]].forEach(p => wheel(b, .36, p[0], p[1])); b.box(1.5, .14, .08, '#fff2c4', 0, .7, 2.1); b.box(1.5, .14, .08, '#b5322a', 0, .7, -2.12); return b.out(); }
function busGeo() { const b = new Builder(); b.at(0, 0, 0); b.box(2.5, 2.6, 9.5, '#d8c23a', 0, .5, 0); b.box(2.56, 1.1, 9, '#39444c', 0, 1.5, 0); b.box(2.5, .3, 9.5, '#c8433a', 0, .9, 0); return b.out(); }
function tramGeo() { const b = new Builder(); b.at(0, 0, 0); for (const z of [0, 8.4]) { b.box(2, .5, 7.4, '#5b4636', 0, .4, z); b.box(2, 1.1, 7.2, '#b5483a', 0, .9, z); b.box(1.9, 1, 7, '#e6d9b4', 0, 2, z); for (let i = 0; i < 5; i++) b.box(2.04, .8, .9, '#3b444a', 0, 2.1, z + (i - 2) * 1.35); b.box(2.3, .25, 7.8, '#6f6a60', 0, 3, z); } b.box(.08, 1.6, .08, '#55524d', 0, 3.2, 0); return b.out(); }
function trainGeo(m) { const b = new Builder(); b.at(0, 0, 0); for (let i = 0; i < (m ? 4 : 7); i++) { const z = -i * 12.5; if (m) { b.box(3, 3.2, 12, '#dfe4e2', 0, .3, z); b.box(3.06, 1.1, 11, '#33414a', 0, 1.5, z); b.box(3.05, .4, 12, '#3f8f5c', 0, .6, z); } else { b.box(2.8, 3, 11.4, i ? '#4f6a52' : '#7a3428', 0, .7, z); b.box(2.86, .9, 10, '#39413f', 0, 2.1, z); b.box(3, .3, 11.8, '#55524d', 0, 3.7, z); } } return b.out(); }
function steamerGeo() { const b = new Builder(); b.at(0, 1, 0); hull(b, 26, 5, 1.8, '#4b4640', .8); b.box(3.8, 2.2, 14, '#e6dcc4', 0, 0, -1); b.box(4.2, .2, 16, '#8f8674', 0, 2.2, -1); b.box(3, 1.8, 6, '#e6dcc4', 0, 2.4, 1); b.cyl(.7, 5, '#3b3733', 0, 2.4, -3, 8); return b.out(); }
function bargeGeo() { const b = new Builder(); b.at(0, .9, 0); b.box(6.4, 2.2, 34, '#6b4a3c', 0, -1.3, 0); b.geo(new THREE.ConeGeometry(2.9, 2.6, 7), '#c9ae7c', 0, 1.4, 6, 0, 0, 0, 1, 1, 2.4); b.geo(new THREE.ConeGeometry(2.7, 2.2, 7), '#c2a673', 0, 1.3, -4, 0, 0, 0, 1, 1, 2); b.box(4.6, 3, 5, '#d8d4c6', 0, .8, -13.5); b.box(5, .3, 5.6, '#3f6a86', 0, 3.8, -13.5); return b.out(); }

/* ===== Cảnh ===== */
const $ = s => document.querySelector(s);
const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: !MOBILE || devicePixelRatio < 2, powerPreference: 'high-performance' });
let PR = Math.min(devicePixelRatio, MOBILE ? 1.6 : 1.75); renderer.setPixelRatio(PR);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0xffffff, .0004);
const cam = new THREE.PerspectiveCamera(42, 1, 2, 9000);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(MOBILE ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .6; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xffffff, 0x888866, 1); scene.add(hemi);
const U = { uT: { value: 0 }, uSky: { value: new THREE.Color() }, uNight: { value: 0 } };

const NOISE = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
function axis(a, b, c0, c1, fine, coarse) { const o = []; let v = a; while (v < b) { o.push(v); const d = v < c0 ? c0 - v : v > c1 ? v - c1 : 0; v += Math.min(coarse, fine + d * .12); } o.push(b); return o; }

U.uYear = { value: 1685 }; U.uMA = { value: null }; U.uMB = { value: null }; U.uMix = { value: 0 }; U.uDike = { value: null }; U.uDk = { value: 0 }; U.uFA = { value: null }; U.uFB = { value: null }; U.uCA = { value: null }; U.uCB = { value: null };
const TEXF = [], TEXC = [], TEXM = [];
function buildKey(k) {
  FW[k] = toField(g => drawWater(g, KS[k], '#fff', '#000', KM[k])); const m = new THREE.DataTexture(FW[k], MW, MH, THREE.RedFormat, THREE.UnsignedByteType); m.minFilter = m.magFilter = THREE.LinearFilter; m.unpackAlignment = 1; m.needsUpdate = true; TEXM[k] = m;
}
function paintKey(k) { const mk = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; return t; }; TEXF[k] = mk(paint(k, false)); TEXC[k] = mk(paint(k, true)); }
function buildDike() {
  F_DA = toField(g => { strokeP(g, DIKE, 3.4, '#fff'); strokeP(g, DIKE_E, 3, '#bbb'); strokeP(g, RAMPART, 2.6, '#fff'); }); F_DB = toField(g => { strokeP(g, DIKE, 4.4, '#fff'); strokeP(g, DIKE_E, 3.4, '#eee'); });
  const o = new Uint8Array(MW * MH * 2); for (let i = 0; i < F_DA.length; i++) { o[i * 2] = F_DA[i]; o[i * 2 + 1] = F_DB[i]; } const t = new THREE.DataTexture(o, MW, MH, THREE.RGFormat, THREE.UnsignedByteType); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; U.uDike.value = t;
}
let curA = -1; function applyYear(y) { YEAR = y; setKeys(y); U.uYear.value = y; if (KA !== curA) { const b = KA + 1; U.uMA.value = TEXM[KA]; U.uMB.value = TEXM[b]; U.uFA.value = TEXF[KA]; U.uFB.value = TEXF[b]; U.uCA.value = TEXC[KA]; U.uCB.value = TEXC[b]; TEXC.forEach((t, i) => { if (i < KA || i > KA + 2) { t.dispose(); } }); curA = KA; } U.uMix.value = KT; U.uDk.value = DK; }
function makeGround() {
  const k = MOBILE ? 2.1 : 1.45, xs = axis(RX0, RX0 + RW, 95, MOBILE ? 540 : 610, k, 14), ys = axis(RY0, RY0 + RH, 60, 560, k, 14), nx = xs.length, ny = ys.length, p = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2), ix = new Uint32Array((nx - 1) * (ny - 1) * 6);
  for (let j = 0, q = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) { p[q * 3] = wx(xs[i]); p[q * 3 + 2] = wz(ys[j]); uv[q * 2] = (xs[i] - RX0) / RW; uv[q * 2 + 1] = (ys[j] - RY0) / RH; }
  const NB = 7, tiles = []; let q = 0; for (let J = 0; J < NB; J++) for (let I = 0; I < NB; I++) { const q0 = q, i0 = Math.floor(I * (nx - 1) / NB), i1 = Math.floor((I + 1) * (nx - 1) / NB), j0 = Math.floor(J * (ny - 1) / NB), j1 = Math.floor((J + 1) * (ny - 1) / NB); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const a = j * nx + i; ix[q++] = a; ix[q++] = a + nx; ix[q++] = a + 1; ix[q++] = a + 1; ix[q++] = a + nx; ix[q++] = a + nx + 1; } const X0 = wx(xs[i0]), X1 = wx(xs[i1]), Z0 = wz(ys[j0]), Z1 = wz(ys[j1]); tiles.push([q0, q - q0, new THREE.Sphere(new THREE.Vector3((X0 + X1) / 2, 0, (Z0 + Z1) / 2), Math.hypot(X1 - X0, Z1 - Z0) / 2 + 12)]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(p.length), 3)); const index = new THREE.BufferAttribute(ix, 1);
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying vec2 vG;uniform sampler2D uMA,uMB,uDike;uniform float uMix,uDk;float hgt(vec2 u){float m=mix(texture2D(uMA,u).r,texture2D(uMB,u).r,uMix);vec2 k=texture2D(uDike,u).rg;float d=mix(k.r,k.g,uDk);return mix(.5+d*5.2*(1.-m),-5.5,smoothstep(.22,.94,m));}`)
      .replace('#include <beginnormal_vertex>', `vec2 gu=uv;float gh=hgt(gu);vec2 ge=vec2(1.1/${RW}.,1.1/${RH}.);float hx=hgt(gu+vec2(ge.x,0.))-hgt(gu-vec2(ge.x,0.)),hz=hgt(gu+vec2(0.,ge.y))-hgt(gu-vec2(0.,ge.y));vec3 objectNormal=normalize(vec3(-hx,${(2.2 * S).toFixed(1)},-hz));`)
      .replace('#include <begin_vertex>', 'vec3 transformed=vec3(position.x,gh,position.z);vW=transformed;vG=gu;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec2 vG;uniform sampler2D uFA,uFB,uCA,uCB;uniform float uMix;' + NOISE).replace('#include <map_fragment>', `vec2 cu=(vG*vec2(${RW}.,${RH}.)+vec2(${RX0}.,${RY0}.)-vec2(${CX0}.,${CY0}.))/vec2(${CW}.,${CH}.);vec2 cm=smoothstep(vec2(0.),vec2(.03),cu)*smoothstep(vec2(1.),vec2(.97),cu);vec3 cf=mix(texture2D(uFA,vG).rgb,texture2D(uFB,vG).rgb,uMix);vec3 cc=mix(texture2D(uCA,cu).rgb,texture2D(uCB,cu).rgb,uMix);diffuseColor.rgb=mix(cf,cc,cm.x*cm.y);\nfloat gd=length(vW-cameraPosition);float g1=vn(vW.xz*.35),g2=vn(vW.xz*2.7),g3=vn(vW.xz*11.);diffuseColor.rgb*=.86+.16*g1+.14*g2*smoothstep(900.,100.,gd)+.2*(g3-.35)*smoothstep(160.,10.,gd);`); };
  tiles.forEach(([a, n, ball]) => { const c = new THREE.BufferGeometry(); for (const k in g.attributes) c.setAttribute(k, g.attributes[k]); c.setIndex(index); c.setDrawRange(a, n); c.boundingSphere = ball; const me = new THREE.Mesh(c, m); me.receiveShadow = true; scene.add(me); });
  const far = new THREE.Mesh(new THREE.PlaneGeometry(26000, 26000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#7d8a47' })); far.position.y = -7; scene.add(far);
}

/* ---------- Vật liệu có tuổi đời ---------- */
const GROW = 'float lg=smoothstep(aLife.x,aLife.x+2.2,uYear)*(1.-smoothstep(aLife.y-1.1,aLife.y+1.1,uYear));';
function lifeMat(mat, inst) { const old = mat.onBeforeCompile; mat.onBeforeCompile = (s, r) => { Object.assign(s.uniforms, U); if (old && mat.userData.extra) old(s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aLife;uniform float uYear;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + GROW + (inst ? 'transformed.y*=lg;if(lg<.002)transformed=vec3(0.);' : 'transformed.y=(transformed.y>.3)?.3+(transformed.y-.3)*lg:transformed.y;if(lg<.002)transformed=vec3(0.,-60.,0.);')); }; mat.customProgramCacheKey = () => (inst ? 'I' : 'M') + (mat.userData.extra || ''); return mat; }
const grain = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;varying float vD;').replace('#include <project_vertex>', '#include <project_vertex>\nvL=position;vD=-mvPosition.z;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;varying float vD;' + NOISE).replace('#include <color_fragment>', '#include <color_fragment>\nfloat nr=smoothstep(140.,15.,vD);diffuseColor.rgb*=1.+nr*((vn(vec2(vL.x*9.+vL.z*1.3,vL.y*1.1+vL.z*.7))-.5)*.34+(vn(vL.xy*2.1+vL.z*2.)-.5)*.2);'); };
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const mk = (extra, fn) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.userData.extra = extra; if (fn) m.onBeforeCompile = fn; return m; };
const winds = (w, lo, hi) => s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP,vO;flat varying vec2 vS;').replace('#include <project_vertex>', '#include <project_vertex>\nvP=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vO=normal;vS=instanceMatrix[3].xz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP,vO;flat varying vec2 vS;uniform float uNight;' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>\nfloat wl=0.;if(abs(vO.y)<.25&&vP.y>.2&&diffuseColor.r<diffuseColor.g*2.){vec2 c=vec2((abs(vO.x)>.5?vP.z:vP.x)/${w}+.5,vP.y/3.3);vec2 fw=fwidth(c);float aa=1.-smoothstep(.25,.7,max(fw.x,fw.y));vec2 f=fract(c),id=floor(c);float wi=step(${lo},f.x)*step(f.x,1.-${lo})*step(.26,f.y)*step(f.y,${hi});wi=mix((1.-2.*${lo})*(${hi}-.26),wi,aa);vec3 gl=mix(vec3(.16,.2,.23),vec3(.3,.38,.44),h2(id+vS));diffuseColor.rgb=mix(diffuseColor.rgb,gl,wi*.8);wl=wi*mix(.42,step(.56,h2(id*1.7+floor(vS)+vO.xz*3.)),aa)*uNight;}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.66,.3)*wl*.95;'); };
const LMAT = lifeMat(mk('g', grain), 0), IMAT = lifeMat(mk('g', grain), 1), UMAT = lifeMat(mk('u', winds('1.75', '.24', '.8')), 1), TMAT = lifeMat(mk('t', winds('2.6', '.1', '.88')), 1);
const depthM = i => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); return lifeMat(m, i); }; const DI = depthM(1), DL = depthM(0);

const dummy = new THREE.Object3D(), tmpC = new THREE.Color();
/* đối tượng lặp có năm sinh, năm mất; mỗi lần đổi năm chỉ nạp phần đang tồn tại */
const LIFE = [];
/* chỉ nạp vật đang tồn tại VÀ nằm trong tầm nhìn; vật ở xa dùng hình đơn giản (far) */
const VIEWF = { fr: new THREE.Frustum(), m: new THREE.Matrix4(), cam: new THREE.PerspectiveCamera(), x: 0, y: 0, z: 0 };
const spot = new THREE.Sphere(); function inView(x, y, z, r, far) { const d = (x - VIEWF.x) ** 2 + (y - VIEWF.y) ** 2 + (z - VIEWF.z) ** 2; if (d > far * far) return false; spot.center.set(x, y, z); spot.radius = r; return VIEWF.fr.intersectsSphere(spot); }
function prepView() { const c = VIEWF.cam; cam.updateMatrixWorld(); c.fov = Math.min(150, cam.fov * 1.25 + 6); c.aspect = cam.aspect * 1.12; c.near = .1; c.far = 9000; c.updateProjectionMatrix(); c.matrixWorldInverse.copy(cam.matrixWorld).invert(); VIEWF.fr.setFromProjectionMatrix(VIEWF.m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); VIEWF.x = cam.position.x; VIEWF.y = cam.position.y; VIEWF.z = cam.position.z; }
class LifeMesh {
  constructor(geo, items, mat, tint, o = {}) { const n = items.length, cap = Math.max(1, n); this.n = n; this.m = new Float32Array(n * 16); this.c = new Float32Array(n * 3); this.b = new Float32Array(n); this.e = new Float32Array(n); this.rad = o.rad || 45;
    items.forEach((a, i) => { dummy.position.set(a[0], a[1], a[2]); dummy.rotation.set(0, a[3], 0); dummy.scale.set(a[4], a[5], a[6]); dummy.updateMatrix(); dummy.matrix.toArray(this.m, i * 16); this.b[i] = a[7] ?? -9999; this.e[i] = a[8] ?? 9999; const c = tint ? tint(a) : tmpC.setRGB(1, 1, 1); this.c[i * 3] = c.r; this.c[i * 3 + 1] = c.g; this.c[i * 3 + 2] = c.b; });
    const part = (g, end) => { const M = new THREE.InstancedMesh(g, mat, cap); M.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); const life = new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2); g.setAttribute('aLife', life); M.customDepthMaterial = DI; M.castShadow = M.receiveShadow = true; M.frustumCulled = false; scene.add(M); return { M, life, k: 0, d2: end * end }; };
    this.parts = o.far ? [part(geo, o.dist), part(o.far, 1e9)] : [part(geo, 1e9)]; LIFE.push(this); }
  refresh(y) { const P = this.parts, pl = VIEWF.fr.planes, src = this.m, R = -this.rad - 70; P.forEach(p => p.k = 0);
    for (let i = 0; i < this.n; i++) { if (this.b[i] > y + 1.5 || this.e[i] < y - 2.6) continue; const o = i * 16, x = src[o + 12], Y = src[o + 13], z = src[o + 14]; let on = true; for (let q = 0; q < 4; q++) { const n = pl[q].normal; if (n.x * x + n.y * Y + n.z * z + pl[q].constant < R) { on = false; break; } } if (!on) continue;
      const d2 = (x - VIEWF.x) ** 2 + (Y - VIEWF.y) ** 2 + (z - VIEWF.z) ** 2, p = d2 < P[0].d2 ? P[0] : P[1] || P[0], k = p.k++, im = p.M.instanceMatrix.array, ic = p.M.instanceColor.array, il = p.life.array; for (let q = 0; q < 16; q++) im[k * 16 + q] = src[o + q]; ic[k * 3] = this.c[i * 3]; ic[k * 3 + 1] = this.c[i * 3 + 1]; ic[k * 3 + 2] = this.c[i * 3 + 2]; il[k * 2] = this.b[i]; il[k * 2 + 1] = this.e[i]; }
    P.forEach(p => { p.M.count = p.k; p.M.visible = p.k > 0; if (p.k) for (const [a, s] of [[p.M.instanceMatrix, 16], [p.M.instanceColor, 3], [p.life, 2]]) { a.clearUpdateRanges(); a.addUpdateRange(0, p.k * s); a.needsUpdate = true; } }); }
}
/* gọi mỗi khung hình: chỉ nạp lại khi máy quay đã đi hoặc xoay đủ xa */
const seen = { p: new THREE.Vector3(1e9, 0, 0), q: new THREE.Quaternion(), f: 0, t: 0 };
function cullView(now) { const d = seen.p.distanceTo(cam.position), h = Math.max(6, cam.position.y * .07); if (d < h && seen.q.angleTo(cam.quaternion) < .07 && seen.f === cam.fov * cam.aspect) return; if (now - seen.t < 70) return; refreshAll(); seen.t = now; }
function refreshAll() { prepView(); LIFE.forEach(l => l.refresh(YEAR)); seen.p.copy(cam.position); seen.q.copy(cam.quaternion); seen.f = cam.fov * cam.aspect; }
function inst(geo, n, o = {}) { const m = new THREE.InstancedMesh(geo, o.mat || MAT, Math.max(1, n)); m.count = n; if (o.tint) for (let i = 0; i < n; i++) m.setColorAt(i, o.tint(i)); m.castShadow = o.shadow !== false; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; }
/* Nước */
const water = (() => {
  const t = new THREE.CanvasTexture(paintWater()); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.PlaneGeometry(RW * S, RH * S).rotateX(-Math.PI / 2);
  const m = new THREE.MeshPhongMaterial({ map: t, transparent: true, opacity: .93, shininess: 90, specular: '#5b5348' });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uT,uNight;uniform vec3 uSky;' + NOISE + 'float wv(vec2 p){return vn(p*.11+vec2(uT*.16,uT*.1))*1.2+vn(p*.31-vec2(uT*.25,-uT*.2))*.55+vn(p*.9+vec2(-uT*.5,uT*.35))*.2;}')
      .replace('#include <normal_fragment_maps>', `float wd=length(vW-cameraPosition);float ef=.6+wd*.0016;vec2 q=vW.xz;float w0=wv(q),w1=wv(q+vec2(ef,0.)),w2=wv(q+vec2(0.,ef));float ws=mix(.62,.12,smoothstep(150.,2200.,wd));vec3 wn=normalize(vec3((w0-w1)/ef*ws,1.,(w0-w2)/ef*ws));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
      .replace('#include <opaque_fragment>', `vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(V,wn),0.),4.);outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.3,.5,.2)))*vec3(.62,.8,1.05),uNight*.75);outgoingLight=mix(outgoingLight*(.9+.16*w0),uSky,clamp(.06+fr*.8,0.,.85));\n#include <opaque_fragment>`);
  };
  const me = new THREE.Mesh(g, m); me.position.set(wx(RX0 + RW / 2), WATER_Y, wz(RY0 + RH / 2)); me.receiveShadow = true; scene.add(me); return me;
})();

/* Trời */
const sky = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sd: { value: new THREE.Vector3() }, night: U.uNight },
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 top,hor,sunC,sd;uniform float night;varying vec3 d;${NOISE}void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.55,h),.7));float a=max(dot(n,sd),0.);c+=sunC*(pow(a,9.)*.22+pow(a,700.)*1.6);vec2 q=n.xz/(h+.18);float cl=vn(q*1.6)*.55+vn(q*3.7)*.3+vn(q*8.)*.15;c=mix(c,mix(hor,vec3(1.),.35)*(1.-.75*night),smoothstep(.52,.82,cl)*.38*smoothstep(.02,.22,h));vec2 st=floor(n.xz/(abs(n.y)+.4)*240.);c+=step(.9975,h2(st))*night*smoothstep(.05,.4,h)*.8;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); scene.add(sky); sky.frustumCulled = false;


/* ---------- Dựng theo bước, có báo tiến độ ---------- */
const step = (m, p) => { const a = $('#lText'), b = $('#lBar'); if (a) a.textContent = m; if (b) b.style.transform = `scaleX(${p})`; return new Promise(r => setTimeout(r, 0)); };
await step('Đang tra lại dòng sông cũ', .03); buildDike(); calcUrb();
for (let k = 0; k < KY.length; k++) { await step(`Đang vẽ Hà Nội năm ${KY[k] === 1685 ? '1685' : KY[k]}`, .05 + k * .065); buildKey(k); paintKey(k); }
setKeys(1685); makeGround(); applyYear(1685);
await step('Đang xây thành quách, cầu cống', .72);
const monuments = new THREE.Mesh(buildMonuments(), LMAT); monuments.customDepthMaterial = DL; monuments.castShadow = monuments.receiveShadow = true; monuments.frustumCulled = false; scene.add(monuments);

/* ---------- Nhà cửa ---------- */
await step('Đang dựng phố phường', .78);
function measure(st) { st.W = st.pts.map(p => [wx(p[0]), wz(p[1])]); st.acc = [0]; for (let i = 1; i < st.W.length; i++) st.acc.push(st.acc[i - 1] + Math.hypot(st.W[i][0] - st.W[i - 1][0], st.W[i][1] - st.W[i - 1][1])); st.L = st.acc[st.acc.length - 1]; st.y = st.y ?? -9999; st.end = st.end ?? 9999; return st; }
function along(st, s) { const a = st.acc; s = clamp(s, 0, a[a.length - 1] - .01); let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; a[m] <= s ? lo = m : hi = m; } const l = a[hi] - a[lo] || 1, t = (s - a[lo]) / l, A = st.W[lo], B = st.W[hi]; return { x: lerp(A[0], B[0], t), z: lerp(A[1], B[1], t), ux: (B[0] - A[0]) / l, uz: (B[1] - A[1]) / l }; }
STREETS.forEach(measure); ROADS.forEach(measure);
const plots = [], fronts = [];
function tryHouse(x, z, w, d, r, tp, zone, v) { if (!isFree(x, z, w, d, r)) return false; occupy(x, z, w, d, r); plots.push({ x, y: H(x, z) - .1, z, r, w, d, t: rnd() < tp, zone, v, h: rr(.88, 1.18), end: 9999 }); if (rnd() < .42) fronts.push([x + Math.sin(r) * (d / 2 + .6), H(x, z) + 2.1, z + Math.cos(r) * (d / 2 + .6), -9999, 1905]); return true; }
function lineLots(st, o) { for (const side of [1, -1]) for (let s = o.s0 || 2; s < st.L - 2;) { const w = rr(...o.w), d = rr(...o.d), q = along(st, s + w / 2), nx = -q.uz * side, nz = q.ux * side, off = st.w * S / 2 + o.set + d / 2, r = Math.atan2(-nx, -nz), x = q.x + nx * off, z = q.z + nz * off; if (rnd() < o.p && o.put(x, z, w, d, r)) s += w + rr(...o.gap); else s += 1.6; } }
STREETS.filter(s => s.houses).forEach(st => { for (const side of [1, -1]) for (const row of [0, 1]) for (let s = 0; s < st.L;) { const w = rr(4.5, 6.4), d = rr(7.4, 10.5), q = along(st, s + w / 2), nx = -q.uz * side, nz = q.ux * side, off = st.w * S / 2 + 1.3 + d / 2 + (row ? d + 2.2 : 0), r = Math.atan2(-nx, -nz); if (rnd() < st.houses * (row ? .8 : 1) && tryHouse(q.x + nx * off, q.z + nz * off, w, d, r, row ? .03 : .09, 'c')) s += w + rr(.05, .4) * (row ? 4 : 1); else s += 1.1; } });
for (let i = 0; i < 15000; i++) { const sx = rr(290, 515), sy = rr(198, 476); if (inCity(sx, sy)) tryHouse(wx(sx), wz(sy), rr(4.6, 7), rr(6.4, 9.5), pick([0, Math.PI]) + rr(-.2, .2) + (rnd() < .3 ? 1.57 : 0), .02, 'c'); }
VILLAGES.forEach(v => { const n = 20 + rnd() * 26 | 0; for (let i = 0; i < n; i++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()) * v.r * .86, sx = v.x + Math.cos(a) * q, sy = v.y + Math.sin(a) * q * .8, x = wx(sx), z = wz(sy), w = rr(6.5, 10), d = rr(7, 9); if (waterAt(sx, sy) > .1) continue; if (occI(x, z) >= 0) tryHouse(x, z, w, d, rr(-.3, .3), .03, 'v', v); else plots.push({ x, y: .4, z, r: rr(-.3, .3), w, d, t: false, zone: 'v', v, h: 1, end: 9999 }); } });
const OCC_A = OCC.slice();
/* nền phủ chúa cũ dần có nhà dân */
{ const keep = OCC; OCC = occCanvas(g => { g.fillStyle = '#f00'; g.fillRect(OX, OY, 640, 640); fillP(g, rect(377, 369, 449, 410), '#000'); drawWater(g, 2, '#f00', 'rgba(0,0,0,0)'); PONDS.slice(-2).forEach(l => grow(g, l, 2)); [[[376, 378], [450, 380]], [[376, 393], [450, 395]], [[394, 368], [396, 411]], [[413, 368], [413, 411]], [[433, 368], [432, 411]]].forEach(l => strokeP(g, l, 1.5, '#f00')); }); const n0 = plots.length; for (let i = 0; i < 2600; i++) tryHouse(wx(rr(377, 449)), wz(rr(369, 410)), rr(4.6, 6.6), rr(7, 10), pick([0, Math.PI]) + rr(-.12, .12), 0, 'p'); for (let i = n0; i < plots.length; i++) { plots[i].b0 = rr(1793, 1845); plots[i].y = .4; } fronts.length = fronts.length; OCC = keep; }

/* Cây trồng của thời đầu cần OCC cũ */
const trees = [], bamboos = [], arecas = [], TK = MOBILE ? .5 : 1;
const treeEnd = (sx, sy, kind) => { const u = inCity(sx, sy) ? (rnd() < .6 ? rr(1888, 1990) : 9999) : Math.min(9999, urbanYear(sx, sy) + rr(-4, 4)); return kind === 'b' ? Math.min(u, sx > 285 && sx < 520 && sy > 195 && sy < 480 ? rr(1870, 1950) : 9999) : u; };
const plant = (arr, x, z, s) => { const sx = sxOf(x), sy = syOf(z); if (waterAt(sx, sy) > .12) return; const k = occI(x, z); if (k >= 0 && OCC[k]) return; if (k >= 0) OCC[k] = 1; arr.push([x, H(x, z) - .1, z, rnd() * 6.28, s, s, s, -9999, treeEnd(sx, sy, arr === bamboos ? 'b' : 't')]); };
for (let i = 0; i < 5200 * TK; i++) { const sx = rr(290, 515), sy = rr(198, 476); if (inCity(sx, sy)) plant(pick([trees, trees, arecas, bamboos]), wx(sx), wz(sy), rr(.55, 1.05)); }
VILLAGES.forEach(v => { const n = 46 * TK; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd() * .1; plant(bamboos, wx(v.x + Math.cos(a) * v.r), wz(v.y + Math.sin(a) * v.r * .84), rr(.8, 1.3)); } for (let i = 0; i < 20 * TK; i++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()) * v.r * .85; plant(pick([trees, arecas, arecas]), wx(v.x + Math.cos(a) * q), wz(v.y + Math.sin(a) * q * .8), rr(.7, 1.1)); } });
const along2 = (line, stp, off, arr, s0, s1, p, end) => { for (let i = 0; i < line.length; i += stp) if (rnd() < p * TK) { const q = line[i], o = pick(off), a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, sx = q[0] - dy / l * o, sy = q[1] + dx / l * o; if (waterAt(sx, sy) < .12) { const s = rr(s0, s1); arr.push([wx(sx), H(wx(sx), wz(sy)) - .1, wz(sy), rnd() * 6.28, s, s, s, -9999, end ? end(sx, sy) : treeEnd(sx, sy)]); } } };
along2(RAMPART, 1, [-1.2, 1.4, 0], bamboos, .8, 1.25, 1, () => rr(1884, 1893)); along2(RAMPART, 1, [-2, 2], bamboos, .8, 1.2, .8, () => rr(1884, 1893)); along2(TO_LICH, 2, [-5, 5], trees, .5, 1, .45, (x, y) => x > 300 ? 1889 : treeEnd(x, y)); along2(KIM_NGUU, 2, [5, 6], bamboos, .6, 1, .35, () => rr(1920, 1958)); along2(DIKE_E, 2, [-4, -6, 4], bamboos, .7, 1.1, .4);
LAKES.forEach((l, i) => { const c = l.reduce((a, q) => [a[0] + q[0] / l.length, a[1] + q[1] / l.length], [0, 0]); l.forEach((p, j) => { for (let k = 0; k < (i ? 1 : 3); k++) if (rnd() < .55 * TK) { const q = l[(j + 1) % l.length], t = rnd(), px = lerp(p[0], q[0], t), py = lerp(p[1], q[1], t), d = Math.hypot(px - c[0], py - c[1]), e = 1 + rr(2, 4.5) / d; plant(trees, wx(c[0] + (px - c[0]) * e), wz(c[1] + (py - c[1]) * e), rr(.6, 1.1)); } }); });
const scatter = (poly, n, b, e, test, arr) => { const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]); for (let i = 0; i < n * TK; i++) { const sx = rr(Math.min(...xs), Math.max(...xs)), sy = rr(Math.min(...ys), Math.max(...ys)); if (!polyHit(poly, sx, sy) || (test && !test(sx, sy))) continue; const s = rr(.5, .95); (arr || (rnd() < .78 ? trees : arecas)).push([wx(sx), .4, wz(sy), rnd() * 6, s, s, s, b(), e()]); } };
const blockHit = (sx, sy, y0, y1) => BLOCKS.some(b => b[5] < y1 && b[6] > y0 && Math.abs(wx(sx) - b[0]) < 30 && Math.abs(wz(sy) - b[1]) < 30 && (() => { const c = Math.cos(b[4]), s = Math.sin(b[4]), dx = wx(sx) - b[0], dz = wz(sy) - b[1]; return Math.abs(dx * c - dz * s) < b[2] / 2 + 2 && Math.abs(dx * s + dz * c) < b[3] / 2 + 2; })());
const old = () => -9999;
scatter(HT, 220, old, () => rr(1800, 1900), (x, y) => !((x > 302 && y > 258) || (x > 128 && x < 227 && y > 250 && y < 306)) && waterAt(x, y) < .1 && !blockHit(x, y, 1600, 1690)); scatter(CUNG, 76, old, () => rr(1798, 1805), (x, y) => Math.abs(x - 343) > 9 && !blockHit(x, y, 1600, 1690)); scatter(PHU, 110, old, () => 1788, (x, y) => Math.abs(x - 413) > 9 && waterAt(x, y) < .1 && !blockHit(x, y, 1600, 1690)); scatter(VM, 40, old, () => 9999, (x, y) => Math.abs(x - 318) > 2 && waterAt(x, y) < .1 && !blockHit(x, y, 1600, 2000));
for (let i = 0; i < 520 * TK; i++) { const sx = rr(-150, 860), sy = rr(-140, 760); if (!inCity(sx, sy) && !(sx > 118 && sx < 390 && sy > 228 && sy < 345)) plant(pick([trees, bamboos]), wx(sx), wz(sy), rr(.7, 1.4)); }

/* ---------- Giai đoạn phố Pháp ---------- */
await step('Đang mở phố kiểu Pháp', .84);
const SRV = { thatch: [], tile: [], shop: [], villa: [], tube: [[], [], [], []], low: [[], []], tall: [[], [], []], ktt: [], tower: [[], [], []] };
const occInfra = (ks, y0, y1, extra) => occCanvas(g => { ks.forEach(k => drawWater(g, k, '#f00', '#000')); strokeP(g, RIVER, 26, '#f00'); ROADS.forEach(r => { if (r.y <= y1) strokeP(g, r.pts, r.w + .5, '#f00'); }); STREETS.forEach(s => { if (s.end > y0 && !s.dike) strokeP(g, s.pts, s.w + .4, '#f00'); }); strokeP(g, DIKE, 4.6, '#f00'); strokeP(g, DIKE_E, 4.6, '#f00'); strokeP(g, RAIL, 2.4, '#f00'); PARKS.forEach((p, i) => { if (i === 1 || y1 > 1950) fillP(g, p, '#f00'); }); fillP(g, VM, '#f00'); grow(g, rect(312, 248, 390, 334), 1); grow(g, HK2, 2.6); fillP(g, [[526, 184], [536, 184], [536, 200], [526, 200]], '#f00'); extra && extra(g); });
const stampBlocks = (y0, y1) => BLOCKS.forEach(b => { if (b[6] > y0 && b[5] < y1) occupy(b[0], b[1], b[2] + 1.5, b[3] + 1.5, b[4]); });
const FZ = [[366, 340], [448, 359], [470, 366], [486, 384], [488, 412], [478, 440], [424, 466], [352, 470], [354, 400], [358, 352]];
OCC = occInfra([4, 5], 1900, 1932); stampBlocks(1895, 1935);
plots.forEach(p => { const sx = sxOf(p.x), sy = syOf(p.z); if (occI(p.x, p.z) >= 0 && !isFree(p.x, p.z, p.w - 1, p.d - 1, p.r)) p.end = sy < 250 || sx < 360 ? rr(1888, 1903) : rr(1885, 1894); if (p.zone === 'c' && polyHit(FZ, sx, sy)) p.end = Math.min(p.end, rr(1887, 1908)); if (p.zone === 'p') p.end = Math.min(p.end, rr(1887, 1904)); if (p.zone === 'v') p.end = Math.min(p.end, urbanYear(sx, sy) + rr(-2, 10)); });
plots.forEach(p => { if (p.end > 1935) occupy(p.x, p.z, p.w, p.d, p.r); });
const tubeTint = () => tmpC.set(pick(TC)).multiplyScalar(rr(.82, 1)), shopTint = () => tmpC.set(pick(['#ffffff', '#f6e2b0', '#efe6d2', '#e9d09a', '#dfe3da'])).multiplyScalar(rr(.84, 1.05));
const addTube = (x, z, w, d, r, b, e, hi = 0) => { const v = clamp(rnd() * 3.2 + hi | 0, 0, 3); SRV.tube[v].push([x, .3, z, r, w / 5, rr(.94, 1.12), d / 10.6, b, e]); };
const villaLot = y => (x, z, w, d, r) => { if (!isFree(x, z, w + 1.5, d + 1.5, r)) return false; const sx = sxOf(x), sy = syOf(z); if (riverOff(sx, sy) < 54 && sx > 380) return false; occupy(x, z, w + 1, d + 1, r); const b = Math.max(y + 1, rr(y, 1914)), e = rnd() < .42 ? rr(1993, 2016) : 9999; SRV.villa.push([x, .3, z, r, w / 11, rr(.9, 1.15), d / 10, b, e]); if (e < 9999) addTube(x, z, w * .96, d, r, e, 9999, 1); return true; };
ROADS.filter(r => r.f).forEach(st => lineLots(st, { w: [8.5, 12], d: [9, 12], set: 2.2, gap: [.5, 3.5], p: .95, put: villaLot(st.y) }));
for (let i = 0; i < 11000; i++) { const sx = rr(350, 488), sy = rr(340, 470); if (polyHit(FZ, sx, sy)) villaLot(rr(1896, 1912))(wx(sx), wz(sy), rr(7.5, 10.5), rr(7.5, 10.5), rr(-.1, .1) + .28 + pick([0, 1.57, 3.14, 4.71])); }
const shopLot = (x, z, w, d, r, b) => { if (!isFree(x, z, w, d, r)) return false; occupy(x, z, w, d, r); const e = rnd() < .7 ? rr(1988, 2016) : 9999; SRV.shop.push([x, .3, z, r, w / 5.2, rr(.9, 1.2), d / 10, b, e]); if (e < 9999) addTube(x, z, w, d, r, e, 9999, -1.1); return true; };
for (let i = 0; i < 5000; i++) { const sx = rr(345, 452), sy = rr(200, 330); if (inCity(sx, sy)) shopLot(wx(sx), wz(sy), rr(4.6, 6), rr(8, 11), pick([0, Math.PI]) + rr(-.15, .15) + (rnd() < .3 ? 1.57 : 0), rr(1893, 1928)); }
/* vòng đời từng thửa đất phố cổ */
plots.forEach(p => { const a = [p.x, p.y, p.z, p.r, p.w / 5.4, p.h, p.d / 9.6], sy = syOf(p.z); if (p.b0) { const q = rr(1850, 1885); SRV.thatch.push([...a, p.b0, q]); SRV.tile.push([...a, q, p.end]); return; } let t1 = p.t ? -9999 : p.zone === 'c' ? rr(1800, 1905) : rr(1915, 1965); if (p.end < t1) t1 = p.end; if (!p.t) SRV.thatch.push([...a, -9999, t1]); if (t1 >= p.end) return; if (p.zone === 'v') { SRV.tile.push([...a, t1, p.end]); return; } const t2 = Math.min(p.end, sy < 332 ? rr(1893, 1934) : rr(1912, 1962)); SRV.tile.push([...a, t1, t2]); if (t2 >= p.end) return; const t3 = Math.min(p.end, rnd() < .72 ? rr(1987, 2016) : 9999); SRV.shop.push([p.x, p.y, p.z, p.r, p.w / 5.2, rr(.88, 1.2), p.d / 10, t2, t3]); if (t3 < p.end) addTube(p.x, p.z, p.w, p.d, p.r, t3, p.end, -1.1); });

/* ---------- Giai đoạn sau 1954 ---------- */
await step('Đang xây khu tập thể, nhà ống, cao ốc', .9);
const keepPlots = plots.filter(p => p.end > 1990), shops0 = SRV.shop.length;
const METRO = g => { strokeP(g, spline(METRO_A, 6), 3, '#f00'); strokeP(g, spline(METRO_B, 6), 3, '#f00'); };
const OCC_B = OCC; OCC = occInfra([7, 8, 9], 1950, 2030, METRO); stampBlocks(1956, 2030); for (let i = 0; i < OCC.length; i++) if (OCC_B[i]) { const sx = OX + (i % ON) / 2, sy = OY + (i / ON | 0) / 2; if (inCity(sx, sy)) OCC[i] = 1; }
const ktt = (cx, cy, rows, cols, ang, y0, y1, e0) => { const c = Math.cos(ang), s = Math.sin(ang); for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const u = (j - (cols - 1) / 2) * 60, v = (i - (rows - 1) / 2) * 27, x = wx(cx) + u * c + v * s, z = wz(cy) - u * s + v * c; if (!isFree(x, z, 52, 11, ang)) continue; occupy(x, z, 54, 15, ang); SRV.ktt.push([x, .3, z, ang, 1, 1, 1, rr(y0, y1), e0 && rnd() < .3 ? rr(e0, 2022) : 9999]); } };
ktt(310, 502, 5, 3, .05, 1960, 1965, 2008); ktt(284, 476, 5, 2, .1, 1974, 1979); ktt(462, 449, 3, 1, .5, 1960, 1964, 2010); ktt(470, 548, 5, 2, 0, 1961, 1967); ktt(474, 520, 3, 2, 0, 1962, 1968); ktt(390, 505, 4, 3, 0, 1964, 1975); ktt(176, 402, 5, 3, .1, 1971, 1980); ktt(232, 356, 4, 2, .2, 1972, 1979, 2008); ktt(150, 566, 5, 4, .1, 1981, 1988); ktt(70, 232, 5, 3, 0, 1982, 1989); ktt(326, 388, 3, 1, 0, 1965, 1972); ktt(612, 222, 4, 2, -.2, 1968, 1982); ktt(520, 520, 2, 1, -.1, 1964, 1970);
const roadPts = ROADS.flatMap(r => r.pts.filter((p, i) => i % 2 === 0 && (p[0] < 66 || p[0] > 694 || p[1] < -14 || p[1] > 612))), farOK = (x, z, m) => { const sx = sxOf(x), sy = syOf(z); return sample(FS(9), sx, sy) < .1 && sample(FS(8), sx, sy) < .1 && !roadPts.some(p => Math.abs(p[0] - sx) < m && Math.abs(p[1] - sy) < m); };
const fits = (x, z, w, d, r) => { const sx = sxOf(x), sy = syOf(z); return sx > 64 && sx < 696 && sy > -16 && sy < 616 ? isFree(x, z, w, d, r) : farOK(x, z, Math.max(w, d) / 8 + 1.6); };
const tower = (sx, sy, w, h, d, r, b, v) => { occupy(wx(sx), wz(sy), w + 6, d + 6, r); SRV.tower[v ?? (rnd() * 3 | 0)].push([wx(sx), .3, wz(sy), r, w, h, d, b, 9999]); BLOCKS.push([wx(sx), wz(sy), w, d, r, b, 9999]); };
[[532, 560], [541, 560], [550, 560], [532, 571], [541, 571], [550, 571]].forEach((p, i) => tower(p[0], p[1], 24, 78 + i * 2, 15, 0, 2012 + i * .5, 1)); [[176, 524], [185, 528], [176, 535], [186, 538]].forEach((p, i) => tower(p[0], p[1], 26, 88, 16, .3, 2012 + i * .4, 1));
let nt = 0; for (let i = 0; i < 2600 && nt < (MOBILE ? 130 : 230); i++) { const sx = rr(-170, 700), sy = rr(-60, 690), u = urbanYear(sx, sy), far = Math.hypot(sx - 420, sy - 335); if (u > 2024 || inCity(sx, sy) || far < 125 || rnd() > clamp(far / 330, .12, 1)) continue; const o = riverOff(sx, sy); if (Math.abs(o) < 66) continue; const w = rr(17, 27), d = rr(13, 20), r = rr(-.3, .3); if (!fits(wx(sx), wz(sy), w + 4, d + 4, r)) continue; tower(sx, sy, w, 38 + Math.pow(rnd(), 1.6) * 74, d, r, Math.max(u, 1999 + Math.pow(rnd(), .6) * 27)); nt++; }
const tubeLot = (y0, hi) => (x, z, w, d, r) => { if (!fits(x, z, w, d, r)) return false; const sx = sxOf(x), sy = syOf(z), u = urbanYear(sx, sy); if (u > 2026) return false; occupy(x, z, w, d, r); const b = Math.max(y0 + 2, u), t = Math.max(b, rr(1988, 2013)); if (t > b + 3) SRV.tile.push([x, .3, z, r, w / 5.4, rr(.95, 1.25), d / 9.6, b, t]); addTube(x, z, w, d, r, t, 9999, hi); return true; };
ROADS.filter(r => !r.f && !r.loop).forEach(st => { const near = st.pts.some(p => p[0] > 95 && p[0] < 620 && p[1] > 40 && p[1] < 600); if (near) lineLots(st, { w: [4.6, 6], d: [10, 13], set: 1.6, gap: [.05, .5], p: .93, put: tubeLot(st.y, st.kn || st.out ? .7 : .3) }); });
await step('Đang phủ nhà ra ngoại ô', .94);
let cl = 0; for (let gy = -112; gy < 700; gy += 8.7) for (let gx = -205; gx < 800; gx += 9.8) {
  const sx = gx + rr(-.5, .5), sy = gy + rr(-.4, .4), u = urbanYear(sx, sy); if (u > 2026 || inCity(sx, sy)) continue; if (sx > 306 && sx < 392 && sy > 244 && sy < 336) continue; const r = (nz(sx * .018 + 5, sy * .018) - .5) * 1.1, x = wx(sx), z = wz(sy);
  const inb = sx > 64 && sx < 696 && sy > -16 && sy < 616; if (inb ? isFree(x, z, 35, 27, r) : farOK(x, z, 5.5)) { if (inb) occupy(x, z, 36, 29, r); const cells = [x, .3, z, r, 1, 1, 1]; if (u < 1987) { const t = rr(1989, 2011); SRV.low[rnd() * 2 | 0].push([...cells, u, t]); SRV.tall[rnd() * 3 | 0].push([...cells, t, 9999]); } else SRV.tall[rnd() * 3 | 0].push([...cells, u, 9999]); cl++; }
  else if (inb) for (let t = 0; t < 12; t++) { const X = x + rr(-19, 19), Z = z + rr(-17, 17), w = rr(4.8, 6.4), d = rr(8, 11), q = r + pick([0, 1.57, 3.14]); if (isFree(X, Z, w, d, q) && Math.abs(riverOff(sxOf(X), syOf(Z))) > 15) { occupy(X, Z, w, d, q); const e = Math.max(u, rr(1987, 2012)); if (e > u + 3) SRV.tile.push([X, .3, Z, q, w / 5.4, rr(.95, 1.25), d / 9.6, u, e]); addTube(X, Z, w, d, q, e, 9999); } } }

/* cây đời sau: phố, công viên, bãi giữa */
ROADS.forEach(st => { const sp = st.f || st.loop ? 2.6 : 4.5; if (st.y > 2000 && !st.kn) return; for (let s = 4; s < st.L; s += sp * S * rr(.8, 1.3)) for (const sd of [1, -1]) { if (rnd() > (st.f || st.loop ? .78 : .5) * TK) continue; const q = along(st, s), o = (st.w * S / 2 + .8) * sd, x = q.x - q.uz * o, z = q.z + q.ux * o, k = rr(.62, 1.02); if (sample(FS(9), sxOf(x), syOf(z)) < .15) trees.push([x, .3, z, rnd() * 6, k, k, k, Math.max(st.y + 4, rr(1896, 1925)), 9999]); } });
scatter(PARKS[0], 190, () => rr(1959, 1968), () => 9999, (x, y) => sample(FS(7), x, y) < .15, trees); scatter(PARKS[1], 110, () => rr(1890, 1900), () => 9999, null, trees); scatter(PARKS[2], 90, () => rr(1972, 1982), () => 9999, (x, y) => sample(FS(7), x, y) < .15, trees); scatter(rect(320, 255, 378, 330), 90, () => rr(1897, 1915), () => 9999, (x, y) => !blockHit(x, y, 1890, 2030) && Math.abs(x - 331.5) > 3, trees); HK2.forEach(p => { for (let i = 0; i < 2; i++) { const a = 1.12 + rnd() * .12, k = rr(.6, 1); trees.push([wx(433 + (p[0] - 433) * a) + rr(-3, 3), .3, wz(332 + (p[1] - 332) * a) + rr(-3, 3), rnd() * 6, k, k, k, rr(1888, 1905), 9999]); } });
for (let i = 0; i < 620 * TK; i++) { const y = rr(70, 325), o = rr(-10, 8), p = ROFF(y, o); if (sample(FS(5), p[0], p[1]) < .1 && sample(FS(9), p[0], p[1]) < .1) { const k = rr(.4, .8); pick([trees, arecas, bamboos]).push([wx(p[0]), .2, wz(p[1]), rnd() * 6, k, k, k, rr(1922, 1985), 9999]); } }
/* cây cũ gặp công trình mới thì mất */
const hitA = new Uint8Array(OCC_B); [trees, bamboos, arecas].forEach(A => A.forEach(t => { if (t[7] > -9000) return; const sx = sxOf(t[0]), sy = syOf(t[2]), k = occI(t[0], t[2]); if (sample(FS(2), sx, sy) > .2 && waterAt(sx, sy) < .12) t[8] = Math.min(t[8], 1802); if (k >= 0 && hitA[k] && inCity(sx, sy)) t[8] = Math.min(t[8], rr(1887, 1910)); if (sx > 312 && sx < 390 && sy > 247 && sy < 334) t[8] = Math.min(t[8], rr(1799, 1805)); }));
const gt = () => tmpC.setRGB(rr(.78, 1.12), rr(.84, 1.1), rr(.7, 1)), ht = () => { const k = rr(.74, 1.16); return tmpC.setRGB(k, k * rr(.93, 1.02), k * rr(.82, 1.05)); };
const ND = MOBILE ? .6 : 1, far = (g, d, rad = 20) => ({ far: g, dist: d * ND, rad });
new LifeMesh(houseGeo(false), SRV.thatch, IMAT, ht, far(farGeo.house(0), 620)); new LifeMesh(houseGeo(true), SRV.tile, IMAT, ht, far(farGeo.house(1), 620)); new LifeMesh(shopGeo(), SRV.shop, UMAT, shopTint); new LifeMesh(villaGeo(), SRV.villa, UMAT, () => tmpC.set(pick(['#ffffff', '#f4dfae', '#ecd59c', '#f2ecdd'])).multiplyScalar(rr(.9, 1.05)), far(farGeo.villa(), 800));
[[2, 1], [3, 0], [4, 1], [5, 0]].forEach((f, i) => new LifeMesh(tubeGeo(f[0] + 1, f[1]), SRV.tube[i], UMAT, tubeTint, far(farGeo.tube(f[0] + 1, f[1]), 520, 30))); SRV.low.forEach(l => new LifeMesh(clusterGeo(0), l, UMAT, () => tmpC.setScalar(rr(.84, 1.04)))); SRV.tall.forEach(l => new LifeMesh(clusterGeo(1), l, UMAT, () => tmpC.setScalar(rr(.8, 1)))); new LifeMesh(kttGeo(), SRV.ktt, UMAT, () => tmpC.setRGB(rr(.85, 1), rr(.84, .98), rr(.78, .95))); SRV.tower.forEach((l, i) => new LifeMesh(towerGeo(i), l, TMAT, () => tmpC.setRGB(rr(.82, 1), rr(.84, 1), rr(.86, 1.02)), { rad: 140 }));
new LifeMesh(treeGeo(), trees, IMAT, gt, far(farGeo.tree(), 420)); new LifeMesh(bambooGeo(), bamboos, IMAT, gt, far(farGeo.bamboo(), 420)); new LifeMesh(arecaGeo(), arecas, IMAT, gt, far(farGeo.areca(), 420));

/* ---------- Người, xe ---------- */
await step('Đang gọi người ra phố', .97);
const curve = T => y => { if (y <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (y < T[i][0]) return lerp(T[i - 1][1], T[i][1], (y - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };
const WALKW = [...STREETS.filter(s => s.busy), ...ROADS.filter(r => r.f || r.loop || r.kn || r.out || r.y < 1990)]; WALKW.forEach(s => s.wk = s.L * (s.busy || (s.f ? .9 : .35)) * (s.w > 1.9 ? 1.1 : 1));
const chooser = list => { const T = list.reduce((a, s) => a + s.wk, 0); return () => { let r = rnd() * T, k = 0; while ((r -= list[k].wk) > 0 && k < list.length - 1) k++; return list[k]; }; };
const NP = MOBILE ? 800 : 2100, pw = chooser(WALKW), people = []; for (let i = 0; i < NP; i++) { const st = pw(); people.push({ st, s: rnd() * st.L, v: rr(.9, 1.7) * (rnd() < .5 ? 1 : -1) * (rnd() < .12 ? .02 : 1), o: (rnd() < .5 ? 1 : -1) * rr(.12, .46) * st.w * S, ph: rnd() * 6.28, pole: i % 4 === 0, h: rr(.92, 1.08), hat: rnd(), c: rnd() }); }
const robeO = ['#6b4a31', '#54402f', '#7d5a3a', '#3d3a44', '#8a6a48', '#a88a63', '#6a2f27', '#35506a', '#b7a785', '#4b5a3c'], robeN = ['#3f5f8a', '#c9cdd2', '#8a3b3b', '#2f3338', '#d8c27a', '#5f8a6a', '#b06a8a', '#7a8796', '#e2ddd0', '#476b9a'];
const robeM = inst(personBody(), NP, { shadow: false, tint: () => tmpC.set('#fff') }), headM = inst(personHead(), NP, { shadow: false }), bareM = inst((() => { const b = new Builder(); b.at(0, 0, 0); b.geo(new THREE.SphereGeometry(.17, 6, 5), '#a9774f', 0, 1.52, 0); b.geo(new THREE.SphereGeometry(.185, 6, 4, 0, 6.3, 0, 1.5), '#26211d', 0, 1.56, -.02); return b.out(); })(), NP, { shadow: false }), poleM = inst(personPole(), Math.ceil(NP / 4), { shadow: false });
let robeEra = -1; function robes(y) { const e = y < 1956 ? 0 : y < 1988 ? 1 : 2; if (e === robeEra) return; robeEra = e; people.forEach(p => (p.col = p.col || new THREE.Color()).set(e === 2 ? robeN[p.c * 10 | 0] : e === 1 ? ['#7d8a8f', '#5f6b5a', '#d8d4c6', '#4a5a70', '#8a7a5c'][p.c * 5 | 0] : robeO[p.c * 10 | 0])); }
const hatF = curve([[1950, 1], [1975, .75], [1990, .4], [2005, .12], [2026, .05]]), pplF = curve([[1685, .42], [1880, .46], [1930, .6], [1990, .7], [2026, .62]]), poleF = curve([[1950, 1], [1990, .35], [2026, .06]]);
let market = false, QL = 1; const marketOn = () => market && YEAR < 1950, activeP = () => Math.round(NP * QL * (marketOn() ? 1 : pplF(YEAR)));
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0), live = st => YEAR >= st.y && YEAR < st.end;
/* chỉ nạp người đang thấy được; quá 620 đơn vị thì người nhỏ hơn một điểm ảnh nên bỏ */
function movePeople(dt, t) { const n = activeP(), hf = hatF(YEAR), pf = poleF(YEAR); let k = 0, kh = 0, kb = 0, kp = 0; for (let i = 0; i < n; i++) { const p = people[i], L = p.st.L; p.s += p.v * dt; if (p.s > L - .5) { p.s = L - .5; p.v = -Math.abs(p.v); } else if (p.s < .5) { p.s = .5; p.v = Math.abs(p.v); } if (!live(p.st)) continue; const q = along(p.st, p.s), sg = Math.sign(p.v), x = q.x - q.uz * p.o, z = q.z + q.ux * p.o; if (!inView(x, 1, z, 4, 620)) continue; const mv = Math.abs(p.v) > .1; dummy.position.set(x, H(x, z) + (mv ? Math.abs(Math.sin(t * 5 + p.ph)) * .07 : 0), z); dummy.rotation.set(0, Math.atan2(q.ux * sg, q.uz * sg), mv ? Math.sin(t * 5 + p.ph) * .035 : 0); dummy.scale.setScalar(p.h); dummy.updateMatrix(); robeM.setMatrixAt(k, dummy.matrix); robeM.setColorAt(k++, p.col); if (p.hat < hf) headM.setMatrixAt(kh++, dummy.matrix); else bareM.setMatrixAt(kb++, dummy.matrix); if (p.pole && p.hat < pf) poleM.setMatrixAt(kp++, dummy.matrix); }
  [[robeM, k], [headM, kh], [bareM, kb], [poleM, kp]].forEach(([m, c]) => { m.count = c; m.visible = c > 0; m.instanceMatrix.needsUpdate = true; }); robeM.instanceColor.needsUpdate = true; }

const fleets = [], BR = {}; for (const k in BRIDGES) { const q = BRIDGES[k], pts = []; for (let s = 0; s <= q.L; s += 12) pts.push([q.a[0] + q.ux * s, q.a[1] + q.uz * s]); BR[k] = { W: pts, acc: pts.map((p, i) => i * 12), L: (pts.length - 1) * 12, w: q.W / S, y: { lb: 1903, cd: 1986, vt: 2010, tt: 2007, nt: 2015 }[k], end: 9999, hf: s => q.ramp(s) + .1, wk: q.L * (k === 'lb' ? 1 : 3), br: 1 }; }
class Fleet { constructor(geo, cap, count, list, v, lane, tint, filt) { this.cap = Math.round(cap * (MOBILE ? .4 : 1)); this.count = count; const ch = chooser(list); this.v = []; for (let i = 0; i < this.cap; i++) { const st = ch(), d = rnd() < .5 ? 1 : -1; this.v.push({ st, s: rnd() * st.L, d, v: rr(...v), o: d * rr(...lane) * st.w * S }); } this.m = inst(geo, this.cap, { tint: tint || (() => tmpC.set('#fff')), shadow: false }); this.col = this.m.instanceColor.array.slice(); fleets.push(this); }
  move(dt) { const n = Math.round(this.cap * QL * this.count(YEAR)), C = this.m.instanceColor; let k = 0; for (let i = 0; i < n; i++) { const c = this.v[i], st = c.st; if (!live(st)) continue; c.s += c.v * c.d * dt; if (c.s > st.L || c.s < 0) { c.s = clamp(c.s, 0, st.L); c.d *= -1; c.o *= -1; } const q = along(st, c.s), x = q.x - q.uz * c.o, z = q.z + q.ux * c.o; if (!inView(x, 3, z, 10, 1100)) continue; dummy.position.set(x, st.hf ? st.hf(c.s) : H(x, z) + .05, z); dummy.rotation.set(0, Math.atan2(q.ux * c.d, q.uz * c.d), 0); dummy.scale.setScalar(1); dummy.updateMatrix(); this.m.setMatrixAt(k, dummy.matrix); C.setXYZ(k++, this.col[i * 3], this.col[i * 3 + 1], this.col[i * 3 + 2]); } this.m.count = k; this.m.visible = k > 0; if (k) this.m.instanceMatrix.needsUpdate = C.needsUpdate = true; } }
ROADS.forEach(r => { const c = r.pts[r.pts.length >> 1]; r.wk = r.L * r.w * (r.f || r.kn || r.loop ? 1.5 : Math.hypot(c[0] - 420, c[1] - 350) < 230 ? .9 : .3); }); STREETS.forEach(r => r.wk = r.L * 3.4); const MAIN = [...ROADS, BR.cd, BR.vt, BR.nt, BR.tt], ALLR = [...ROADS, ...STREETS.filter(s => s.busy > .9 && s.end > 9000), BR.lb, BR.cd], carC = ['#e9e9e6', '#2e3134', '#9aa0a5', '#a8332c', '#35506e', '#c9c4b6', '#55595c'];
new Fleet(rickGeo(), 110, curve([[1885, 0], [1895, .6], [1930, 1], [1948, .2], [1954, 0]]), [...ROADS.filter(r => r.f || r.loop), ...STREETS.filter(s => s.w > 2.1 && s.end > 9000)], [2.4, 3.6], [.1, .3]);
new Fleet(bikeGeo(), 560, curve([[1910, 0], [1930, .08], [1955, .35], [1975, .9], [1990, 1], [2000, .35], [2012, .07], [2026, .09]]), ALLR, [3.4, 5.2], [.1, .42], () => tmpC.set(pick(robeN)));
new Fleet(motoGeo(), 1250, curve([[1962, 0], [1985, .05], [1995, .45], [2005, .85], [2015, 1], [2026, .92]]), ALLR, [6, 11], [.06, .42], () => tmpC.set(pick(['#a8332c', '#2f3c52', '#d9d9d4', '#3b3f42', '#7a8c9a', '#c9b04a'])));
new Fleet(carGeo(), 620, curve([[1908, 0], [1930, .06], [1950, .08], [1985, .07], [1998, .25], [2010, .65], [2026, 1]]), MAIN, [7, 13], [.13, .36], () => tmpC.set(pick(carC))); new Fleet(busGeo(), 46, curve([[1960, 0], [1985, .25], [2003, .8], [2026, 1]]), MAIN.filter(r => r.w > 2.1), [6, 9], [.3, .36]);
new Fleet(tramGeo(), 9, y => y >= 1901 && y < 1991 ? 1 : 0, [ROADS.find(r => r.f && r.pts[0][0] === 441), ROADS.find(r => r.y === 1905 && r.pts[0][0] === 366), ROADS.find(r => r.pts[0][0] === 300 && r.y === 1905), ROADS.find(r => r.f && r.pts[0][0] === 396)].filter(Boolean), [5, 6.5], [.02, .05]);
/* đoàn tàu: nhiều toa nối nhau trên một tuyến */
const consist = []; function train(pts, hf, geo, n, sp, v, y0, k) { const st = measure({ pts, w: 2 }); const m = inst(geo, n * k); for (let i = 0; i < k; i++) consist.push({ st, hf, m, n, sp, v: i % 2 ? -v : v, s: st.L * (i + .3) / k, y0, i0: i * n }); }
const carT = m => { const b = new Builder(); b.at(0, 0, 0); if (m) { b.box(3, 3.2, 12, '#dfe4e2', 0, .3, 0); b.box(3.06, 1.1, 11, '#33414a', 0, 1.5, 0); b.box(3.05, .4, 12, m === 2 ? '#3f6fae' : '#3f8f5c', 0, .6, 0); } else { b.box(2.8, 3, 11.4, '#4f6a52', 0, .7, 0); b.box(2.86, .9, 10, '#39413f', 0, 2.1, 0); b.box(3, .3, 11.8, '#55524d', 0, 3.7, 0); } return b.out(); };
{ const e = BRIDGES.lb, r = RAIL.slice(), far = spline([[532, 192], [590, 172], [700, 186], [860, 190], [960, 200]], 4); const A = [e.a[0], e.a[1]]; train([...r, ...[.15, .3, .45, .6, .75, .9].map(t => [lerp(428, 532, t), lerp(234.5, 192, t)]), ...far], (x, z) => { const s = (x - A[0]) * e.ux + (z - A[1]) * e.uz, o = Math.abs(-(x - A[0]) * e.uz + (z - A[1]) * e.ux); return s > 0 && s < e.L && o < 9 ? e.ramp(s) + .1 : H(x, z); }, carT(0), 7, 12.4, 15, 1902, 1); train(METRO_A, () => 11, carT(1), 4, 12.6, 22, 2021.8, 3); train(METRO_B, () => 11, carT(2), 4, 12.6, 22, 2024.6, 3); }
function moveTrains(dt) { consist.forEach(c => { const on = YEAR >= c.y0; c.s += c.v * dt; const len = c.n * c.sp; if (c.v > 0 && c.s > c.st.L + len) c.s = 0; if (c.v < 0 && c.s < -len) c.s = c.st.L; for (let i = 0; i < c.n; i++) { const s = c.s - Math.sign(c.v) * i * c.sp; if (!on || s < 1 || s > c.st.L - 1) { c.m.setMatrixAt(c.i0 + i, ZERO); continue; } const q = along(c.st, s); dummy.position.set(q.x, c.hf(q.x, q.z), q.z); dummy.rotation.set(0, Math.atan2(q.ux, q.uz), 0); dummy.scale.setScalar(1); dummy.updateMatrix(); c.m.setMatrixAt(c.i0 + i, dummy.matrix); } c.m.instanceMatrix.needsUpdate = true; }); }
/* sạp chợ, voi */
const stalls = [], spots = [[442, 282, 7, 5], [433, 289, 9, 3], [366, 340, 12, 5], [396, 289, 6, 3], [448, 300, 4, 10]]; STREETS.forEach(st => { if (st.busy < 1 || st.end < 9000) return; for (let s = 6; s < st.L - 6; s += rr(5, 13)) { const q = along(st, s), sd = rnd() < .5 ? 1 : -1, o = st.w * S / 2 - .9; stalls.push([q.x - q.uz * o * sd, 0, q.z + q.ux * o * sd, Math.atan2(q.uz * sd, -q.ux * sd), rr(.62, .85)]); } });
spots.forEach(([x, y, a, c]) => { for (let i = 0; i < 26; i++) { const X = wx(x + rr(-a, a)), Z = wz(y + rr(-c, c)); if (!blockHit(sxOf(X), syOf(Z), 1600, 1690) && waterAt(sxOf(X), syOf(Z)) < .1 && !OCC_A[occI(X, Z)]) stalls.push([X, 0, Z, rnd() * 6, rr(.8, 1.05)]); } }); for (let i = stalls.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0;[stalls[i], stalls[j]] = [stalls[j], stalls[i]]; }
const stallM = inst(stallGeo(), stalls.length, { tint: gt }); stalls.forEach((a, i) => { dummy.position.set(a[0], H(a[0], a[2]), a[2]); dummy.rotation.set(0, a[3], 0); dummy.scale.setScalar(a[4]); dummy.updateMatrix(); stallM.setMatrixAt(i, dummy.matrix); }); const stallF = curve([[1880, .16], [1930, .2], [1960, .08], [1990, .12], [2026, .03]]); function setMarket(m) { market = m; stallM.count = marketOn() ? stalls.length : Math.round(stalls.length * stallF(YEAR)); shadowDirty = true; }
const eles = [], eleSt = [STREETS.find(s => s.w === 2.8), STREETS.find(s => s.pts[0][0] === 366 && s.w === 2.2)].filter(Boolean); for (let i = 0; i < 4; i++) { const st = eleSt[i % eleSt.length]; eles.push({ st, s: rnd() * st.L, v: 1.1 * (i % 2 ? 1 : -1), ph: i }); } for (let i = 0; i < 10; i++) eles.push({ x: wx(150 + i % 5 * 12), z: wz(268 + (i / 5 | 0) * 12), r: 1.57, ph: i }); const eleM = inst(elephantGeo(), eles.length);
function moveEles(dt, t) { eleM.visible = YEAR < 1802; if (!eleM.visible) return; eles.forEach((e, i) => { let x = e.x, z = e.z, r = e.r; if (e.st) { const L = e.st.L; e.s += e.v * dt; if (e.s > L - 8 || e.s < 8) { e.s = clamp(e.s, 8, L - 8); e.v *= -1; } const q = along(e.st, e.s), sg = Math.sign(e.v); x = q.x; z = q.z; r = Math.atan2(q.ux * sg, q.uz * sg); } dummy.position.set(x, H(x, z) + Math.sin(t * 2 + e.ph) * .05, z); dummy.rotation.set(0, r + Math.sin(t * .6 + e.ph) * .06, Math.sin(t * 1.6 + e.ph) * .025); dummy.scale.setScalar(e.st || YEAR < 1789 ? 1 : 0); dummy.updateMatrix(); eleM.setMatrixAt(i, dummy.matrix); }); eleM.instanceMatrix.needsUpdate = true; }

/* ---------- Thuyền, tàu ---------- */
const RST = measure({ pts: RIVER, w: 1 }), sOfY = y => { let b = 0, m = 1e9; RIVER.forEach((p, i) => { const d = Math.abs(p[1] - y); if (d < m && p[0] > 250) { m = d; b = i; } }); return RST.acc[b]; };
const rs0 = sOfY(40), rs1 = sOfY(520), boats = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const wat = (q, o) => waterAt(sxOf(q.x - q.uz * o), syOf(q.z + q.ux * o));
const B_S = [...boats(MOBILE ? 50 : 100, () => ({ s: rr(rs0, rs1), o: rr(-95, 118), v: rr(1.2, 3) * (rnd() < .5 ? 1 : -1), ph: rnd() * 9 })), ...boats(95, () => ({ s: sOfY(rr(206, 400)) + rr(-9, 9), g: rr(1, 15), v: 0, a: 1.57 + rr(-.35, .35), ph: rnd() * 9 }))], B_J = [...boats(20, () => ({ s: rr(sOfY(214), sOfY(390)), g: rr(24, 42), v: 0, a: rr(-.25, .25), ph: rnd() * 9 })), ...boats(9, i => ({ s: rr(rs0, rs1), o: rr(-60, 70), v: rr(2, 3.4) * (i % 2 ? 1 : -1), ph: rnd() * 9 }))], B_T = boats(7, i => i < 3 ? { s: sOfY(262 + i * 26), g: 22, v: 0, a: .1, ph: i } : { s: rr(rs0, rs1), o: rr(-90, -20), v: 5 * (i % 2 ? 1 : -1), ph: i }), B_B = boats(13, i => ({ s: rr(rs0, rs1), o: rr(-118, -74), v: rr(2, 3.4) * (i % 2 ? 1 : -1), ph: i })), B_G = boats(4, i => ({ s: sOfY(330) + i * 62, o: 34 + i * 13, v: -6.4, ph: i }));
const BM_ = [[B_S, inst(sampanGeo(), B_S.length, { tint: gt }), curve([[1900, 1], [1935, .7], [1960, .45], [1990, .16], [2026, .07]])], [B_J, inst(junkGeo(), B_J.length, { tint: gt }), curve([[1905, 1], [1945, .5], [1960, 0]])], [B_T, inst(steamerGeo(), 7), y => y > 1886 && y < 1956 ? 1 : 0], [B_B, inst(bargeGeo(), 13), curve([[1972, 0], [1985, .5], [2010, 1]])], [B_G, inst(galleyGeo(), 4), y => y < 1787 ? 1 : 0]];
const oars = []; B_G.forEach((g, i) => { for (let k = 0; k < 11; k++) for (const s of [1, -1]) oars.push([i, k, s]); }); const oarM = inst((() => { const b = new Builder(); b.at(0, 0, 0); b.box(7.4, .12, .14, '#c9a46a', 3.6, 0, 0); b.box(1.5, .07, .4, '#c9a46a', 7.6, 0, 0); return b.out(); })(), oars.length), galX = []; let bf = 0;
function moveBoats(dt, t) { bf++; BM_.forEach(([list, mesh, cnt], bi) => { const f = cnt(YEAR); mesh.visible = f > 0; if (!f) return; list.forEach((b, i) => { b.s += b.v * dt; if (b.s > rs1) b.s = rs0; if (b.s < rs0) b.s = rs1; const q = along(RST, b.s); if (b.cur === undefined || (i + bf) % 12 === 0) { let o; if (b.g) { o = 172; while (o > -60 && wat(q, o) < .82) o -= 4; o -= b.g; if (wat(q, o) < .7) o += b.g * .7; } else { o = b.o; for (let m = 1; m < 24 && wat(q, o) < .88; m++) o = b.o + (m % 2 ? -1 : 1) * Math.ceil(m / 2) * 13; } b.tg = o; if (b.cur === undefined) b.cur = o; } b.cur += (b.tg - b.cur) * Math.min(1, dt * 1.2); const o = b.cur, x = q.x - q.uz * o, z = q.z + q.ux * o, sg = b.v < 0 ? -1 : 1, show = (i * .618 + .11) % 1 < f && wat(q, o) > .55; dummy.position.set(x, WATER_Y + Math.sin(t * 1.1 + b.ph) * .12, z); dummy.rotation.set(Math.sin(t * .9 + b.ph) * .02, Math.atan2(q.ux * sg, q.uz * sg) + (b.a || 0), Math.sin(t * 1.3 + b.ph) * .035); dummy.scale.setScalar(show ? 1 : 0); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); if (bi === 4) galX[i] = dummy.matrix.clone(); }); mesh.instanceMatrix.needsUpdate = true; });
  oarM.visible = YEAR < 1787; if (!oarM.visible) return; const par = new THREE.Matrix4(); dummy.rotation.order = 'YXZ'; oars.forEach(([g, k, s], i) => { const a = t * 2.4 + B_G[g].ph * .7; dummy.position.set(s * 1.7, 1, -4 + k * 1.6); dummy.rotation.set(0, (s > 0 ? 0 : Math.PI) + s * Math.sin(a) * .45, -.2 + Math.max(0, Math.cos(a)) * .17); dummy.scale.setScalar(1); dummy.updateMatrix(); par.multiplyMatrices(galX[g], dummy.matrix); oarM.setMatrixAt(i, par); }); dummy.rotation.order = 'XYZ'; oarM.instanceMatrix.needsUpdate = true; }

/* ---------- Đèn, lửa ---------- */
const lampMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { n: U.uNight, t: U.uT, y: U.uYear, pr: { value: PR } }, vertexShader: 'attribute float k;attribute vec2 lf;uniform float t,pr,y;varying float v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=.75+.25*sin(t*(2.+k*3.)+k*40.);gl_PointSize=clamp(pr*(4200.+2600.*k)/-p.z,3.2*pr,130.*pr);gl_Position=(y<lf.x||y>lf.y)?vec4(0.,0.,9.,1.):projectionMatrix*p;}', fragmentShader: 'uniform float n;varying float v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.2);gl_FragColor=vec4(vec3(1.,.55,.18)*a*1.1+vec3(1.,.85,.5)*pow(a,5.),1.)*n*v;}' });
const lamps = (() => { const L = [...fronts], ex = (sx, sy, y, n, r, e) => { for (let i = 0; i < n; i++) L.push([wx(sx + rr(-r, r)), y, wz(sy + rr(-r, r) * .7), -9999, e]); }; ex(343, 288, 5, 34, 30, 1804); ex(413, 388, 5, 46, 32, 1787); ex(366, 326, 8, 4, 3, 1804); VILLAGES.forEach(v => ex(v.x, v.y, 2.2, 5, v.r * .6, 1950)); ROADS.forEach(r => { for (let s = 6; s < r.L; s += 30) { const q = along(r, s), sd = (s / 30 | 0) % 2 ? 1 : -1, o = r.w * S / 2 * sd; L.push([q.x - q.uz * o, 6, q.z + q.ux * o, Math.max(r.y, 1895), 9999]); } }); STREETS.forEach(r => { if (r.end > 9000 && !r.dike) for (let s = 6; s < r.L; s += 24) { const q = along(r, s); L.push([q.x - q.uz * r.w * 1.8, 5, q.z + q.ux * r.w * 1.8, 1900, 9999]); } }); for (const k in BR) for (let s = 8; s < BR[k].L; s += 22) { const q = along(BR[k], s); L.push([q.x - q.uz * 4, BR[k].hf(s) + 4, q.z + q.ux * 4, BR[k].y, 9999]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap(a => a.slice(0, 3)), 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(L.map(() => rnd()), 1)); g.setAttribute('lf', new THREE.Float32BufferAttribute(L.flatMap(a => [a[3], a[4]]), 2)); const p = new THREE.Points(g, lampMat); p.frustumCulled = false; scene.add(p); return p; })();
const fire = (() => { const n = 900, P = [], K = []; for (let i = 0; i < n; i++) { const p = [rr(380, 446), rr(371, 408)]; P.push(wx(p[0]), 2, wz(p[1])); K.push(rnd()); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(K, 1)); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.uT, a: { value: 0 }, pr: lampMat.uniforms.pr }, vertexShader: 'attribute float k;uniform float t,a,pr;varying float l,q;void main(){l=fract(t*(.22+k*.2)+k*17.);q=step(.5,fract(k*7.3));vec3 p=position;float hh=q>.5?90.:24.;p.y+=l*hh*(.5+k);p.x+=l*(q>.5?40.:5.)*(.4+k);p.z+=sin(t*2.+k*50.)*2.*l;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=pr*(q>.5?16000.*(.4+l):9000.*(1.-l*.7))/-m.z*a;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float a;varying float l,q;void main(){float d=length(gl_PointCoord-.5)*2.;float s=max(0.,1.-d);vec3 c=q>.5?vec3(.2,.18,.17):mix(vec3(1.,.8,.25),vec3(.9,.22,.05),l);gl_FragColor=vec4(c,s*(1.-l)*(q>.5?.3:.85)*a);}' }); const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; scene.add(p); return { p, m }; })();

/* ---------- Bờ sông năm 1685 ---------- */
const nowG = new THREE.Group(); nowG.visible = false; scene.add(nowG);
{ const l = offsetLine(RIVER, 42.5).filter(p => p[1] > 30 && p[1] < 560 && p[0] > 250), p = [], ix = [], a = offsetLine(l, .9), b = offsetLine(l, -.9); a.forEach((q, i) => { p.push(wx(q[0]), 9, wz(q[1]), wx(b[i][0]), 9, wz(b[i][1])); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffd23f', side: THREE.DoubleSide, fog: false, toneMapped: false, transparent: true, opacity: .95, depthTest: false })); m.renderOrder = 9; nowG.add(m); }

/* ---------- Giờ trong ngày ---------- */
const KEY = [[0, '#0e1a42', '#2a3c70', '#8fa6e0', 1.5, '#6f86c4', '#3a4562', 1.7, 1.15, .00036, 1], [4.6, '#16234f', '#45527f', '#8fa0d8', 1.2, '#7485bd', '#3c465e', 1.6, 1.1, .0006, .95], [5.7, '#4c6296', '#dba88a', '#ff9d6b', 1.2, '#a9a5bd', '#5d5a4b', 1.3, 1, .00075, .35], [7, '#5f8fc0', '#e6d3b3', '#ffd9a6', 2.9, '#c9d6e6', '#7c7a58', 1.5, .98, .00048, 0], [10, '#3f82c4', '#c6dbe4', '#fff1d8', 3.6, '#cfe0f0', '#8c8a62', 1.5, .95, .0003, 0], [14, '#3f80c0', '#cfdcdd', '#ffedcc', 3.6, '#cfdff0', '#8c8a62', 1.5, .95, .0003, 0], [16.6, '#4b7fb5', '#ecd0a0', '#ffcd8c', 3.3, '#c9cfdd', '#8a7d55', 1.35, .98, .00036, 0], [18, '#52669c', '#eea473', '#ffa56c', 2.5, '#bdb4cc', '#7d6e5e', 1.75, 1.12, .00044, .25], [18.9, '#2c376c', '#96677a', '#c98a9c', 1.1, '#8080b0', '#45455a', 1.45, 1.08, .0005, .85], [20, '#111e48', '#314278', '#8fa6e0', 1.5, '#748ac6', '#3d4864', 1.7, 1.15, .00038, 1], [24, '#0e1a42', '#2a3c70', '#8fa6e0', 1.5, '#6f86c4', '#3a4562', 1.7, 1.15, .00036, 1]];
const sunDir = new THREE.Vector3(); let hour = 7.2, shadowDirty = true; const cA = new THREE.Color(), cB = new THREE.Color();
function setHour(h) {
  hour = h; let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] <= h) i++; const A = KEY[i], B = KEY[i + 1], t = clamp((h - A[0]) / (B[0] - A[0]), 0, 1), mix = k => cA.set(A[k]).lerp(cB.set(B[k]), t), num = k => lerp(A[k], B[k], t);
  const day = h > 5.4 && h < 18.6, a = day ? (h - 5.4) / 13.2 * Math.PI : ((h + 24 - 18.6) % 24) / 10.8 * Math.PI, el = day ? Math.sin(a) * 1.08 + .07 : .75; sunDir.set(Math.cos(a) * (day ? 1 : .5), el, day ? .42 : .5).normalize();
  const su = sky.material.uniforms; su.top.value.copy(mix(1)); su.hor.value.copy(mix(2)); scene.fog.color.copy(su.hor.value); U.uSky.value.copy(su.hor.value).lerp(su.top.value, .35); su.sunC.value.copy(mix(3)).multiplyScalar(day ? 1 : .25); su.sd.value.copy(sunDir); sun.color.copy(mix(3)); sun.intensity = num(4); hemi.color.copy(mix(5)); hemi.groundColor.copy(mix(6)); hemi.intensity = num(7); renderer.toneMappingExposure = num(8); scene.fog.density = num(9); U.uNight.value = num(10); lamps.visible = U.uNight.value > .02; shadowDirty = true;
}

/* ---------- Máy quay ---------- */
const view = { x: wx(430), z: wz(300), d: 900, az: .9, pol: 1.02 }, goal = { ...view }; let flyK = 5, walk = null; const MAXP = 1.44;
function applyOrbit() { const h = Math.max(.4, H(view.x, view.z)), s = Math.sin(view.pol); cam.position.set(view.x + Math.sin(view.az) * s * view.d, h + Math.cos(view.pol) * view.d, view.z + Math.cos(view.az) * s * view.d); const m = H(cam.position.x, cam.position.z) + 4; if (cam.position.y < m) cam.position.y = m; cam.lookAt(view.x, h + Math.min(6, view.d * .03), view.z); cam.near = clamp(view.d * .02, .5, 6); cam.fov = innerWidth < innerHeight ? 56 : 42; cam.updateProjectionMatrix(); }
function clampGoal() { goal.d = clamp(goal.d, 28, 2300); goal.pol = clamp(goal.pol, .12, MAXP); goal.x = clamp(goal.x, wx(60), wx(700)); goal.z = clamp(goal.z, wz(20), wz(620)); }
function fly(x, z, d, az, pol, k = 1.5) { const da = ((az - view.az + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; Object.assign(goal, { x, z, d: d * (innerWidth < innerHeight ? 1.25 : 1), az: view.az + da, pol }); flyK = REDUCED ? 60 : k; clampGoal(); }
function updShadow() { const c = walk ? cam.position : sun.target.position, R = walk ? 130 : clamp(view.d * .75, 110, 950); if (!walk) c.set(view.x, 0, view.z); else sun.target.position.copy(cam.position); sun.position.copy(sun.target.position).addScaledVector(sunDir, 1600); const s = sun.shadow.camera; s.left = s.bottom = -R; s.right = s.top = R; s.near = 200; s.far = 3200; s.updateProjectionMatrix(); sun.shadow.normalBias = R / 420; sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; lastSh = [view.x, view.z, view.d, cam.position.x, cam.position.z]; shadowDirty = false; } let lastSh = [0, 0, 0, 0, 0];


/* ===== Địa điểm theo thời ===== b: năm xuất hiện, e: năm mất */
const PL = [
  { n: 'Phố phường Kẻ Chợ', b: 0, e: 1888, s: [421, 291], y: 12, d: 190, az: .75, p: 1.05, pr: 1, c: 1, t: 'Khu buôn bán kẹp giữa hoàng thành và sông. Dampier ước chừng 20.000 nóc nhà, phần lớn thấp, vách đất, lợp tranh. Mỗi mặt hàng thường bán ở một phố riêng.', f: 'William Dampier (1688), Samuel Baron (khoảng 1685)' },
  { n: 'Phố cổ', b: 1888, e: 9999, s: [421, 291], y: 20, d: 200, az: .75, p: 1.02, pr: 1, c: 1, t: 'Mạng phố cũ gần như giữ nguyên, nhưng nhà thì thay mấy lượt: nhà tranh, nhà ngói một tầng, nhà hai tầng thời Pháp, rồi nhà ống nhiều tầng từ những năm 1990.', f: 'Các bài về hình thái phố cổ; năm của từng nhà là phỏng đoán' },
  { n: 'Bến sông Nhị', b: 0, e: 1900, s: [466, 300], y: 9, d: 210, az: 1.9, p: 1.2, pr: 2, c: 1, t: 'Sông Hồng hồi đó gọi là sông Nhị, chảy sát đê. Thuyền mành, thuyền mui đậu dọc bến, chở hàng lên phố.', f: 'Dampier; tranh khắc của Baron' },
  { n: 'Cửa Tô Lịch, đền Bạch Mã', b: 0, e: 1889, s: [438, 279], y: 11, d: 130, az: .5, p: 1.08, pr: 3, c: 1, t: 'Sông Tô Lịch đổ ra sông Nhị ở đây. Chợ họp cạnh đền Bạch Mã, thuyền hàng vào bốc dỡ tận nơi.', f: 'Nghiên cứu về mạng lưới chợ Thăng Long' },
  { n: 'Điện Kính Thiên', b: 0, e: 1804, s: [343, 284], y: 26, d: 260, az: .35, p: 1, pr: 1, c: 1, t: 'Nơi vua Lê thiết triều. Vua ở đây nhưng quyền hành nằm bên phủ chúa. Nền điện và thềm rồng đá vẫn còn đến nay.', f: 'Các bản đồ thuộc nhóm bản đồ Hồng Đức' },
  { n: 'Cửa Đại Hưng', b: 0, e: 1804, s: [366, 327], y: 22, d: 150, az: -.25, p: 1.18, pr: 3, c: 1, t: 'Cửa nam của hoàng thành, gần Cửa Nam bây giờ. Người ngoại quốc không được tự do qua lại.', f: 'Dampier (1688)' },
  { n: 'Giảng Võ', b: 0, e: 1789, s: [178, 276], y: 12, d: 330, az: .5, p: .98, pr: 2, c: 1, t: 'Nửa phía tây hoàng thành là khu võ bị, với bãi tập và trại lính. Số trại và chỗ nhốt voi là phỏng đoán.', f: 'Bản đồ kinh thành Thăng Long thời Lê' },
  { n: 'Phủ chúa Trịnh', b: 0, e: 1788, s: [413, 388], y: 24, d: 270, az: .3, p: .98, pr: 1, c: 1, t: 'Trung tâm quyền lực thật sự. Sử sách kể phủ có tới 52 cung điện, phần lớn bằng gỗ. Mô hình chỉ dựng một phần.', f: 'Tài liệu về Thăng Long thời Lê – Trịnh' },
  { n: 'Hồ Gươm', b: 0, e: 9999, s: [434, 335], y: 13, d: 210, az: .7, p: 1, pr: 1, c: 1, t: 'Thời Lê, trên gò có đình Tả Vọng, phía nam còn một hồ nữa là Hữu Vọng. Tháp Rùa xây cuối thế kỷ XIX. Hồ nay hẹp hơn vì đã bị lấp bớt để làm phố.', f: 'Tài liệu giáo dục địa phương Hà Nội' },
  { n: 'Chùa và nền tháp Báo Thiên', b: 0, e: 1883, s: [403, 336], y: 12, d: 130, az: .2, p: 1, pr: 4, c: 0, t: 'Tháp Báo Thiên thời Lý từng rất cao. Các nguồn kể khác nhau về năm tháp đổ, nên mô hình chỉ dựng phần nền. Sau này nơi đây thành Nhà thờ Lớn.', f: 'Các bài khảo cứu về tháp Báo Thiên' },
  { n: 'Thương điếm Anh, Hà Lan', b: 0, e: 1700, s: [411, 205], y: 17, d: 130, az: 1.5, p: 1.1, pr: 2, c: 0, t: 'Vài ngôi nhà gạch hiếm hoi của Kẻ Chợ. Người Hà Lan đến buôn bán từ năm 1637 và rời đi năm 1700.', f: 'Dampier (1688), Baron' },
  { n: 'Kho vũ khí và bãi cát mới', b: 0, e: 1788, s: [470, 347], y: 10, d: 190, az: 1.5, p: 1.08, pr: 4, c: 0, t: 'Baron kể kho vũ khí của triều đình nằm trên bờ sông, gần một bãi cát mới bồi.', f: 'Baron (khoảng 1685)' },
  { n: 'Chùa Trấn Quốc', b: 0, e: 9999, s: [313, 174], y: 12, d: 190, az: .9, p: 1.08, pr: 3, c: 1, t: 'Năm 1615 bờ sông lở, dân dời chùa vào đảo trong Hồ Tây. Ngọn bảo tháp đỏ là công trình mới, cuối thế kỷ XX.', f: 'Sử liệu về chùa Trấn Quốc' },
  { n: 'Văn Miếu', b: 0, e: 9999, s: [318, 352], y: 13, d: 150, az: .4, p: 1, pr: 3, c: 1, t: 'Trường học và nơi thờ Khổng Tử từ thời Lý. Khuê Văn Các dựng thêm đầu thế kỷ XIX.', f: 'Lịch sử Văn Miếu – Quốc Tử Giám' },
  { n: 'Thành Hà Nội kiểu Vauban', b: 1806, e: 1894, s: [350, 290], y: 16, d: 420, az: .3, p: .85, pr: 1, c: 1, t: 'Thành vuông có hào nước và các góc nhô ra, nhỏ hơn hoàng thành thời Lê nhiều. Năm 1835 vua Minh Mạng còn cho hạ bớt chiều cao tường.', f: 'Wikipedia: Thăng Long; VUSTA' },
  { n: 'Cột Cờ', b: 1812, e: 9999, s: [343, 322.6], y: 38, d: 170, az: .4, p: 1.12, pr: 2, c: 1, t: 'Dựng năm 1812 ở phía nam thành. Khi thành bị phá, Cột Cờ được giữ lại và còn đến nay.', f: 'VUSTA; TTXVN' },
  { n: 'Cửa Bắc', b: 1895, e: 9999, s: [350, 248], y: 16, d: 130, az: .2, p: 1.1, pr: 4, c: 1, t: 'Cổng duy nhất của thành Vauban còn lại. Trước mặt nó từng là sông Tô Lịch, nay là phố Phan Đình Phùng.', f: 'VnExpress' },
  { n: 'Chùa Báo Ân', b: 1842, e: 1888, s: [456, 338], y: 17, d: 140, az: .9, p: 1.05, pr: 2, c: 1, t: 'Ngôi chùa lớn bên bờ đông Hồ Gươm, dựng khoảng năm 1842. Người Pháp phá khoảng năm 1888 để xây bưu điện, chỉ còn tháp Hòa Phong.', f: 'VnExpress, baoquocte.vn' },
  { n: 'Khu nhượng địa Đồn Thủy', b: 1876, e: 1945, s: [483, 396], y: 15, d: 190, az: 1.4, p: 1.05, pr: 3, c: 1, t: 'Khu đất triều Nguyễn cắt cho Pháp theo hiệp ước năm 1874. Khu phố Pháp bắt đầu từ đây.', f: 'Ashui; Wikipedia' },
  { n: 'Nhà thờ Lớn', b: 1886, e: 9999, s: [400, 340], y: 32, d: 150, az: 1.3, p: 1.1, pr: 3, c: 1, t: 'Xây xong khoảng 1886–1887 trên đất chùa Báo Thiên cũ.', f: 'Ashui; Biên niên sử Hà Nội' },
  { n: 'Chợ Đồng Xuân', b: 1890, e: 9999, s: [405, 262], y: 16, d: 150, az: .2, p: 1.05, pr: 4, c: 1, t: 'Xây trên đoạn sông Tô Lịch vừa bị lấp năm 1889. Năm vòm mái là nét quen của chợ thời Pháp.', f: 'Báo Pháp luật Việt Nam' },
  { n: 'Cầu Long Biên', b: 1902, e: 9999, s: [480, 213], y: 24, d: 330, az: .9, p: 1.15, pr: 1, c: 1, t: 'Khởi công năm 1898, xong năm 1902. Lúc mới xây tên là cầu Doumer. Khi đó dưới cầu phía Hà Nội vẫn còn nhiều nước, nay phần lớn là bãi.', f: 'Hà Nội Mới, VnExpress' },
  { n: 'Ga Hà Nội', b: 1903, e: 9999, s: [357, 368], y: 17, d: 170, az: 1.2, p: 1.05, pr: 4, c: 1, t: 'Ga bắt đầu hoạt động khoảng năm 1902–1903, gọi là ga Hàng Cỏ.', f: 'Biên niên sử Hà Nội' },
  { n: 'Phủ Toàn quyền, nay là Phủ Chủ tịch', b: 1906, e: 9999, s: [306, 262], y: 22, d: 180, az: 1.2, p: 1.05, pr: 4, c: 1, t: 'Xây từ khoảng 1901 đến 1906, trong khu đất phía tây thành cũ.', f: '36pho.com; Nhân Dân' },
  { n: 'Nhà hát Lớn', b: 1911, e: 9999, s: [469, 366], y: 28, d: 170, az: -1.3, p: 1.08, pr: 2, c: 1, t: 'Xây từ 1901 đến 1911 ở đầu phố Tràng Tiền, theo mẫu nhà hát Opéra Paris.', f: 'Wikipedia; 36pho.com' },
  { n: 'Bãi giữa sông Hồng', b: 1905, e: 9999, s: [512, 262], y: 8, d: 420, az: 1.2, p: .9, pr: 2, c: 1, t: 'Bãi nổi giữa dòng, trước thuộc đất làng Cơ Xá. Đầu thế kỷ XX bắt đầu có người ra ở, rồi thành nơi trồng ngô, khoai, dâu.', f: 'Tạp chí Kiến Trúc; Hà Nội Mới' },
  { n: 'Phúc Tân, Bạch Đằng', b: 1975, e: 9999, s: [484, 318], y: 22, d: 260, az: 1.6, p: 1.02, pr: 1, c: 1, t: 'Nơi này năm 1685 là lòng sông. Cát bồi dần từ cuối thế kỷ XIX, rồi dân ra dựng nhà ngoài đê. Bật "Bờ sông năm 1685" để thấy nước từng vào tới đâu.', f: 'Hà Nội Mới; năm dân ra ở là ước chừng' },
  { n: 'Lăng Bác', b: 1975, e: 9999, s: [302, 286], y: 26, d: 180, az: 1.4, p: 1.05, pr: 2, c: 1, t: 'Khánh thành năm 1975 bên quảng trường Ba Đình.', f: 'Sử liệu phổ thông' },
  { n: 'Khu tập thể Kim Liên', b: 1962, e: 9999, s: [310, 502], y: 24, d: 240, az: .4, p: 1, pr: 3, c: 1, t: 'Khởi công năm 1960 trên cánh đồng làng Kim Liên. Thiết kế đầu gồm 22 nhà bốn tầng.', f: 'Tạp chí Dân tộc học' },
  { n: 'Cầu Chương Dương', b: 1985, e: 9999, s: [508, 277], y: 24, d: 300, az: .9, p: 1.12, pr: 3, c: 1, t: 'Cầu thứ hai nối phố cổ với Gia Lâm, khánh thành năm 1985.', f: 'Báo chí về các cầu sông Hồng' },
  { n: 'Cầu Vĩnh Tuy', b: 2010, e: 9999, s: [655, 530], y: 22, d: 380, az: .5, p: 1.05, pr: 4, c: 1, t: 'Thông xe khoảng 2009–2010, nối Hai Bà Trưng với Long Biên.', f: 'VietNamNet' },
  { n: 'Cầu Nhật Tân', b: 2015, e: 9999, s: [176, -92], y: 58, d: 520, az: .4, p: 1.15, pr: 3, c: 1, t: 'Cầu dây văng năm trụ, khánh thành ngày 4/1/2015.', f: 'VietNamNet' },
  { n: 'Keangnam', b: 2011, e: 9999, s: [-29, 417], y: 214, d: 620, az: .8, p: 1.12, pr: 2, c: 1, t: 'Xong năm 2011, tòa nhà cao nhất Hà Nội. Trong mô hình, cao ốc thấp hơn thật khoảng 40% để không lấn át cả thành phố.', f: 'Báo Đầu tư; Skyscraper Center' },
  { n: 'Lotte', b: 2014, e: 9999, s: [160, 308], y: 170, d: 460, az: .6, p: 1.12, pr: 3, c: 1, t: 'Hoàn thành năm 2014, 65 tầng.', f: 'Báo Đầu tư' },
  { n: 'Tàu Cát Linh – Hà Đông', b: 2021.8, e: 9999, s: [240, 398], y: 22, d: 300, az: .5, p: 1.05, pr: 3, c: 1, t: 'Tuyến metro đầu tiên của Hà Nội, chạy từ ngày 6/11/2021. Tuyến Nhổn – Cầu Giấy chạy từ 8/8/2024.', f: 'SGGP, VietnamPlus' },
  { n: 'Phố Kim Ngưu sau này', b: 0, e: 1961, s: [493, 511], y: 14, d: 230, az: .15, p: 1.02, pr: 1, c: 1, hot: 1, t: 'Vùng ngoại thành, ngoài luỹ đất và sông Kim Ngưu cổ. Quanh đây là các làng như Thanh Nhàn, Lạc Trung với đầm ao, rau muống, tre và cau.', f: 'Báo Người Hà Nội, Hà Nội Mới' },
  { n: 'Phố Kim Ngưu', b: 1961, e: 9999, s: [493, 513], y: 22, d: 240, az: .15, p: 1, pr: 1, c: 1, hot: 1, t: 'Khoảng 1961–1962, con ngòi nhỏ thả rau muống được đào thẳng thành sông. Nhà cửa kín dần hai bờ, đường bờ đông được đặt tên phố Kim Ngưu năm 2002.', f: 'Báo Người Hà Nội; năm của từng nhà là phỏng đoán' }
];
/* ===== Dòng sự kiện ===== */
const EV = [
  { y: 1685, n: 'Kinh thành Kẻ Chợ', t: 'Hà Nội lúc này là Thăng Long, dân gọi là Kẻ Chợ. Sông Nhị chảy sát chân đê, nhà phần lớn vách đất lợp tranh.', c: [425, 302, 820, .95, 1.08] },
  { y: 1787, n: 'Phủ chúa Trịnh bị đốt', t: 'Vua Lê Chiêu Thống sai đốt phủ chúa. Lửa cháy chừng mười ngày, khu cung điện phía nam Hồ Gươm thành bãi đất trống.', c: [418, 380, 430, .5, 1.02] },
  { y: 1805, n: 'Thành mới kiểu Vauban', t: 'Nhà Nguyễn phá hoàng thành cũ, xây một thành vuông nhỏ hơn, có hào nước. Cột Cờ dựng năm 1812 vẫn còn đến nay.', c: [345, 292, 520, .3, .88] },
  { y: 1836, n: 'Cát bồi mạn bắc', t: 'Đầu thế kỷ XIX thuyền đá còn vào sát lò vôi gần đường Thanh Niên. Đến giữa thế kỷ, bãi cát lan ra giữa sông, không ai nhắc tới lò vôi nữa.', c: [425, 165, 620, 1.1, .95] },
  { y: 1842, n: 'Chùa Báo Ân bên Hồ Gươm', t: 'Một ngôi chùa lớn mọc lên ở bờ đông hồ. Gần nửa thế kỷ sau nó bị phá để xây bưu điện.', c: [447, 334, 230, .9, 1.02] },
  { y: 1875, n: 'Nhượng địa Đồn Thủy', t: 'Theo hiệp ước năm 1874, triều đình cắt khu Đồn Thủy bên sông cho Pháp. Khu phố Pháp bắt đầu từ đây.', c: [476, 388, 330, 1.4, 1.02] },
  { y: 1886, n: 'Nhà thờ Lớn, Tháp Rùa, phố Tràng Tiền', t: 'Nhà thờ Lớn xây trên đất chùa Báo Thiên vừa bị phá. Phố kiểu Pháp đầu tiên mở ở phía nam hồ.', c: [425, 342, 330, .5, 1] },
  { y: 1890, n: 'Lấp sông Tô Lịch', t: 'Từ năm 1889, đoạn sông từ cửa Chợ Gạo qua Hàng Lược tới Thụy Khuê bị lấp để mở phố và xây chợ Đồng Xuân.', c: [405, 255, 380, .5, .9] },
  { y: 1895, n: 'Phá thành Hà Nội', t: 'Từ 1894 đến 1897 tường thành bị san phẳng, hào bị lấp, lấy đất làm trại lính, công sở, đường phố.', c: [348, 292, 520, .2, .88] },
  { y: 1902, n: 'Cầu Long Biên và đường tàu', t: 'Cầu xong năm 1902, tàu hỏa chạy vào giữa phố. Tàu điện đã chạy từ năm 1901. Bãi giữa sông lớn dần.', c: [470, 225, 480, .95, 1.1] },
  { y: 1911, n: 'Thành phố kiểu Pháp', t: 'Nhà hát Lớn khánh thành. Phía nam Hồ Gươm giờ là phố ô bàn cờ với biệt thự tường vàng.', c: [440, 380, 480, .4, 1] },
  { y: 1927, n: 'Sông bỏ bờ Hà Nội', t: 'Nhánh sông sát phố bị cát lấp, dòng chính dạt sang Gia Lâm, bến tàu phải dời xuống Bình Lao. Kè đá đắp sau lũ 1913 và 1915 góp phần làm phía Hà Nội bồi thêm.', c: [482, 290, 640, 1.15, .9] },
  { y: 1954, n: 'Hà Nội sau ngày 10/10/1954', t: 'Thành phố vẫn gọn trong vòng La Thành. Bên ngoài còn là làng và ruộng.', c: [400, 360, 1250, .3, .88] },
  { y: 1962, n: 'Khu tập thể và sông Kim Ngưu mới', t: 'Kim Liên khởi công năm 1960. Khoảng 1961–1962, đoạn sông thẳng giữa phố Kim Ngưu được đào từ một con ngòi nhỏ.', c: [478, 510, 400, .2, .95] },
  { y: 1975, n: 'Lăng Bác, nhà lắp ghép', t: 'Lăng khánh thành năm 1975. Các khu Trung Tự, Thành Công, Giảng Võ mọc lên trên ruộng cũ.', c: [290, 320, 720, .7, .95] },
  { y: 1985, n: 'Cầu Chương Dương', t: 'Cầu thứ hai sang Gia Lâm, sau hơn 80 năm chỉ có cầu Long Biên.', c: [495, 275, 480, 1, 1.08] },
  { y: 1997, n: 'Nhà ống phủ kín', t: 'Sau Đổi mới, dân tự xây nhà ống nhiều tầng khắp nơi. Ngoài đê, chỗ từng là lòng sông, thành khu dân cư Phúc Tân, Chương Dương, Bạch Đằng.', c: [478, 325, 430, 1.35, 1] },
  { y: 2012, n: 'Cao ốc phía tây', t: 'Keangnam xong năm 2011, Lotte năm 2014. Ruộng phía tây thành khu đô thị.', c: [130, 360, 1250, -.9, 1.12] },
  { y: 2016, n: 'Cầu Nhật Tân', t: 'Cầu dây văng năm trụ, thông xe ngày 4/1/2015.', c: [215, -40, 760, .6, 1.1] },
  { y: 2022, n: 'Tàu điện trên cao', t: 'Cát Linh – Hà Đông chạy từ tháng 11/2021, Nhổn – Cầu Giấy từ tháng 8/2024.', c: [225, 400, 480, .5, 1.02] },
  { y: 2026, n: 'Hà Nội hôm nay', t: 'Vạch vàng là bờ sông năm 1685: cả dải nhà ngoài đê từng là nước. Cầu Tứ Liên và cầu Trần Hưng Đạo đang xây.', c: [470, 320, 900, 1.05, .95], bank: 1 }
];
const ANCH = [[1685, 0], [1782, .075], [1792, .125], [1802, .15], [1816, .2], [1832, .235], [1846, .285], [1872, .33], [1884, .385], [1898, .5], [1904, .55], [1914, .595], [1930, .66], [1952, .695], [1966, .755], [1978, .795], [1988, .835], [2000, .885], [2014, .94], [2026.9, 1]];
const p2y = p => { for (let i = 1; i < ANCH.length; i++) if (p <= ANCH[i][1]) return lerp(ANCH[i - 1][0], ANCH[i][0], (p - ANCH[i - 1][1]) / (ANCH[i][1] - ANCH[i - 1][1])); return 2026.9; };
const y2p = y => { for (let i = 1; i < ANCH.length; i++) if (y <= ANCH[i][0]) return lerp(ANCH[i - 1][1], ANCH[i][1], (y - ANCH[i - 1][0]) / (ANCH[i][0] - ANCH[i - 1][0])); return 1; };
const ERA = y => y < 1788 ? 'Kẻ Chợ, thời Lê – Trịnh' : y < 1802 ? 'Thăng Long, thời Tây Sơn' : y < 1831 ? 'Thăng Long, đầu thời Nguyễn' : y < 1888 ? 'Hà Nội, tỉnh thành nhà Nguyễn' : y < 1945 ? 'Hà Nội, thời Pháp' : y < 1954 ? 'Hà Nội, 1945–1954' : y < 1986 ? 'Hà Nội, sau 1954' : y < 2010 ? 'Hà Nội, thời Đổi mới' : 'Hà Nội ngày nay';

const layer = $('#labels'), mkTag = (p, now) => { const e = document.createElement(now ? 'span' : 'button'); e.className = 'tag' + (now ? ' now' : '') + (p.hot ? ' hot' : ''); e.textContent = p.n; if (!now) { e.type = 'button'; e.tabIndex = -1; e.onclick = () => openPlace(p); } layer.append(e); p.el = e; p.v = new THREE.Vector3(wx(p.s[0]), .5 + p.y, wz(p.s[1])); p.w = e.offsetWidth; };
const BANKT = { n: 'Bờ sông năm 1685', s: ROFF(330, 42), y: 12 }; PL.forEach(p => mkTag(p)); mkTag(BANKT, 1); document.fonts && document.fonts.ready.then(() => [...PL, BANKT].forEach(p => p.w = p.el.offsetWidth));
const list = $('#placeList'); PL.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.n; if (p.hot) b.className = 'hot'; b.onclick = () => { openPlace(p); togglePlaces(false); }; list.append(b); p.btn = b; });
const isOn = p => YEAR >= p.b && YEAR < p.e; let cur = null, bankOn = false; const card = $('#card'), evBox = $('#event');
function togglePlaces(v) { const o = v ?? list.hidden; list.hidden = !o; $('#places').setAttribute('aria-expanded', o); if (o) PL.forEach(p => p.btn.hidden = !isOn(p)); }
$('#places').onclick = () => togglePlaces();
function openPlace(p) { if (playing) setPlay(false); if (walk) exitWalk(true); cur = p; card.hidden = false; $('#cTitle').textContent = p.n; $('#cText').textContent = p.t; $('#cSrc').textContent = p.f; $('#cSure').textContent = p.c ? 'Vị trí dựa theo tư liệu' : 'Vị trí ước đoán'; $('#cSure').className = p.c ? '' : 'guess'; document.body.classList.add('carded'); fly(wx(p.s[0]), wz(p.s[1]), p.d, p.az, p.p); }
function closeCard() { card.hidden = true; cur = null; document.body.classList.remove('carded'); }
$('#cClose').onclick = closeCard; $('#cWalk').onclick = () => enterWalk(cur ? cur.s : null);

const V = new THREE.Vector3();
function labels() {
  const W = innerWidth, Hh = innerHeight - dockH, used = [], rs = [card, evBox, list, $('#zoom')].filter(e => !e.hidden && e.offsetWidth).map(e => e.getBoundingClientRect()), all = [...(bankOn ? [BANKT] : []), ...PL.filter(isOn).sort((a, b) => (b === cur) - (a === cur) || (b.hot || 0) - (a.hot || 0) || a.pr - b.pr)]; const shown = new Set();
  for (const p of all) { V.copy(p.v).project(cam); const x = (V.x + 1) / 2 * W, y = (1 - V.y) / 2 * Hh, dist = p.v.distanceTo(cam.position), w = p.w / 2 + 5; let on = V.z < 1 && x > w && x < W - w && y > 38 && y < Hh - 20 && (walk ? dist > 25 && dist < 420 : dist < (p.pr > 2 ? 1000 : p.pr > 1 ? 1900 : 4200)); const r = [x - w, y - 34, x + w, y]; if (on) for (const c of rs) if (r[2] > c.left - 4 && r[0] < c.right + 4 && r[3] > c.top - 4 && r[1] < c.bottom + 4) { on = false; break; } if (on) for (const u of used) if (r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1]) { on = false; break; } if (on) { used.push(r); shown.add(p); p.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } }
  for (const p of [...PL, BANKT]) { const on = shown.has(p); if (p.on !== on) { p.on = on; p.el.style.visibility = on ? 'visible' : 'hidden'; } }
}

/* ===== Thời gian ===== */
const tl = $('#time'), ticks = $('#ticks'); let pos = 0, playing = false, follow = true, speed = 1, evCur = null, lastRef = -99, yearV = 1685;
EV.forEach(e => { const i = document.createElement('button'); i.type = 'button'; i.style.left = y2p(e.y) * 100 + '%'; i.title = `${e.y}: ${e.n}`; i.setAttribute('aria-label', `Tới năm ${e.y}: ${e.n}`); i.onclick = () => { setPlay(false); goYear(Math.min(2026.9, e.y + (e.y === 1685 ? 0 : e.y === 1787 ? .2 : 2)), true); showEvent(e, true); }; ticks.append(i); e.el = i; });
[1685, 1805, 1889, 1902, 1954, 2000, 2026].forEach(y => { const s = document.createElement('span'); s.textContent = y; s.style.left = y2p(y) * 100 + '%'; $('#marks').append(s); });
function setYear(y, force) { yearV = y; applyYear(y); if (force || Math.abs(y - lastRef) > .55) { refreshAll(); lastRef = y; shadowDirty = true; if (!list.hidden) PL.forEach(p => p.btn.hidden = !isOn(p)); } else if (playing) shadowDirty = true; const Y = Math.min(2026, Math.floor(y)); $('#year').textContent = Y; $('#era').textContent = ERA(Y); tl.value = pos; $('#rail').style.setProperty('--p', pos * 100 + '%'); tl.setAttribute('aria-valuetext', `năm ${Y}, ${ERA(Y)}`); robes(y); setMarket(market); $('#market').hidden = y > 1949; const fa = sstep(1786.3, 1787, y) * (1 - sstep(1788.3, 1789.5, y)); fire.p.visible = fa > 0; fire.m.uniforms.a.value = fa; if (cur && !isOn(cur)) closeCard(); if (walk && Math.abs(y - colY) > .7) rebuildCol(); }
function goYear(y) { pos = y2p(y); setYear(y, true); }
function showEvent(e, cam_) { evCur = e; evBox.hidden = false; $('#eYear').textContent = e.y; $('#eTitle').textContent = e.n; $('#eText').textContent = e.t; EV.forEach(q => q.el.classList.toggle('on', q === e)); if (cam_ && !walk) { closeCard(); fly(wx(e.c[0]), wz(e.c[1]), e.c[2], e.c[3], e.c[4], playing ? .75 : 1.3); } if (e.bank && !bankOn) setBank(true); }
function setPlay(v) { playing = v; $('#play').setAttribute('aria-pressed', v); $('#play').setAttribute('aria-label', v ? 'Dừng lại' : 'Cho lịch sử trôi'); document.body.classList.toggle('playing', v); if (v) { closeCard(); togglePlaces(false); if (pos > .995) { setBank(false); goYear(1685); } evCur = null; } }
$('#play').onclick = () => setPlay(!playing);
tl.oninput = () => { setPlay(false); pos = +tl.value; const y = p2y(pos); setYear(y); const e = EV.filter(q => q.y <= y + .5).pop(); if (e && e !== evCur) showEvent(e, false); }; tl.onchange = () => setYear(p2y(pos), true);
function tickTime(dt) { const y0 = p2y(pos); let f = 1; for (const e of EV) { const d = y0 - e.y; if (e.y > 1685 && d > -.6 && d < 3.2) f = Math.min(f, d > 2.4 ? .6 : .3); } pos = Math.min(1, pos + dt * speed * f / 72); const y = p2y(pos); setYear(y); const e = EV.filter(q => q.y - 1.2 <= y).pop(); if (e && e !== evCur) showEvent(e, follow); else if (follow && !walk && !REDUCED) goal.az += dt * .022; if (pos >= 1) { setPlay(false); setYear(2026.9, true); } }
$('#follow').onclick = () => { follow = !follow; $('#follow').setAttribute('aria-pressed', follow); if (follow && evCur) showEvent(evCur, true); };
$('#speed').onclick = () => { speed = speed === 1 ? 2 : speed === 2 ? .5 : 1; $('#speed').textContent = speed === .5 ? 'Tốc độ: chậm' : speed === 2 ? 'Tốc độ: nhanh' : 'Tốc độ: vừa'; };
function setBank(v) { bankOn = v; nowG.visible = v; $('#bank').setAttribute('aria-pressed', v); } $('#bank').onclick = () => setBank(!bankOn);
const unfollow = () => { if (playing && follow) { follow = false; $('#follow').setAttribute('aria-pressed', false); } };

/* ===== Điều khiển khác ===== */
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'], slider = $('#hour'); function showHour(h) { const hh = Math.floor(h) % 24, s = `${hh}:${String(Math.floor((h % 1) * 6) * 10).padStart(2, '0')}`; $('#hourText').textContent = s; slider.setAttribute('aria-valuetext', s + ', giờ ' + CHI[Math.floor(((h + 1) % 24) / 2)]); }
slider.oninput = () => { setHour(+slider.value); showHour(hour); };
$('#market').onclick = () => { setMarket(!market); $('#market').setAttribute('aria-pressed', market); say(market ? 'Ngày phiên: dân các làng đổ về, phố chật người.' : 'Ngày thường: phố thưa người hơn.'); };
$('#walk').onclick = () => { walk ? exitWalk() : enterWalk(cur ? cur.s : null); };
const about = $('#about'); $('#info').onclick = () => about.showModal(); $('#aClose').onclick = () => about.close(); about.onclick = e => { if (e.target === about) about.close(); };
let sayT; function say(m, ms = 3600) { const e = $('#say'); e.textContent = m; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), ms); }
/* va chạm theo năm */
const COL = new Uint8Array(ON * ON); let colY = -1; const DIM = [[5.4, 8], [5.4, 8], [5.2, 10], [10, 9], [5, 10], [5, 10], [5, 10], [5, 10], [36, 26], [36, 26], [36, 26], [36, 26], [36, 26], [52, 10], [1, 1], [1, 1], [1, 1]];
function rebuildCol() { colY = YEAR; COL.fill(0); const put = k => { if (k >= 0) COL[k] = 1; }; BLOCKS.forEach(b => { if (YEAR > b[5] + .5 && YEAR < b[6]) rectCells(b[0], b[1], b[2], b[3], b[4], put); }); DIM.forEach((D, i) => { const L = LIFE[i], e = new THREE.Matrix4(); for (let k = 0; k < L.n; k++) if (YEAR > L.b[k] + .5 && YEAR < L.e[k]) { const o = k * 16, m = L.m, sx = Math.hypot(m[o], m[o + 2]), sz = Math.hypot(m[o + 8], m[o + 10]); if (walk && Math.hypot(m[o + 12] - walk.x, m[o + 14] - walk.z) > 900) continue; rectCells(m[o + 12], m[o + 14], D[0] * sx, D[1] * sz, Math.atan2(-m[o + 2], m[o]), put); } }); }
/* ---------- Đi bộ ---------- */
const stick = { x: 0, y: 0 }, keys = {};
const canGo = (x, z) => { const k = occI(x, z); return k >= 0 && !COL[k] && waterAt(sxOf(x), syOf(z)) < .42; };
function enterWalk(s) {
  walk = null; rebuildCol();
  let best = null, bd = 1e9; const tx = s ? wx(s[0]) : view.x, tz = s ? wz(s[1]) : view.z; [...STREETS, ...ROADS].filter(live).forEach(st => st.W.forEach((p, i) => { const d = Math.hypot(p[0] - tx, p[1] - tz) + (st.w < 1.3 ? 14 : 0); if (d < bd && canGo(p[0], p[1])) { bd = d; best = [st, i]; } })); if (!best) return;
  const [st, i] = best, p = st.W[i], q = along(st, clamp(st.acc[i] + 3, 0, 1e9)); let yaw = Math.atan2(-q.ux, -q.uz); const toT = Math.atan2(-(tx - p[0]), -(tz - p[1])); if (s && bd > 25) yaw = toT; else if (i > st.W.length * .6) yaw += Math.PI;
  walk = { x: p[0], z: p[1], yaw, pitch: .02, y: H(p[0], p[1]) + 1.75, bob: 0 }; closeCard(); document.body.classList.add('walking'); $('#walk').setAttribute('aria-pressed', true); $('#walkText').textContent = 'Bay lên'; cam.near = .15; cam.fov = innerWidth < innerHeight ? 74 : 62; cam.updateProjectionMatrix(); shadowDirty = true; say(MOBILE ? 'Cần gạt để đi, kéo màn hình để nhìn quanh.' : 'Phím mũi tên hoặc W A S D để đi, kéo chuột để nhìn quanh.', 5200);
}
function exitWalk(silent) { if (!walk) return; const w = walk; walk = null; stick.x = stick.y = 0; document.body.classList.remove('walking'); $('#walk').setAttribute('aria-pressed', false); $('#walkText').textContent = 'Đi bộ'; Object.assign(view, { x: w.x, z: w.z, d: 34, az: w.yaw, pol: 1.3 }); if (!silent) fly(w.x, w.z, 190, w.yaw, 1.02); shadowDirty = true; }
function stepWalk(dt) {
  let f = -stick.y, r = stick.x; if (keys.ArrowUp || keys.KeyW) f += 1; if (keys.ArrowDown || keys.KeyS) f -= 1; if (keys.KeyD) r += 1; if (keys.KeyA) r -= 1; if (keys.ArrowLeft) walk.yaw += dt * 1.7; if (keys.ArrowRight) walk.yaw -= dt * 1.7; const l = Math.hypot(f, r), sp = (keys.ShiftLeft || keys.ShiftRight ? 17 : 8.5) * Math.min(1, l);
  if (l > .05) { f /= l; r /= l; const s = Math.sin(walk.yaw), c = Math.cos(walk.yaw), dx = (-s * f + c * r) * sp * dt, dz = (-c * f - s * r) * sp * dt, pad = .5; const stuck = !canGo(walk.x, walk.z); if (stuck || canGo(walk.x + dx + Math.sign(dx) * pad, walk.z)) walk.x += dx; if (stuck || canGo(walk.x, walk.z + dz + Math.sign(dz) * pad)) walk.z += dz; walk.bob += sp * dt; }
  const th = Math.max(H(walk.x, walk.z), WATER_Y + .3) + 1.75; walk.y = lerp(walk.y, th, 1 - Math.exp(-dt * 10)); cam.position.set(walk.x, walk.y + (REDUCED ? 0 : Math.sin(walk.bob * 1.1) * .045), walk.z); cam.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ');
}

/* ---------- Chuột, chạm, phím ---------- */
const cv = $('#gl'), ptr = new Map(); let pinch = null, moved = 0;
const pan = (dx, dy) => { const k = view.d * (cam.fov / 42) * .0017, s = Math.sin(view.az), c = Math.cos(view.az), y = dy / Math.max(.45, Math.cos(view.pol)); goal.x -= (c * dx + s * y) * k; goal.z -= (-s * dx + c * y) * k; flyK = 12; clampGoal(); };
const turn = (dx, dy) => { goal.az -= dx * .005; goal.pol -= dy * .004; flyK = 12; clampGoal(); };
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY, e.button || (e.shiftKey || e.ctrlKey ? 2 : 0)]); moved = 0; unfollow(); togglePlaces(false); pinch = null; if (!walk && ptr.size === 1) Object.assign(goal, view); document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
cv.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (walk) { walk.yaw += dx * .0042; walk.pitch = clamp(walk.pitch + dy * .0036, -1, 1.1); return; } if (ptr.size === 1) p[2] ? turn(dx, dy) : pan(dx, dy); else if (ptr.size === 2) { const [a, b] = [...ptr.values()], n = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]), y: (a[1] + b[1]) / 2 }; if (pinch) { goal.d *= pinch.d / n.d; let da = n.a - pinch.a; if (da > 3.1) da -= 6.2832; if (da < -3.1) da += 6.2832; goal.az += da; goal.pol -= (n.y - pinch.y) * .004; flyK = 12; clampGoal(); } pinch = n; } });
const up = e => { ptr.delete(e.pointerId); pinch = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); unfollow(); if (walk) { if (e.deltaY > 0) exitWalk(); return; } const k = e.deltaMode ? 30 : 1; if (e.ctrlKey || Math.abs(e.deltaX) < Math.abs(e.deltaY)) goal.d *= Math.exp(clamp(e.deltaY * k, -120, 120) * .0016); else goal.az += e.deltaX * .002; flyK = 9; clampGoal(); }, { passive: false });
addEventListener('keydown', e => { if (e.target.matches && e.target.matches('input') || about.open) return; if (e.code === 'Space' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); setPlay(!playing); return; } keys[e.code] = 1; if (e.code.startsWith('Arrow')) e.preventDefault(); if (e.code === 'Escape') { if (walk) exitWalk(); else { setPlay(false); closeCard(); togglePlaces(false); } } }); addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
document.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { unfollow(); const k = b.dataset.z; if (k === '+') goal.d /= 1.45; if (k === '-') goal.d *= 1.45; if (k === 'l') goal.az -= .5; if (k === 'r') goal.az += .5; if (k === 't') goal.pol = goal.pol > .7 ? .2 : 1.1; flyK = 5; clampGoal(); });
const st = $('#stick'), kn = $('#knob'); let sid = null; const sm = e => { const r = st.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width * .36), y = (e.clientY - r.top - r.height / 2) / (r.height * .36); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; kn.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
st.addEventListener('pointerdown', e => { sid = e.pointerId; st.setPointerCapture(sid); sm(e); }); st.addEventListener('pointermove', e => { if (e.pointerId === sid) sm(e); }); const su = () => { sid = null; stick.x = stick.y = 0; kn.style.transform = ''; }; st.addEventListener('pointerup', su); st.addEventListener('pointercancel', su);

/* ---------- Vòng lặp ---------- */
let dockH = 90; function resize() { dockH = $('#dock').offsetHeight; const w = innerWidth, h = Math.max(120, innerHeight - dockH); cv.style.height = h + 'px'; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); document.documentElement.style.setProperty('--dock', dockH + 'px'); } addEventListener('resize', resize); new ResizeObserver(resize).observe($('#dock'));
let needPR = 0, last = 0, T = 0, slow = 0, frames = 0, shT = 0;
function frame(now) {
  requestAnimationFrame(frame); if (needPR) { PR = needPR; needPR = 0; renderer.setPixelRatio(PR); lampMat.uniforms.pr.value = PR; resize(); } const raw = (now - last) / 1000 || .016; last = now; const dt = Math.min(raw, .06); T += dt; U.uT.value = T;
  if (playing) tickTime(dt);
  if (walk) stepWalk(dt); else { if (keys.ArrowLeft || keys.KeyA) pan(700 * dt, 0); if (keys.ArrowRight || keys.KeyD) pan(-700 * dt, 0); if (keys.ArrowUp || keys.KeyW) pan(0, 500 * dt); if (keys.ArrowDown || keys.KeyS) pan(0, -500 * dt); if (keys.KeyQ) turn(-260 * dt, 0); if (keys.KeyE) turn(260 * dt, 0); const k = 1 - Math.exp(-dt * flyK * 1.35); for (const a of ['x', 'z', 'az', 'pol']) view[a] += (goal[a] - view[a]) * k; view.d = Math.exp(lerp(Math.log(view.d), Math.log(goal.d), k)); applyOrbit(); }
  const near = walk || view.d < 850; if (near) movePeople(dt, T); else robeM.visible = headM.visible = bareM.visible = poleM.visible = false; if (walk || view.d < 1150) fleets.forEach(f => f.move(dt)); else fleets.forEach(f => f.m.visible = false); moveTrains(dt); moveEles(dt, T); moveBoats(dt, T);
  sky.position.copy(cam.position); shT += dt; const mv = Math.hypot(view.x - lastSh[0], view.z - lastSh[1]) > view.d * .05 || Math.abs(view.d - lastSh[2]) > view.d * .05, wm = walk && Math.hypot(cam.position.x - lastSh[3], cam.position.z - lastSh[4]) > 14; if ((shadowDirty || mv || wm) && shT > (playing ? .3 : .09)) { updShadow(); shT = 0; }
  cullView(now); renderer.render(scene, cam); labels();
  if (raw < .25) frames++; if (raw < .25 && frames > 40) { slow = slow * .95 + raw * .05; if (frames % 60 === 0 && slow > .034 && (PR > .8 || QL > .4)) { if (PR > .8) needPR = Math.max(.8, PR * .82); else QL = Math.max(.4, QL * .7); slow = .02; } }
}
function start() {
  const h0 = 8.4; setHour(h0); slider.value = h0; showHour(h0); goYear(1685); resize(); applyOrbit(); movePeople(0, 0); updShadow(); showEvent(EV[0], false); Object.assign(view, { d: REDUCED ? 820 : 1900, az: REDUCED ? .95 : 1.5, pol: REDUCED ? 1.06 : .85 }); fly(wx(425), wz(302), 800, .95, 1.1, .7);
  requestAnimationFrame(t => { last = t; frame(t); document.body.classList.add('ready'); setTimeout(() => $('#load').remove(), 900); }); window.__kc = { scene, view, goal, setHour, enterWalk, exitWalk, PL, EV, renderer, SRV, LIFE, goYear, showEvent, setPlay, setBank, get walk() { return walk; }, get year() { return YEAR; }, openPlace };
}
start();

}catch(e){console.error(e);var l=document.querySelector('#load p');if(l)l.textContent='Trình duyệt này không mở được đồ hoạ 3D. Hãy thử Chrome, Edge hoặc Safari bản mới, trên máy khác nếu cần.';}},30));
