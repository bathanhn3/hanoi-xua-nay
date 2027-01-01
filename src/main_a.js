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

