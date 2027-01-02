/* Giải nén và dựng lưới trong luồng phụ để trang không bị khựng */
const load = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); };
class Rd { constructor(b) { this.b = b; this.i = 0; } u() { let v = 0, s = 1, c; do { c = this.b[this.i++]; v += (c & 127) * s; s *= 128; } while (c > 127); return v; } z() { const v = this.u(); return v & 1 ? -(v + 1) / 2 : v / 2; } }
const hash = (a, b) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; };

/* năm xuất hiện của từng nhà theo ảnh vệ tinh; nhà cũ ở khu đã có từ trước thì mới cao lên sau này (ước đoán) */
let VT = null, VTP = null; const TOA = [[-5800, -1350, 260, 111], [-2855, 251, 130, 114], [1008, -2068, 110, 104], [675, -520, 90, 98]];
function born(vt, x, y, H, k, s) { const i = Math.min(vt.w - 1, Math.max(0, Math.floor((x - vt.bb[0]) / 30))), j = Math.min(vt.h - 1, Math.max(0, vt.h - 1 - Math.floor((y - vt.bb[1]) / 30))), q = VT[j * vt.w + i], f = (s * 7919 & 65535) / 65536, g = (s * 104729 & 65535) / 65536; let b = q & 127, r = 0, lo = 255; if (b <= 87) b = 0; else { b -= f * 3; if (q & 128) b = 70 + f * (b - 70); }
  for (const t of TOA) if (H > 40 && Math.hypot(x - t[0], y - t[1]) < t[2]) return [0, t[3], Math.round(255 * 4 / H), 0];
  if (H > 24) { const t = H > 80 ? 105 + g * 18 : H > 45 ? 101 + g * 21 : 96 + g * 24; if (b < t) { r = t; lo = Math.round(255 * 4.5 / H); } } else if (H > 7.4 && b < 92 && k !== 1 && k !== 6 && k !== 3) { r = 89 + Math.pow(g, .8) * 23; lo = Math.round(255 * Math.min(1, (3.5 + f * 3.6) / H)); }
  return [b, r, lo, 0]; }
function houses(b, ix, iy, bb, era, vt) {
  let WB = vt ? new Uint8Array(4 * 4000) : null, CB = vt ? new Uint8Array(4 * 8000) : null, bo = null;
  const r = new Rd(b), N = r.u(), ox = (bb[0] + ix * 1000) * 4, oy = (bb[1] + iy * 1000) * 4;
  let W = new Int16Array(4 * 4000), WH = new Uint16Array(4 * 4000), nw = 0, V = new Int16Array(4 * 8000), C = new Uint8Array(4 * 8000), nv = 0, I = new Uint32Array(3 * 8000), ni = 0, top = 0;
  const grow = (a, n) => { if (n <= a.length) return a; const o = new a.constructor(Math.max(n, a.length * 2)); o.set(a); return o; };
  const wall = (ax, az, bx, bz, lo, hi, s, k) => { W = grow(W, nw * 4 + 4); WH = grow(WH, nw * 4 + 4); W.set([ax, az, bx, bz], nw * 4); WH.set([lo, hi, s, k], nw * 4); if (vt) { WB = grow(WB, nw * 4 + 4); WB.set(bo, nw * 4); } nw++; };
  const vert = (x, h, z, s, k, a) => { V = grow(V, nv * 4 + 4); C = grow(C, nv * 4 + 4); V.set([x, h, z, 0], nv * 4); C.set([s & 255, s >> 8 & 255, k, a], nv * 4); if (vt) { CB = grow(CB, nv * 4 + 4); CB.set(bo, nv * 4); } return nv++; };
  const face = (a, b, c) => { I = grow(I, ni + 3); const q = (V[b * 4] - V[a * 4]) * (V[c * 4 + 2] - V[a * 4 + 2]) - (V[c * 4] - V[a * 4]) * (V[b * 4 + 2] - V[a * 4 + 2]); I[ni++] = a; if (q > 0) { I[ni++] = c; I[ni++] = b; } else { I[ni++] = b; I[ni++] = c; } };
  const marks = [], step = Math.max(1, N / 20);
  for (let q = 0, next = step; q < N; q++) {
    const f = r.u(), k = f & 7, holes = f >> 4, h = r.u(), lo = f & 8 ? r.u() : 0; top = Math.max(top, h / 5);
    let x = ox, y = oy, R = [], n0 = 0, cx = 0, cz = 0, A = 0;
    for (let g = 0; g <= holes; g++) { const n = r.u(), P = []; for (let i = 0; i < n; i++) { x += r.z(); y += r.z(); P.push([x - ox, oy - y]); } R.push(P); n0 += n; }
    const O = R[0], n = O.length; for (let i = 0; i < n; i++) { const a = O[i], c = O[(i + 1) % n]; A += a[0] * c[1] - c[0] * a[1]; cx += a[0]; cz += a[1]; } A = Math.abs(A) / 32; cx /= n; cz /= n;
    const s = hash(Math.round(cx) + ox, Math.round(cz) - oy) & 65535, size = Math.min(255, Math.sqrt(A) * 4 | 0), wx = (cx + ox) / 4, wy = (oy - cz) / 4, old = wx > 850 && wx < 1650 && wy > 150 && wy < 1000, H = h / 5;
    if (vt) bo = born(vt, wx, wy, H, k, s);
    const kind = k | (size << 3) * 0; for (const P of R) for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length]; wall(a[0], a[1], c[0], c[1], lo, h, s, k | Math.min(63, H / 3 | 0) << 3 | (A > 350 ? 512 : 0) | (old ? 1024 : 0)); }
    const m = r.u(), T = []; for (let i = 0; i < m * 3; i++) { let v = r.b[r.i++]; if (v === 255) v = r.u(); T.push(v); }
    const pitched = n === 4 && !holes && H < 17 && A > 24 && (k === 6 || (A < (era ? 700 : 420) && (s % 100) < (era ? 97 : old ? 46 : 13)));
    if (pitched) {
      const L = i => Math.hypot(O[i][0] - O[(i + 1) % 4][0], O[i][1] - O[(i + 1) % 4][1]), e = L(0) + L(2) > L(1) + L(3) ? 1 : 0, w = (L(e) + L((e + 2) % 4)) / 2, l = (L((e + 1) % 4) + L((e + 3) % 4)) / 2, ins = Math.min(.45, w * (k === 6 ? .32 : .12) / l), up = Math.min(k === 6 ? 24 : era ? 19 : 15, w / 4 * (k === 6 ? .34 : .28) * 5);
      const mid = i => [(O[i][0] + O[(i + 1) % 4][0]) / 2, (O[i][1] + O[(i + 1) % 4][1]) / 2], a = mid(e), c = mid((e + 2) % 4), p = [a[0] + (c[0] - a[0]) * ins, a[1] + (c[1] - a[1]) * ins], g = [c[0] + (a[0] - c[0]) * ins, c[1] + (a[1] - c[1]) * ins], ov = 1 + (k === 6 ? 5 : 2.4) / Math.max(12, w);
      const v = O.map(t => vert(Math.round(cx + (t[0] - cx) * ov), h - 1, Math.round(cz + (t[1] - cz) * ov), s, 7, size)), t0 = vert(Math.round(p[0]), h + up, Math.round(p[1]), s, 7, size), t1 = vert(Math.round(g[0]), h + up, Math.round(g[1]), s, 7, size), q = i => v[(e + i) % 4];
      face(q(0), q(1), t0); face(q(1), q(2), t1); face(q(1), t1, t0); face(q(2), q(3), t1); face(q(3), q(0), t0); face(q(3), t0, t1);
    } else {
      const b0 = nv; for (const P of R) for (const t of P) vert(t[0], h, t[1], s, k, size); for (let i = 0; i < m; i++) face(b0 + T[i * 3], b0 + T[i * 3 + 1], b0 + T[i * 3 + 2]);
      /* tum cầu thang trên mái */
      if (!era && !holes && n <= 6 && A > 30 && A < 900 && H > 9.5 && (s >> 3) % 100 < (H > 30 ? 90 : 42)) {
        const z = H > 30 ? .5 : .42, d = H > 30 ? 0 : .5, a = O[s % n], P = O.map(t => [Math.round(cx + (a[0] - cx) * d + (t[0] - cx) * z), Math.round(cz + (a[1] - cz) * d + (t[1] - cz) * z)]), g = h + (H > 30 ? 20 : 13);
        for (let i = 0; i < n; i++) { const c = P[i], e = P[(i + 1) % n]; wall(c[0], c[1], e[0], e[1], h, g, s, 5 | 1 << 3); } const b1 = nv; for (const t of P) vert(t[0], g, t[1], s ^ 777, k, size); for (let i = 0; i < m; i++) face(b1 + T[i * 3], b1 + T[i * 3 + 1], b1 + T[i * 3 + 2]);
      }
    }
    if (q + 1 >= next || q === N - 1) { marks.push([nw, ni]); next += step; }
  }
  return { WB: vt ? WB.slice(0, nw * 4) : null, CB: vt ? CB.slice(0, nv * 4) : null, W: W.slice(0, nw * 4), WH: WH.slice(0, nw * 4), V: V.slice(0, nv * 4), C: C.slice(0, nv * 4), I: I.slice(0, ni), marks, top, n: N };
}
function mesh(r) { const n = r.u(), P = new Float32Array(n * 3); let x = 0, y = 0; for (let i = 0; i < n; i++) { x += r.z(); y += r.z(); P[i * 3] = x / 4; P[i * 3 + 2] = -y / 4; } const m = r.u(), I = new Uint32Array(m); let q = 0; for (let i = 0; i < m; i++) { q += r.z(); I[i] = q; } return { P, I }; }
function land(b) {
  const r = new Rd(b), L = mesh(r), nr = r.u(), bank = [], kerb = [];
  for (let g = 0; g < nr; g++) { const k = r.u(), n = r.u(), P = []; let x = 0, y = 0; for (let i = 0; i < n; i++) { x += r.z(); y += r.z(); P.push([x / 4, -y / 4]); } for (let i = 0; i < n - 1; i++) { const a = P[i], c = P[i + 1]; bank.push(a[0], a[1], c[0], c[1]); } if (k) kerb.push(P); }
  const G = []; for (let t = 0; t < 10; t++) G.push(mesh(r)); return { L, bank: new Float32Array(bank), G, kerb: ribbon(kerb.map(P => ({ c: 0, w: 2.4, P }))) };
}
/* dải đường: mỗi điểm hai đỉnh, đẩy ra hai bên trong shader */
function ribbon(items) {
  let n = 0; for (const t of items) n += t.P.length; const P = new Float32Array(n * 2 * 3), D = new Float32Array(n * 2 * 4), I = new Uint32Array((n - items.length) * 6); let v = 0, q = 0;
  for (const t of items) { const p = t.P, m = p.length; if (m < 2) continue; const e = t.w * .28; let L = 0;
    for (let i = 0; i < m; i++) { let [x, z] = p[i]; const a = p[Math.max(0, i - 1)], c = p[Math.min(m - 1, i + 1)]; let d1x = x - a[0], d1z = z - a[1], d2x = c[0] - x, d2z = c[1] - z, l1 = Math.hypot(d1x, d1z), l2 = Math.hypot(d2x, d2z); if (i) L += l1; if (!l1) { d1x = d2x; d1z = d2z; l1 = l2; } if (!l2) { d2x = d1x; d2z = d1z; l2 = l1; } l1 = l1 || 1; l2 = l2 || 1; const ux = d1x / l1 + d2x / l2, uz = d1z / l1 + d2z / l2, ul = Math.hypot(ux, uz) || 1, tx = ux / ul, tz = uz / ul, k = Math.min(1.8, 1 / Math.max(.3, tx * d1x / l1 + tz * d1z / l1)); if (e && t.c !== undefined && !t.h) { if (i === 0) { x -= tx * e; z -= tz * e; } if (i === m - 1) { x += tx * e; z += tz * e; } }
      for (const s of [-1, 1]) { const j = v + (s > 0 ? 1 : 0); P[j * 3] = x; P[j * 3 + 1] = t.h ? t.h[i] : 0; P[j * 3 + 2] = z; D[j * 4] = -tz * k * s; D[j * 4 + 1] = tx * k * s; D[j * 4 + 2] = s * t.w / 2; D[j * 4 + 3] = L; }
      if (i < m - 1) { I[q++] = v; I[q++] = v + 1; I[q++] = v + 2; I[q++] = v + 2; I[q++] = v + 1; I[q++] = v + 3; } v += 2; } }
  return { P: P.subarray(0, v * 3).slice(), D: D.subarray(0, v * 4).slice(), I: I.slice(0, q) };
}
function roads(b) {
  const r = new Rd(b), rd = h => { const c = r.u(), w = r.u() / 10, n = r.u(), P = [], H = []; let x = 0, y = 0; for (let i = 0; i < n; i++) { x += r.z(); y += r.z(); P.push([x / 4, -y / 4]); if (h) H.push(r.u() / 10); } return { c, w, P, h: h ? H : null }; };
  const n = r.u(), by = Array.from({ length: 10 }, () => []); for (let i = 0; i < n; i++) { const t = rd(0); by[t.c].push(t); } const m = r.u(), br = []; for (let i = 0; i < m; i++) br.push(rd(1));
  /* mạng đường gọn cho người, xe đi: toạ độ, chỗ bắt đầu, loại, bề rộng */
  const nl = by.flatMap((l, c) => c < 7 ? l.map(t => [c, t]) : []), XY = new Float32Array(nl.reduce((s, [, t]) => s + t.P.length * 2, 0)), AT = new Uint32Array(nl.length + 1), CW = new Float32Array(nl.length * 2); let q = 0; nl.forEach(([c, t], i) => { AT[i] = q; CW[i * 2] = c; CW[i * 2 + 1] = t.w; for (const p of t.P) { XY[q * 2] = p[0]; XY[q * 2 + 1] = p[1]; q++; } }); AT[nl.length] = q;
  return { R: by.map(l => l.length ? ribbon(l) : null), net: { XY, AT, CW }, br };
}
function trees(b) { const r = new Rd(b), n = r.u(), o = []; for (let i = 0; i < n; i++) { const ix = r.u(), iy = r.u(), m = r.u(), T = new Int16Array(m * 4); let x = 0, y = 0; for (let j = 0; j < m; j++) { x += r.z(); y += r.z(); T[j * 4] = x; T[j * 4 + 1] = -y; T[j * 4 + 2] = hash(x + ix * 2000, y + iy * 2000) & 32767; } for (let j = m - 1; j > 0; j--) { const k = hash(j, ix * 31 + iy) % (j + 1); for (let c = 0; c < 3; c++) { const t = T[j * 4 + c]; T[j * 4 + c] = T[k * 4 + c]; T[k * 4 + c] = t; } } o.push({ ix, iy, T }); } return o; }
const bufs = (o, s = new Set()) => { if (ArrayBuffer.isView(o)) s.add(o.buffer); else if (o && typeof o === 'object') Object.values(o).forEach(v => bufs(v, s)); return s; };
onmessage = async e => { const m = e.data; try { if (m.vt) VT = await (VTP = VTP || load(m.vt.u)); const b = await load(m.url), r = m.t === 'n' ? houses(b, m.ix, m.iy, m.bb, m.era, m.vt) : m.t === 'dat' ? land(b) : m.t === 'duong' ? roads(b) : m.t === 'cay' ? trees(b) : b; postMessage({ id: m.id, r }, [...bufs(r)]); } catch (x) { postMessage({ id: m.id, err: String(x) }); } };
