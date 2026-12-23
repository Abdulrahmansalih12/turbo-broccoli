// The 3D bar: room, table, four seated characters, camera, thrown objects.
// game.js drives it through window.Stage. Without WebGL, Stage.ok is false and the game still runs.
window.Stage = (() => {
const cv = document.getElementById('cv'), T3 = window.THREE;
const stub = { ok:false, face(){}, hand(){}, idle(){}, set(){}, throwAt(){}, emote(){}, reach(){}, tag(){return null}, portrait(){return ''}, size(){}, look:{y:0,p:0}, heads:{} };
if (!T3) return stub;
let ren;
try { ren = new T3.WebGLRenderer({ canvas:cv, antialias:true, powerPreference:'high-performance' }); } catch { return stub; }
const { Mesh, Group, Vector3:V3, BoxGeometry:Box, SphereGeometry:Sph, CylinderGeometry:Cyl, TorusGeometry:Tor, LatheGeometry:Lat, Vector2:V2 } = T3;
const SD = .62, PI = Math.PI, R = Math.random, clamp = (x,a,b) => Math.min(b, Math.max(a, x));
ren.outputEncoding = T3.sRGBEncoding; ren.toneMapping = T3.ACESFilmicToneMapping; ren.toneMappingExposure = 1.25;
const touch = matchMedia('(pointer:coarse)').matches; ren.shadowMap.enabled = true; ren.shadowMap.type = T3.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
const L = c => new T3.Color(c).convertSRGBToLinear();
const sc = new T3.Scene(); sc.background = L('#1a060c'); sc.fog = new T3.Fog(L('#1a060c'), 7, 17);
const cam = new T3.PerspectiveCamera(60, 1, .05, 130); sc.add(cam);

/* ---- helpers ---- */
const mats = {};
const M = (c, o={}) => { const k = c + JSON.stringify(o); return mats[k] ??= new T3.MeshStandardMaterial({ roughness:.78, metalness:0, ...o, color:L(c), ...(o.emissive ? { emissive:L(o.emissive) } : {}) }); };
const tex = (w, h, f, rx=1, ry=1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const put = (p, geo, mat, x=0, y=0, z=0, s) => { const m = new Mesh(geo, typeof mat == 'string' ? M(mat) : mat); m.position.set(x, y, z); if (s) Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); m.castShadow = true; p.add(m); return m; };
const lathe = (pts, n=28, a=0, b=PI*2) => new Lat(pts.map(p => new V2(p[0], p[1])), n, a, b);
const S1 = new Sph(1, 22, 16), C1 = new Cyl(1, 1, 1, 18), B1 = new Box(1, 1, 1);

/* ---- reflections: a tiny lit box baked into an environment map ---- */
{ const e = new T3.Scene(), box = (c, k, x, y, z, a, b, d) => { const m = new Mesh(new Box(a, b, d), new T3.MeshBasicMaterial({ color:L(c).multiplyScalar(k) })); m.position.set(x, y, z); e.add(m); };
  e.background = L('#2a0f14'); box('#ffd9a0', 5, 0, 4, 0, 2.4, .1, 2.4); box('#ff6a5a', 1.6, 0, 1.6, -5, 5, .5, .1); box('#ffb878', 1.6, 5, 1.4, 0, .1, 1.4, 3); box('#54b8a8', .9, -5, 1.4, 0, .1, 1.4, 3); box('#5a2a1c', 1, 0, -3, 0, 12, .1, 12);
  const g = new T3.PMREMGenerator(ren); sc.environment = g.fromScene(e, .05).texture; g.dispose(); }

/* ---- room ---- */
const room0 = sc.children.length;
const bas = (c, k=1, o={}) => new T3.MeshBasicMaterial({ color:L(c).multiplyScalar(k), ...o });
const flat = (m) => { m.castShadow = false; return m; };
const grain = (g, x, y, w, h, c, v) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = c; g.fillRect(x, y, w, h); for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(${v ? '0,0,0' : '255,200,150'},${.03 + R()*.06})`; w > h ? g.fillRect(x, y + R()*h, w, 1 + R()*2) : g.fillRect(x + R()*w, y, 1 + R()*2, h); } g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.strokeRect(x, y, w, h); g.restore(); };
const floorT = tex(512, 512, g => { const c = ['#6b3a22','#7a4429','#5f321d','#83492c']; for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const o = y % 2 ? 64 : 0; for (const d of [0, -512]) grain(g, x*128 + o + (x == 3 && d ? -512 : 0), y*64, 128, 64, c[(x*3 + y*5) % 4], 1); } }, 4, 4);
flat(put(sc, new T3.PlaneGeometry(14, 14), new T3.MeshStandardMaterial({ map:floorT, roughness:.42, envMapIntensity:.7 }))).rotation.x = -PI/2; sc.children[sc.children.length - 1].receiveShadow = true;
const rugT = tex(1024, 1024, (g, w) => { const c = w/2, ring = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill(); }; ring(508, '#d9a24a'); ring(496, '#260810'); ring(440, '#b98a44'); ring(434, '#541220'); ring(330, '#b98a44'); ring(324, '#0b2f2b'); ring(200, '#b98a44'); ring(194, '#3d0c17');
  for (let i = 0; i < 48; i++) { g.save(); g.translate(c, c); g.rotate(i*PI/24); g.fillStyle = i % 2 ? '#d9a24a' : '#f3dcb4'; g.beginPath(); g.moveTo(0, -488); g.lineTo(15, -466); g.lineTo(0, -444); g.lineTo(-15, -466); g.fill(); g.restore(); }
  for (let i = 0; i < 24; i++) { g.save(); g.translate(c, c); g.rotate(i*PI/12); g.fillStyle = '#d9a24a'; g.beginPath(); g.ellipse(0, -384, 17, 40, 0, 0, 7); g.fill(); g.fillStyle = i % 2 ? '#12463f' : '#4a0f1c'; g.beginPath(); g.ellipse(0, -384, 10, 29, 0, 0, 7); g.fill(); g.fillStyle = '#e8c07a'; g.beginPath(); g.arc(0, -262, 13, 0, 7); g.fill(); g.restore(); }
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(0,0,0,${R()*.13})`; g.fillRect(R()*w, R()*w, 3, 3); } });
const rug = flat(put(sc, new T3.CircleGeometry(2.75, 56), new T3.MeshStandardMaterial({ map:rugT, roughness:1, envMapIntensity:.25 }), 0, .012, 0)); rug.rotation.x = -PI/2; rug.receiveShadow = true;
const wallM = new T3.MeshStandardMaterial({ roughness:.85, envMapIntensity:.35, map:tex(512, 512, (g, w, h) => { g.fillStyle = '#7a1f31'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) { const X = x*128 + (y % 2 ? 64 : 0), Y = y*70 + 20; for (const d of [0, -512]) { g.save(); g.translate(X + d, Y); g.fillStyle = '#95303f'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s*15, 4, 9, 21, s*.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(s*11, -19, 6, 13, s*-.7, 0, 7); g.fill(); } g.beginPath(); g.ellipse(0, -4, 7, 28, 0, 0, 7); g.fill(); g.fillStyle = '#c0813f'; g.beginPath(); g.arc(0, 28, 4, 0, 7); g.fill(); g.restore(); } }
  for (let i = 0; i < 4; i++) { grain(g, i*128, 330, 128, 182, '#54281a', 1); g.fillStyle = '#3b190f'; g.fillRect(i*128 + 16, 362, 96, 124); grain(g, i*128 + 23, 369, 82, 110, '#6a3522', 1); } g.fillStyle = '#7c4229'; g.fillRect(0, 322, w, 15); g.fillStyle = '#d9a24a'; g.fillRect(0, 319, w, 3); g.fillStyle = '#2b110a'; g.fillRect(0, 496, w, 16); }, 5, 1) });
for (let i = 0; i < 4; i++) flat(put(sc, new T3.PlaneGeometry(13, 4.6), wallM, Math.sin(i*PI/2)*-6.4, 2.3, Math.cos(i*PI/2)*-6.4)).rotation.y = i*PI/2;
flat(put(sc, new T3.PlaneGeometry(13, 13), '#3a1a12', 0, 4.6, 0)).rotation.x = PI/2;
const wood = M('#4a2417', { roughness:.45 }), darkW = M('#2a120b', { roughness:.5 }), gold = M('#d9a24a', { metalness:.75, roughness:.28 });
for (const v of [-4.2, -1.9, 1.9, 4.2]) { flat(put(sc, B1, wood, 0, 4.5, v, [13, .22, .24])); flat(put(sc, B1, darkW, v, 4.53, 0, [.18, .16, 13])); }
// soft round glows stand in for bloom
const glowT = tex(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
const glow = (p, c, x, y, z, k, o=.6) => { const m = new T3.Sprite(new T3.SpriteMaterial({ map:glowT, color:L(c), transparent:true, opacity:o, blending:T3.AdditiveBlending, depthWrite:false, fog:false })); m.position.set(x, y, z); m.scale.setScalar(k); p.add(m); return m; };
const bottleG = lathe([[0,0],[.075,0],[.08,.03],[.08,.2],[.03,.28],[.028,.37],[.034,.38],[0,.385]], 12);
const bottle2 = lathe([[0,0],[.06,0],[.095,.05],[.095,.13],[.035,.22],[.03,.32],[.045,.33],[.045,.37],[0,.38]], 12);
const flames = [];
for (const side of [0, 1, 2, 3]) {
  const w = new Group(); w.rotation.y = side*PI/2; sc.add(w); const F = (...a) => flat(put(w, ...a));
  if (side % 2 == 0) {
    // back bar: three lit arches of bottles
    F(B1, darkW, 0, 2.02, -6.32, [8.2, 3.1, .1]);
    for (const x of [-2.7, 0, 2.7]) { F(new T3.PlaneGeometry(2.2, 2.1), bas('#ffb765', .55), x, 2.15, -6.255); F(new T3.CircleGeometry(1.1, 26, 0, PI), bas('#ffb765', .55), x, 3.2, -6.255); F(new Tor(1.13, .055, 8, 30, PI), gold, x, 3.2, -6.23); for (const y of [1.28, 1.93, 2.58, 3.2]) { F(B1, wood, x, y, -6.1, [2.2, .05, .34]); F(B1, bas('#ffd9a0', 1.1), x, y - .03, -5.94, [2.14, .014, .014]); } glow(w, '#ff9a4a', x, 2.3, -5.8, 3.4, .22); }
    for (const x of [-4.05, -1.35, 1.35, 4.05]) { F(new Cyl(.13, .13, 2.5, 14), wood, x, 2.3, -6.1); F(new Cyl(.19, .15, .13, 14), gold, x, 3.6, -6.1); F(new Cyl(.15, .19, .1, 14), gold, x, 1.12, -6.1); }
    ['#1f8a5b','#b8322a','#e09a35','#8a2f66','#2f6fc0','#e8dcc0'].forEach((c, k) => { const im = new T3.InstancedMesh(k % 2 ? bottle2 : bottleG, M(c, { roughness:.12, metalness:.1, emissive:c, emissiveIntensity:.32 }), 13), m = new T3.Matrix4(); for (let j = 0; j < 13; j++) { const id = j*6 + k, a = id % 3, row = Math.floor(id/3) % 4, col = Math.floor(id/12) % 7, q = .95 + R()*.4, X = [-2.7, 0, 2.7][a] + (col - 3)*(row == 3 ? .2 : .29) + (R() - .5)*.05; m.makeScale(1.05, q, 1.05); m.setPosition(X, [1.305, 1.955, 2.605, 3.225][row], -6.1); im.setMatrixAt(j, m); } w.add(im); });
    F(B1, wood, 0, .55, -5, [8, 1.1, .7]); for (let x = -3.5; x < 4; x += 1) { F(B1, darkW, x, .55, -4.64, [.8, .8, .03]); F(B1, gold, x, .55, -4.625, [.62, .02, .02]); } F(B1, M('#8a4527', { roughness:.18 }), 0, 1.14, -4.95, [8.2, .09, .95]); F(C1, gold, 0, .2, -4.5, [.03, 7.8, .03]).rotation.z = PI/2; F(B1, bas('#ff7a4a', 1.3), 0, 1.075, -4.55, [7.9, .02, .02]);
    for (const x of [-2.6, 2.6, -.9]) { F(new Cyl(.2, .17, .08, 18), '#9a2a38', x, .82, -4.05); F(C1, gold, x, .4, -4.05, [.03, .8, .03]); F(new Cyl(.2, .22, .04, 18), gold, x, .02, -4.05); }
    for (const x of [-2.4, 2.4]) { F(C1, '#14040a', x, 4, -4.7, [.012, 1.2, .012]); F(lathe([[.04,.14],[.09,.12],[.2,-.04],[.21,-.06]], 20), M('#0f6a5f', { side:2, roughness:.3 }), x, 3.35, -4.7); F(S1, bas('#ffe2ae', 1.4), x, 3.31, -4.7, .06); glow(w, '#ffb86a', x, 3.28, -4.7, 1.3, .55); }
  } else if (side == 1) {
    // fireplace between two moonlit windows
    F(B1, M('#6d3a30', { roughness:.95 }), 0, 1.35, -6.15, [2.7, 2.7, .5]); F(B1, M('#4a231d', { roughness:.95 }), 0, 3.65, -6.2, [1.9, 1.95, .4]); { const m = new T3.Matrix4(); ['#8a4a3a','#7c4033','#97543f'].forEach((c, k) => { const im = new T3.InstancedMesh(B1, M(c, { roughness:.95 }), 78); let n = 0; for (let y = 0; y < 13; y++) for (let x = 0; x < 6; x++) if ((x*2 + y) % 3 == k && (y > 7 || Math.abs(x - 2.5) > 1.6)) { m.makeScale(.42, .17, .04); m.setPosition(-1.12 + x*.448 + (y % 2 ? .06 : -.06), .12 + y*.195, -5.89); im.setMatrixAt(n++, m); } im.count = n; w.add(im); }); }
    F(B1, bas('#160506'), 0, .75, -5.88, [1.25, 1.4, .02]); F(B1, wood, 0, 2.78, -5.95, [3.1, .16, .75]); F(B1, gold, 0, 2.68, -5.6, [2.95, .03, .03]);
    for (const x of [-.22, .2]) { const l = F(C1, '#3a1a10', x, .22, -5.72, [.09, .8, .09]); l.rotation.set(0, x, PI/2 + x*.5); }
    for (let i = 0; i < 7; i++) { const f = F(new T3.ConeGeometry(.13, .62, 8), bas(['#ff5a1c','#ff8a2c','#ffd060'][i % 3], 1.5, { transparent:true, opacity:.85, blending:T3.AdditiveBlending, depthWrite:false, fog:false }), (i - 3)*.12, .52, -5.72 + (i % 2)*.05); f.userData = { k:i, dyn:1 }; flames.push(f); } flames.glow = glow(w, '#ff7a2c', 0, .8, -5.4, 3.4, .6);
    for (const x of [-1.05, -.5, .95]) { F(C1, '#f7ead0', x, 2.97, -5.85, [.045, .22 + (x > 0 ? .1 : 0), .045]); const f = F(new T3.ConeGeometry(.02, .08, 6), bas('#ffd27a', 1.6), x, 3.13 + (x > 0 ? .05 : 0), -5.85); glow(w, '#ffb050', x, f.position.y, -5.82, .5, .6); }
    F(new Cyl(.12, .09, .26, 16), M('#1d7a6e', { roughness:.25 }), .35, 2.99, -5.85);
    for (const x of [-3.9, 3.9]) { F(B1, wood, x, 2.4, -6.34, [1.7, 2.4, .1]); F(new T3.PlaneGeometry(1.45, 2.15), new T3.MeshBasicMaterial({ fog:false, map:tex(256, 384, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#0d1c46'); q.addColorStop(1, '#4a5fa8'); g.fillStyle = q; g.fillRect(0, 0, a, b); g.fillStyle = '#fff6d8'; for (let i = 0; i < 40; i++) g.fillRect(R()*a, R()*b*.6, 2, 2); if (x < 0) { g.beginPath(); g.arc(170, 90, 30, 0, 7); g.fill(); } for (let i = 0; i < 7; i++) { const H = 70 + R()*110; g.fillStyle = '#0a1230'; g.fillRect(i*38, b - H, 36, H); g.fillStyle = '#ffc76a'; for (let k = 0; k < 9; k++) if (R() < .55) g.fillRect(i*38 + 6 + (k % 3)*10, b - H + 10 + Math.floor(k/3)*20, 5, 8); } }) }), x, 2.4, -6.28); F(B1, wood, x, 2.4, -6.25, [.05, 2.2, .04]); F(B1, wood, x, 2.6, -6.25, [1.5, .05, .04]); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) F(C1, M('#0f5a52', { roughness:.95 }), x + q*(.72 + i*.11), 2.35, -6.12, [.075, 2.75, .075]); F(C1, gold, x, 3.76, -6.1, [.03, 2.6, .03]).rotation.z = PI/2; }
  } else {
    // jukebox, gallery wall, plants
    F(B1, wood, 0, .85, -5.95, [1.25, 1.7, .7]); F(new Cyl(.625, .625, .7, 30, 1, false, 0, PI), wood, 0, 1.7, -5.95).rotation.set(-PI/2, 0, PI/2);
    for (const [q, c] of [[.54, '#ff4a6a'], [.46, '#ffb84a'], [.38, '#3ad0b8']]) { F(new Tor(q, .028, 8, 30, PI), bas(c, 1.7), 0, 1.7, -5.58); for (const v of [-1, 1]) F(C1, bas(c, 1.7), v*q, 1.15, -5.58, [.028, 1.1, .028]); } glow(w, '#ff5a7a', 0, 1.6, -5.45, 2.6, .5); F(B1, bas('#ffe0a0', .9), 0, 1.45, -5.59, [.6, .42, .02]); for (let i = 0; i < 5; i++) F(B1, i % 2 ? '#8c2434' : '#12463f', -.22 + i*.11, 1.45, -5.575, [.08, .34, .02]); F(B1, gold, 0, .55, -5.59, [.95, .5, .03]); for (let i = 0; i < 7; i++) F(B1, darkW, -.36 + i*.12, .55, -5.565, [.04, .42, .02]);
    const pics = [(g, a, b) => { g.fillStyle = '#e8a45a'; g.fillRect(0, 0, a, b); g.fillStyle = '#c4502e'; g.beginPath(); g.arc(a*.65, b*.42, 34, 0, 7); g.fill(); g.fillStyle = '#5a2a3a'; g.beginPath(); g.moveTo(0, b); g.lineTo(a*.35, b*.45); g.lineTo(a*.6, b*.75); g.lineTo(a*.8, b*.55); g.lineTo(a, b); g.fill(); }, (g, a, b) => { g.fillStyle = '#124a48'; g.fillRect(0, 0, a, b); g.fillStyle = '#f0d9a8'; g.beginPath(); g.ellipse(a/2, b*.4, 30, 38, 0, 0, 7); g.fill(); g.fillRect(a/2 - 45, b*.68, 90, 70); g.fillStyle = '#22070f'; g.fillRect(a/2 - 38, b*.17, 76, 12); g.fillRect(a/2 - 24, b*.04, 48, 26); }, (g, a, b) => { g.fillStyle = '#f0e0c4'; g.fillRect(0, 0, a, b); g.fillStyle = '#a62a35'; g.font = '120px serif'; g.textAlign = 'center'; g.fillText('♠', a/2, b*.68); }, (g, a, b) => { g.fillStyle = '#28356a'; g.fillRect(0, 0, a, b); g.fillStyle = '#f3cf7a'; g.beginPath(); g.arc(a*.5, b*.4, 40, 0, 7); g.fill(); g.fillStyle = '#28356a'; g.beginPath(); g.arc(a*.58, b*.36, 34, 0, 7); g.fill(); g.fillStyle = '#16204a'; g.fillRect(0, b*.75, a, b); }];
    [[-4.3, 2.75, 1.1, 1.4], [-2.6, 2.95, 1, 1.05], [2.6, 2.95, 1, 1.05], [4.3, 2.75, 1.1, 1.4]].forEach(([x, y, a, b], i) => { F(B1, gold, x, y, -6.34, [a + .16, b + .16, .07]); F(new T3.PlaneGeometry(a, b), new T3.MeshStandardMaterial({ roughness:.7, map:tex(180, 230, pics[i]) }), x, y, -6.29); F(C1, gold, x, y + b/2 + .2, -6.15, [.03, a*.5, .03]).rotation.z = PI/2; glow(w, '#ffc27a', x, y + b/2 + .05, -6.1, 1.2, .35); });
    for (const x of [-1.6, 1.6, -5.4, 5.4]) { F(new Cyl(.26, .19, .46, 18), M('#b5622f', { roughness:.6 }), x, .23, -5.7); for (let i = 0; i < 11; i++) { const l = F(S1, M(i % 2 ? '#2a7a4a' : '#1d5f3c', { roughness:.6 }), x, .5, -5.7, [.075, .46 + (i % 3)*.1, .02]); l.rotation.set(.35 + (i % 3)*.22, i*2.4, 0, 'YXZ'); l.translateY(.4); } }
  }
  bake(w);
}
// a string of warm bulbs around the ceiling
{ const n = 72, im = new T3.InstancedMesh(new Sph(.045, 8, 6), bas('#ffdc9a', 1.6), n), m = new T3.Matrix4(); for (let i = 0; i < n; i++) { const sd = Math.floor(i/18), u = (i % 18)/18, x = -5.9 + u*11.8, y = 4.12 - Math.abs(Math.sin(u*PI*4))*.28, a = sd*PI/2; const X = x*Math.cos(a) - 5.85*Math.sin(a), Z = -x*Math.sin(a) - 5.85*Math.cos(a); m.setPosition(X, y, Z); im.setMatrixAt(i, m); if (i % 3 == 0) glow(sc, '#ffb45a', X, y, Z, .55, .4); } sc.add(im); }
const oldRoom = sc.children.slice(room0);
const sign = new Mesh(new T3.PlaneGeometry(3.4, .85), new T3.MeshBasicMaterial({ transparent:true, map:null, fog:false })); sign.position.set(0, 4.02, -5.6); sc.add(sign);
const sign2 = sign.clone(); sign2.position.z = 5.6; sign2.rotation.y = PI; sc.add(sign2);
let signT = window.I18N?.[window.LNG]?.title || 'طاولة الكذابين'; const paintSign = () => { sign.material.map = tex(1024, 256, (g, w, h) => { g.font = '150px Lalezar,Tahoma'; if (g.measureText(signT).width > w*.88) g.font = Math.floor(150*w*.88/g.measureText(signT).width) + 'px Lalezar,Tahoma'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = window.I18N?.[window.LNG]?.dir || 'rtl'; g.shadowColor = '#ff2a3c'; g.shadowBlur = 38; g.fillStyle = '#ff9d8d'; g.fillText(signT, w/2, h/2); g.shadowBlur = 12; g.fillText(signT, w/2, h/2); }); sign.material.needsUpdate = true; };
const signNow = () => { const o = sign.material.map; paintSign(); o?.dispose(); if (sign2.material !== sign.material && sign2.material.map === o) { sign2.material.map = sign.material.map; sign2.material.needsUpdate = true; } }; paintSign(); document.fonts?.load('150px Lalezar', signT).then(signNow).catch(() => {});

/* ---- table ---- */
const TOP = 1, SEAT = 1.62;
const table = new Group(); sc.add(table);
const feltArt = (g, w, cloth) => { const c = w/2; g.fillStyle = '#0b4a37'; g.fillRect(0, 0, w, w); if (cloth) { g.globalCompositeOperation = 'overlay'; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) g.drawImage(cloth, x*w/3, y*w/3, w/3, w/3); g.globalCompositeOperation = 'source-over'; } else for (let i = 0; i < 16000; i++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '190,255,235'},.05)`; g.fillRect(R()*w, R()*w, 2, 2); }
  g.globalAlpha = .62; g.strokeStyle = '#c9a35c'; g.lineWidth = 4; for (const q of [462, 250]) { g.beginPath(); g.arc(c, c, q, 0, 7); g.stroke(); } g.lineWidth = 1.6; for (const q of [450, 240]) { g.beginPath(); g.arc(c, c, q, 0, 7); g.stroke(); }
  for (let i = 0; i < 4; i++) { g.save(); g.translate(c, c); g.rotate(i*PI/2 + PI/4); g.fillStyle = '#c9a35c'; g.font = '86px serif'; g.textAlign = 'center'; g.fillText('♠♥♣♦'[i], 0, -312); g.restore(); } g.globalAlpha = 1; const v = g.createRadialGradient(c, c, 200, c, c, 512); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = v; g.fillRect(0, 0, w, w); };
const feltT = tex(1024, 1024, (g, w) => feltArt(g, w)), feltCloth = im => tex(1024, 1024, (g, w) => feltArt(g, w, im));
const rimMesh = put(table, lathe([[0,-.14],[1.02,-.14],[1.12,-.1],[1.16,-.03],[1.13,.035],[1.06,.05],[1.0,.03],[.99,0]], 56), M('#6e2a1c', { roughness:.3 }), 0, TOP, 0); rimMesh.receiveShadow = true; rimMesh.userData.dyn = 1;
const felt = put(table, new Cyl(1, 1, .03, 56), [M('#0f7567'), new T3.MeshStandardMaterial({ map:feltT, roughness:.95, envMapIntensity:.3 }), M('#0f7567')], 0, TOP - .01, 0); felt.receiveShadow = true;
const ringMesh = put(table, new Tor(1.005, .013, 8, 60), gold, 0, TOP + .02, 0); ringMesh.rotation.x = PI/2; ringMesh.userData.dyn = 1; const barTable = [rimMesh, felt, ringMesh];
{ const im = new T3.InstancedMesh(new Sph(.016, 8, 6), gold, 44), m = new T3.Matrix4(); for (let i = 0; i < 44; i++) { m.setPosition(Math.sin(i*PI/22)*1.158, TOP - .03, Math.cos(i*PI/22)*1.158); im.setMatrixAt(i, m); } table.add(im); barTable.push(im); }
const legMesh = put(table, lathe([[.62,0],[.64,.06],[.5,.1],[.2,.16],[.13,.34],[.2,.52],[.14,.7],[.3,.86]], 30), M('#54210f', { roughness:.35 }), 0, 0, 0); legMesh.userData.dyn = 1; barTable.push(legMesh);
const glassM = new T3.MeshStandardMaterial({ color:L('#fff4e6'), transparent:true, opacity:.5, roughness:.16, metalness:0, side:2, depthWrite:false, envMapIntensity:1.1 }); glassM.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', 'float rimK = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2); gl_FragColor.a *= .10 + .9*rimK;\n#include <dithering_fragment>'); };
const tumbler = lathe([[0,.012],[.040,.014],[.046,.022],[.050,.118],[.0515,.121],[.0535,.121],[.055,.118],[.0512,.004],[.049,.0],[.0489,0],[0,0]], 40), whisky = lathe([[0,.016],[.040,.016],[.0455,.024],[.0475,.0645],[.0475,.0645],[.0470,.066],[.0470,.066],[0,.066]], 32);
for (let i = 0; i < 4; i++) { const a = i*PI/2 - .56, g = new Group(); g.position.set(Math.sin(a)*.84, TOP + .009, Math.cos(a)*.84); table.add(g); put(g, new Cyl(.072, .074, .007, 28), M('#24130c', { roughness:.9 }), 0, .002, 0); put(g, whisky, M('#7a3206', { roughness:.28, envMapIntensity:.5, emissive:'#5a2404', emissiveIntensity:.5, transparent:true, opacity:.88 }), 0, .006, 0); put(g, B1, M('#dfeef2', { roughness:.12, transparent:true, opacity:.55 }), .012, .068, .006, .034).rotation.set(.4, .6, .2); put(g, B1, M('#dfeef2', { roughness:.12, transparent:true, opacity:.55 }), -.014, .062, -.010, .030).rotation.set(.9, .1, .5); const t = put(g, tumbler, glassM, 0, .006, 0); t.renderOrder = 3; t.castShadow = false; }
// a red arc on the rim sits in front of whoever is playing
const turnArc = new Mesh(new Tor(1.075, .0085, 8, 40, 1.15), bas('#ff4a38', 1.7, { transparent:true, fog:false })); turnArc.rotation.set(-PI/2, 0, 0); const turnG = new Group(); turnG.position.y = TOP + .055; turnArc.rotation.z = -PI/2 - .575; turnG.add(turnArc); sc.add(turnG);

bake(table);
/* ---- revolvers: every seat owns one; it lies on the table until its owner aims it ---- */
const steel = M('#7d7884', { metalness:.7, roughness:.46, envMapIntensity:.6 }), drumM = M('#a39eaa', { metalness:.7, roughness:.4, envMapIntensity:.7 }), flashM = new T3.MeshBasicMaterial({ color:L('#ffd27a') });
function revolver() {
  const g = new Group(); g.scale.setScalar(.86); sc.add(g);
  put(g, C1, steel, 0, .03, .27, [.026, .34, .026]).rotation.x = PI/2; put(g, C1, '#1a060c', 0, .03, .441, [.015, .004, .015]).rotation.x = PI/2;
  put(g, B1, steel, 0, .065, .27, [.014, .016, .32]); put(g, B1, steel, 0, .085, .42, [.01, .03, .02]); put(g, B1, steel, 0, .01, -.01, [.05, .1, .24]);
  const drum = new Group(); drum.position.set(0, .02, .03); g.add(drum); put(drum, C1, drumM, 0, 0, 0, [.056, .13, .056]).rotation.x = PI/2;
  for (let i = 0; i < 6; i++) put(drum, C1, '#1a060c', Math.sin(i*PI/3)*.036, Math.cos(i*PI/3)*.036, 0, [.012, .134, .012]).rotation.x = PI/2;
  put(g, B1, '#6b2f1b', 0, -.08, -.14, [.045, .19, .075]).rotation.x = .45; const ham = put(g, B1, steel, 0, .085, -.12, [.018, .05, .03]); ham.rotation.x = -.5;
  put(g, new Tor(.035, .007, 8, 18), steel, 0, -.06, -.03).rotation.y = PI/2;
  const flash = new Group(); flash.position.set(0, .03, .46); flash.visible = false; g.add(flash);
  const f1 = put(flash, new T3.ConeGeometry(.07, .42, 9), flashM, 0, 0, .2); f1.rotation.x = PI/2; for (let i = 0; i < 5; i++) { const q = put(flash, new T3.ConeGeometry(.03, .24, 6), flashM); const d = new V3(Math.sin(i*1.257), Math.cos(i*1.257), .5).normalize(); q.position.copy(d).multiplyScalar(.1); q.quaternion.setFromUnitVectors(new V3(0, 1, 0), d); }
  return { g, drum, flash, ham, at:0 };
}

/* ---- light ---- */
const hemi = new T3.HemisphereLight('#ffd9c0', '#5a2430', .42); sc.add(hemi); const wallL = [];
const lamp = new Group(); lamp.position.set(0, 4.6, 0); sc.add(lamp);
put(lamp, C1, '#14040a', 0, -.7, 0, [.012, 1.4, .012]); put(lamp, lathe([[.06,0],[.12,-.05],[.42,-.28],[.44,-.3]], 28), M('#0f6a5f', { side:2, roughness:.4 }), 0, -1.35, 0);
put(lamp, S1, new T3.MeshBasicMaterial({ color:L('#fff0cf') }), 0, -1.58, 0, .09).castShadow = false;
glow(lamp, '#ffd08a', 0, -1.62, 0, 1.5, .7);
let coneM; { const c = coneM = flat(put(lamp, new Cyl(.30, 1.55, 2.4, 40, 1, true), new T3.ShaderMaterial({ transparent:true, side:2, depthWrite:false, blending:T3.AdditiveBlending, uniforms:{ c:{ value:L('#ffcf8a') } }, vertexShader:'varying vec3 n, v; varying float h; void main(){ vec4 p = modelViewMatrix*vec4(position, 1.); n = normalize(normalMatrix*normal); v = normalize(-p.xyz); h = uv.y; gl_Position = projectionMatrix*p; }', fragmentShader:'uniform vec3 c; varying vec3 n, v; varying float h; void main(){ float f = pow(abs(dot(normalize(n), normalize(v))), 2.4); gl_FragColor = vec4(c, f*h*h*.085); }' }), 0, -2.8, 0)); c.renderOrder = 2; }
const lampOld = lamp.children.filter(o => o.isMesh && !o.material.transparent && o.position.y > -1.5);
const spot = new T3.SpotLight('#ffdca8', 1.25, 9, 1.02, .55, 1); spot.position.set(0, -1.5, 0); spot.castShadow = true; spot.shadow.mapSize.setScalar(2048); spot.shadow.bias = -.0006; spot.shadow.normalBias = .012; spot.shadow.camera.near = .9; spot.shadow.camera.far = 5; spot.shadow.radius = 1.6; spot.position.y = 3.1; sc.add(spot, spot.target); spot.target.position.set(0, 0, 0);
for (const [c, x, z, k] of [['#ffb070', 0, -4.4, .85], ['#ffb070', 0, 4.4, .85], ['#ffc08a', 4.4, 0, .75], ['#ff9a5a', -4.4, 0, .95]]) { const l = new T3.PointLight(c, k, 7, 1.6); l.position.set(x, 2.9, z); sc.add(l); wallL.push(l); }
// quieter lights that match the baked room: bar behind, fire on the left, wall lamps, a little bounce off the felt
function lightsForRoom() { const D = PL[placeNow]; if (!roomIn || !D) return; if (touch) sc.remove(wallL[1], wallL[2]); hemi.intensity = D.hemi[2]; hemi.color.copy(L(D.hemi[0])); hemi.groundColor.copy(L(D.hemi[1])); spot.color.set(D.spot[0]); spot.intensity = D.spot[1]; wallL.forEach((l, i) => { const S = D.w[i]; l.color.set(S[0]); l.position.set(S[1], S[2], S[3]); l.intensity = S[4]; l.distance = 8; }); bounce.color.set(D.bounce[0]); bounce.intensity = D.bounce[1]; }
const bounce = new T3.PointLight('#ffe8cc', 0, 3.4, 1.4); bounce.position.set(0, 1.35, 0); sc.add(bounce);

/* ---- characters ---- */
const RP = window.People, protos = {}; RP?.set({ aniso:Math.min(4, ren.capabilities.getMaxAnisotropy()), small:Math.min(innerWidth, innerHeight)*(devicePixelRatio || 1) < 700 });
const NAMES = ['عسكري','قرصان','طباخ','رائد فضاء','شيخ','محققة','دكتورة','ملاكم'];
const camo = tex(256, 256, (g, w, h) => { g.fillStyle = '#5c6b3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = ['#3d4a28','#86885a','#2e331f'][i % 3]; g.beginPath(); g.ellipse(R()*w, R()*h, 12 + R()*22, 7 + R()*12, R()*3, 0, 7); g.fill(); } }, 2, 1);
const chk = tex(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c4202f'; for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) if ((x + y) % 2) g.fillRect(x*16 + 2, y*16 + 2, 12, 12); }, 4, 2);
const camoM = new T3.MeshStandardMaterial({ map:camo, roughness:.9 }), chkM = new T3.MeshStandardMaterial({ map:chk, roughness:.9, side:2 });
const dome = (r, th=PI/2) => new Sph(r, 28, 16, 0, PI*2, 0, th);
const spec = [
 { skin:'#c98d62', top:camoM, brow:'#2b1510', wear(h, hat, t) { put(hat, dome(.315, 1.75), camoM, 0, .3, -.01, [1, .98, 1.06]); put(hat, new Tor(.313, .018, 8, 30), '#3d4a28', 0, .245, -.01, [1, 1.06, 1]).rotation.x = PI/2; put(h, new Tor(.262, .011, 6, 30, PI), '#2e331f', 0, .22, .03).rotation.set(0, 0, PI);
   put(h, S1, '#2b1510', 0, .165, .245, [.1, .022, .03]); put(t, B1, '#3d4a28', 0, 1.08, .02, [.6, .42, .56]); for (const x of [-.18, 0, .18]) put(t, B1, '#4d5a31', x, .98, .32, [.14, .16, .07]); put(t, B1, '#c9a24a', .17, 1.22, .31, [.12, .04, .02]); } },
 { skin:'#b97a50', top:'#7a1f2b', brow:'#17090b', mz:.05, wear(h, hat, t) { { hat.position.y = .035; const fel = M('#211419', { side:2, roughness:.85 }); put(hat, dome(.262, 1.45), fel, 0, .4, -.01, [1, .95, 1]);
   const pts = [], tri = a => { const q = ((a % 2.0944) + 2.0944) % 2.0944 - 1.0472; return .5/Math.cos(q); }, g = new T3.BufferGeometry(), ps = [], uv = [], ix = [], ed = []; for (let i = 0; i <= 72; i++) { const a = i/72*PI*2, k = Math.min(tri(a - 1.0472)*.5/.5, .72), out = .26 + (k - .5)*.9 + .07, up = .15 - (k - .5)*.42; [[.255, 0], [(.255 + out)/2 + .02, .01], [out, up]].forEach(([rr, y]) => { ps.push(Math.sin(a)*rr, .435 + y, Math.cos(a)*rr); uv.push(i/72, y); }); ed.push(new V3(Math.sin(a)*out, .435 + up, Math.cos(a)*out)); if (i < 72) for (let q = 0; q < 2; q++) { const v = i*3 + q; ix.push(v, v + 3, v + 1, v + 1, v + 3, v + 4); } }
   g.setAttribute('position', new T3.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); put(hat, g, fel); put(hat, new T3.TubeGeometry(new T3.CatmullRomCurve3(ed, true), 90, .011, 6, true), '#d9a24a'); put(hat, S1, '#fff1e3', 0, .55, .235, [.05, .052, .03]); put(hat, S1, '#fff1e3', 0, .505, .25, [.03, .022, .02]); for (const x of [-1, 1]) put(hat, S1, '#0c0507', x*.02, .553, .262, [.013, .014, .008]); }
   put(h, S1, '#0c0507', .1, .3, .235, [.07, .062, .035]); put(h, new Tor(.272, .009, 6, 30), '#0c0507', 0, .32, 0).rotation.set(PI/2, .22, 0); put(h, S1, '#17090b', 0, .1, .12, [.2, .16, .15]); put(h, S1, '#17090b', 0, .172, .25, [.11, .024, .03]); put(h, new Tor(.03, .008, 6, 14), '#d9a24a', -.275, .17, 0); for (let q = 0; q < 4; q++) put(t, S1, '#fff1e3', 0, 1.34 - q*.085, .165 + q*.03, [.075 + q*.012, .055, .065]); for (const y of [1, 1.12, 1.24]) for (const x of [-.14, .14]) put(t, S1, '#d9a24a', x, y, .28, .022); } },
 { skin:'#eab98f', top:'#f6efe6', brow:'#8c4a22', wear(h, hat, t) { put(hat, new Cyl(.25, .25, .16, 24), '#ffffff', 0, .48, 0); for (let i = 0; i < 7; i++) put(hat, S1, '#fdf8f0', Math.sin(i*.9)*.16, .64, Math.cos(i*.9)*.16, .16); put(hat, S1, '#fdf8f0', 0, .72, 0, .17);
   for (const s of [-1, 1]) { put(h, S1, '#8c4a22', s*.075, .165, .255, [.085, .03, .035]).rotation.z = s*.25; put(h, S1, '#e58d78', s*.15, .2, .2, [.05, .04, .03]); } put(t, new Tor(.15, .045, 8, 22), '#d8402f', 0, 1.41, .02).rotation.x = PI/2 + .2; put(t, new T3.ConeGeometry(.07, .16, 4), '#d8402f', 0, 1.3, .2); for (const y of [.95, 1.1, 1.24]) for (const x of [-.09, .09]) put(t, S1, '#35609a', x, y, .275, .022); } },
 { skin:'#e0ab80', top:'#e9ecef', brow:'#4a2a18', wear(h, hat, t) { put(hat, new Sph(.37, 30, 20, PI + .62, PI*2 - 1.24), M('#eef1f3', { side:2, roughness:.35 }), 0, .27, -.01).rotation.y = PI/2 + PI; put(hat, new Tor(.245, .026, 8, 34), '#f08a2c', 0, .27, .25, [1.02, 1.12, 1]); for (const s of [-1, 1]) put(hat, C1, '#b9bec6', s*.37, .27, 0, [.07, .05, .07]).rotation.z = PI/2;
   put(h, S1, '#4a2a18', 0, .43, -.02, [.24, .12, .24]); put(t, new Tor(.21, .05, 10, 26), '#b9bec6', 0, 1.42, 0).rotation.x = PI/2; put(t, B1, '#35609a', 0, 1.08, .29, [.28, .18, .06]); put(t, S1, '#ff5140', -.07, 1.1, .325, .02); put(t, S1, '#5fd08a', 0, 1.1, .325, .02); put(t, S1, '#ffd27a', .07, 1.1, .325, .02); put(t, B1, '#cfd4da', 0, 1.12, -.36, [.5, .56, .2]); } },
 { skin:'#b87a4e', top:'#f4f0e8', brow:'#1a0d0a', mz:.05, wear(h, hat, t) { put(hat, dome(.29, 1.5), chkM, 0, .285, -.015, [1.04, 1, 1.06]); put(hat, lathe([[.3,.02],[.33,-.12],[.38,-.36]], 26, .85, PI*2 - 1.7), chkM, 0, .3, -.02); for (const y of [.42, .455]) put(hat, new Tor(.262 - (y - .42)*.5, .019, 8, 30), '#120a0c', 0, y, -.02, [1, 1.03, 1]).rotation.x = PI/2 - .08;
   put(h, S1, '#1a0d0a', 0, .085, .13, [.17, .1, .14]); put(h, S1, '#1a0d0a', 0, .172, .25, [.09, .02, .03]); put(t, B1, '#8a5a2a', -.24, 1.05, .1, [.16, .62, .42]); put(t, B1, '#8a5a2a', .24, 1.05, .1, [.16, .62, .42]); put(t, B1, '#d9a24a', -.155, 1.05, .312, [.018, .6, .012]); put(t, B1, '#d9a24a', .155, 1.05, .312, [.018, .6, .012]); } },
 { skin:'#f0c39c', top:'#b98d58', brow:'#3a1420', lip:'#b01f35', wear(h, hat, t) { put(hat, new Cyl(.45, .45, .02, 34), '#3c2a35', 0, .43, 0, [1, 1, 1.02]); put(hat, new Cyl(.2, .26, .2, 26), '#3c2a35', 0, .53, 0); put(hat, new Cyl(.262, .266, .05, 26), '#b01f35', 0, .46, 0);
   put(h, S1, '#3a1420', 0, .27, -.06, [.3, .27, .27]); for (const s of [-1, 1]) { put(h, S1, '#3a1420', s*.242, .165, .015, [.09, .21, .16]); put(h, new Tor(.066, .009, 8, 22), '#22070f', s*.1, .3, .268); const lp = put(t, S1, '#9a6f3e', s*.115, 1.27, .2, [.07, .16, .05]); lp.rotation.set(-.35, s*.35, s*.5); } put(t, lathe([[.13,1.47],[.2,1.45],[.27,1.36],[.29,1.33]], 26, .5, PI*2 - 1), M('#9a6f3e', { side:2 }), 0, 0, 0, [1, 1, .8]); for (const y of [.92, 1.06]) for (const x of [-.09, .09]) put(t, S1, '#4a3018', x, y, .278, .02); put(h, B1, '#22070f', 0, .3, .275, [.06, .01, .01]); put(t, new Cyl(.35, .345, .065, 30), '#7c5a32', 0, .82, 0, [1, 1, .8]); put(t, B1, '#d9a24a', 0, .82, .28, [.09, .085, .02]); } },
 { skin:'#8f5a38', top:'#fbfbf8', brow:'#1c0f0c', lip:'#8c2a3a', wear(h, hat, t) { put(hat, new Tor(.27, .018, 8, 30), '#35609a', 0, .4, 0).rotation.x = PI/2; put(hat, C1, M('#dfe5ea', { metalness:.8, roughness:.2 }), 0, .43, .275, [.075, .02, .075]).rotation.x = PI/2;
   put(h, S1, '#1c0f0c', 0, .33, -.05, [.285, .245, .27]); put(h, S1, '#1c0f0c', 0, .58, -.12, .13); put(t, S1, '#1d8a80', 0, 1.13, .155, [.14, .25, .14]); put(t, new Tor(.17, .014, 8, 26), '#22252b', 0, 1.34, .1).rotation.x = PI/2 - .75; put(t, C1, '#b9bec6', .06, 1.13, .3, [.04, .02, .04]).rotation.x = PI/2; put(t, B1, '#e5e5df', -.22, 1.02, .27, [.13, .12, .03]); put(t, B1, '#d8402f', -.22, 1.12, .28, [.02, .1, .02]); } },
 { skin:'#a9683f', top:'#1f4f8f', hand:'#c81e2c', brow:'#150a08', wear(h, hat, t) { const lea = M('#c81e2c', { roughness:.38 }); put(hat, dome(.302, 1.02), lea, 0, .275, -.02, [1, 1, 1.03]); put(hat, new Tor(.262, .03, 10, 34), lea, 0, .425, -.012, [1, 1.03, 1]).rotation.x = PI/2 - .06; for (const s of [-1, 1]) { put(hat, S1, lea, s*.245, .22, -.01, [.06, .16, .12]); put(hat, S1, lea, s*.2, .11, .1, [.055, .05, .1]); } put(hat, B1, '#fff1e3', 0, .435, .262, [.2, .05, .02]);
   put(h, B1, '#fff1e3', 0, .262, .31, [.11, .028, .02]).rotation.x = -.3; for (const x of [-1, 1]) { const l = put(t, B1, '#e0a13c', x*.1, 1.16, .262, [.075, .5, .03]); l.rotation.set(-.08, x*.25, x*.24); } put(t, new Tor(.15, .035, 8, 24), '#e0a13c', 0, 1.41, 0).rotation.x = PI/2 + .15; put(t, new Cyl(.345, .33, .12, 30), '#e0a13c', 0, .74, 0, [1, 1, .8]); put(t, S1, gold, 0, .74, .275, [.09, .07, .02]); } }
];
const bone4 = () => new Cyl(.004, .004, .1, 6), BAR = spec.length;
const bumpM = tex(256, 256, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { const v = R() < .5 ? 40 : 205; g.fillStyle = `rgba(${v},${v},${v},.22)`; g.fillRect(R()*256, R()*256, 1.4, 3 + R()*7); } }, 5, 5);
const headM = null, animalHead = () => null;
spec.push({ skin:'#e2ab80', top:'#f7f0e4', brow:'#2a1712', wear(h, hat, t) { put(h, S1, '#2a1712', 0, .35, -.05, [.275, .225, .265]); put(h, S1, '#2a1712', 0, .5, .08, [.19, .06, .14]); for (const x of [-1, 1]) put(h, S1, '#2a1712', x*.07, .168, .25, [.08, .024, .03]).rotation.z = x*.3; put(t, lathe([[.352,.6],[.366,.85],[.4,1.1],[.37,1.25]], 28, .32, PI*2 - .64), M('#1c1418', { side:2, roughness:.7 }), 0, 0, 0, [1, 1, .8]); for (const x of [-1, 1]) put(t, new T3.ConeGeometry(.045, .09, 8), '#b01f35', x*.045, 1.4, .13).rotation.z = x*PI/2; put(t, S1, '#b01f35', 0, 1.4, .14, .022); } });
/* ---- merge static meshes that share a material into one draw call ---- */
function bake(root, keep = []) {
  root.updateMatrixWorld(true); const inv = new T3.Matrix4().copy(root.matrixWorld).invert(), sets = new Map(), gone = [], mx = new T3.Matrix4();
  const walk = o => { if (keep.includes(o) || o.userData.dyn) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material)) { const k = o.material.uuid + o.castShadow + o.receiveShadow + o.renderOrder; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(o); } o.children.slice().forEach(walk); };
  root.children.slice().forEach(walk);
  for (const l of sets.values()) { if (l.length < 2) continue; const parts = l.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return g.applyMatrix4(mx.multiplyMatrices(inv, o.matrixWorld)); }), g = new T3.BufferGeometry();
    for (const [n, w] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(parts.reduce((s, q) => s + q.attributes.position.count*w, 0)); let i = 0; for (const q of parts) { a.set(q.attributes[n].array, i); i += q.attributes.position.count*w; } g.setAttribute(n, new T3.BufferAttribute(a, w)); }
    const m = new Mesh(g, l[0].material); m.castShadow = l[0].castShadow; m.receiveShadow = l[0].receiveShadow; m.renderOrder = l[0].renderOrder; root.add(m); gone.push(...l); }
  for (const o of gone) { o.geometry = null; o.parent.remove(o); }
}

/* ---- faces: brows, lids, eyeballs, mouth all blend between expressions ---- */
// [left brow tilt, right brow tilt, left height, right height, smile, open, upper lid, lower lid, mouth skew]
const FACE = {
  calm:[0,0,0,0,.35,0,.2,.08,0], suspect:[.42,-.12,-.026,.034,-.3,0,.52,.5,.2], smug:[.16,-.08,0,.024,.95,0,.44,.38,.14], nervous:[-.36,-.36,.022,.022,-.32,.1,.06,.16,-.1],
  angry:[.52,.52,-.026,-.026,-.55,.1,.32,.34,0], scared:[-.5,-.5,.046,.046,-.6,.95,-.12,0,0], shock:[-.14,-.14,.07,.07,.1,1.35,-.2,-.05,0], happy:[-.12,-.12,.026,.026,1,.65,.28,.62,0], relief:[-.36,-.36,.03,.03,.85,.28,.72,.2,0], sad:[-.42,-.42,.01,.01,-.7,0,.42,.1,0]
};
const irisC = ['#5a7a3a','#3a2a1a','#5a86b8','#6a4a2a','#3a2416','#3f8a6a','#4a2a18','#4a3018', ...spec.slice(8, BAR).map(q => q.iris), '#4a6a8a'];
const eyeM = irisC.map((c, ci) => new T3.MeshStandardMaterial({ roughness:.12, map:tex(256, 128, g => { const an = ci > 7 && ci < BAR, ir = an ? 23 : 19; g.fillStyle = an ? '#f3e3c6' : '#fffaf4'; g.fillRect(0, 0, 256, 128); g.fillStyle = c; g.beginPath(); g.arc(64, 64, ir, 0, 7); g.fill(); if (an) { for (let k = 0; k < 40; k++) { const a = k/40*PI*2; g.strokeStyle = k % 2 ? 'rgba(255,240,190,.35)' : 'rgba(40,10,0,.3)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(64 + Math.cos(a)*10, 64 + Math.sin(a)*10); g.lineTo(64 + Math.cos(a)*(ir - 1), 64 + Math.sin(a)*(ir - 1)); g.stroke(); } } g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = an ? 3 : 2; g.beginPath(); g.arc(64, 64, ir, 0, 7); g.stroke(); g.fillStyle = '#0a0506'; g.beginPath(); if (spec[ci].slit) g.ellipse(64, 64, 4, 19, 0, 0, 7); else g.arc(64, 64, 11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(70, 57, 4, 0, 7); g.fill(); }) }));
const lidG = new Sph(.0605, 18, 10, 0, PI*2, 0, PI/2), ballG = new Sph(.0555, 20, 14);

const torsoG = lathe([[0,.55],[.3,.55],[.33,.8],[.375,1.1],[.35,1.27],[.24,1.38],[.12,1.43],[.105,1.56]]);
const backM = new T3.MeshStandardMaterial({ roughness:.55, map:tex(300, 420, g => { const P = '#efe3cb', C = '#7c1622'; g.fillStyle = P; g.fillRect(0, 0, 300, 420); g.fillStyle = C; g.fillRect(16, 16, 268, 388); g.save(); g.beginPath(); g.rect(30, 30, 240, 360); g.clip(); g.strokeStyle = P; g.lineWidth = 1.6; g.globalAlpha = .8; for (let k = -30; k < 60; k++) { g.beginPath(); g.moveTo(k*20, 0); g.lineTo(k*20 + 420, 420); g.moveTo(k*20, 0); g.lineTo(k*20 - 420, 420); g.stroke(); } g.fillStyle = P; for (let y = 0; y < 43; y++) for (let x = 0; x < 31; x++) if ((x + y) % 2 == 0) { g.beginPath(); g.arc(x*10, y*10, 1.9, 0, 7); g.fill(); } g.restore(); g.strokeStyle = P; g.lineWidth = 3; g.strokeRect(25, 25, 250, 370); g.lineWidth = 1.5; g.strokeRect(31, 31, 238, 358);
  g.translate(150, 210); const ring = (r, f, w) => { g.beginPath(); g.arc(0, 0, r, 0, 7); if (f) { g.fillStyle = f; g.fill(); } if (w) { g.lineWidth = w; g.stroke(); } }; ring(72, C); ring(72, null, 3); ring(62, P); ring(57, C); for (let i = 0; i < 6; i++) { g.save(); g.rotate(i*PI/3); g.translate(0, -34); ring(13, P); ring(9, i ? C : '#c79a3e'); g.restore(); } ring(11, P); ring(6, C); }) });
const cardG = new Box(.15, .21, .004);
const UP = new V3(0, 1, 0), a1 = new V3(), a2 = new V3(), a3 = new V3(), a4 = new V3(), a5 = new V3(), a6 = new V3(), bm = new T3.Matrix4(), bq = new T3.Quaternion(), iq = new T3.Quaternion();
const bone = (m, p, q, r) => { a1.subVectors(q, p); const l = a1.length(); m.position.copy(p).addScaledVector(a1, .5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(UP, a1.divideScalar(l || 1)); };
// orientation whose +Z runs along f and whose +Y leans to u
const aimQ = (q, f, u) => { a5.crossVectors(u, f); if (a5.lengthSq() < 1e-6) a5.set(1, 0, 0); a5.normalize(); a6.crossVectors(f, a5).normalize(); bm.makeBasis(a5, a6, a1.copy(f).normalize()); return q.setFromRotationMatrix(bm); };

/* ---- a skinned arm: 13 bones, smooth elbow and wrist, four jointed fingers and a thumb ---- */
const skinned = new Map(), SK = m => { const b = typeof m == 'string' ? M(m) : m; if (!skinned.has(b)) { const c = b.clone(); c.skinning = true; skinned.set(b, c); } return skinned.get(b); };
const armGeo = side => {
  const pos = [], uv = [], si = [], sw = [], ix = [[], []], v = new V3();
  const tube = (rings, seg, mat, m, cap) => { const base = pos.length/3; rings.forEach((r, k) => { for (let i = 0; i <= seg; i++) { const a = i/seg*PI*2; v.set(Math.cos(a)*r[1], Math.sin(a)*r[2], r[0]); if (m) v.applyMatrix4(m); pos.push(v.x, v.y, v.z); uv.push(i/seg, r[0]*2.2); si.push(r[3], r[4] ?? r[3], 0, 0); sw.push(1 - (r[5] || 0), r[5] || 0, 0, 0); } });
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < seg; i++) { const p = base + k*(seg + 1) + i, q = p + seg + 1; ix[mat].push(p, p + 1, q, p + 1, q + 1, q); } };
  const sm = (a, b, x) => { x = clamp((x - a)/(b - a), 0, 1); return x*x*(3 - 2*x); };
  tube([[-.1,.01,.01],[-.08,.07,.07],[-.03,.105,.105],[.06,.108,.108],[.16,.1,.1],[.26,.093,.093],[.33,.09,.09],[.37,.089,.089],[.41,.088,.088],[.45,.086,.086],[.5,.083,.083],[.6,.077,.077],[.7,.071,.071],[.745,.068,.068],[.75,.077,.074],[.785,.079,.076],[.79,.05,.05]].map(r => [...r, 0, 1, sm(.3, .5, r[0])]), 16, 0);
  tube([[.74,.04,.036],[.79,.041,.034],[.82,.047,.032],[.855,.059,.031],[.9,.064,.03],[.935,.061,.027],[.955,.045,.019],[.962,.01,.006]].map(r => [...r, 1, 2, sm(.76, .82, r[0])]), 14, 1);
  const fin = (m, l1, l2, r, b) => tube([[-.014,r*1.02,r*1.02,2,b,.6],[0,r*1.05,r*1.05,b],[l1*.6,r*.98,r*.98,b],[l1*.92,r*.98,r*.98,b,b+1,.35],[l1*1.08,r*.96,r*.96,b,b+1,.75],[l1 + l2*.6,r*.9,r*.9,b+1],[l1 + l2*.92,r*.7,r*.7,b+1],[l1 + l2,r*.12,r*.12,b+1]], 9, 1, m);
  const rest = []; [[-.043,.036],[-.0145,.042],[.0145,.041],[.043,.033]].forEach(([x, l], i) => { const m = new T3.Matrix4().makeTranslation(x, 0, .945); rest.push([m, l]); fin(m, l, l*.95, .0152, 3 + i*2); });
  const tm = new T3.Matrix4().makeRotationFromEuler(new T3.Euler(.18, side*.85, 0, 'YXZ')); tm.setPosition(side*.046, -.006, .862); rest.push([tm, .046]); fin(tm, .046, .038, .0178, 11);
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new T3.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T3.Float32BufferAttribute(sw, 4)); g.setIndex([...ix[0], ...ix[1]]); g.addGroup(0, ix[0].length, 0); g.addGroup(ix[0].length, ix[1].length, 1); g.computeVertexNormals(); return { g, rest };
};
const armG = { '1':armGeo(1), '-1':armGeo(-1) };
function makeArm(parent, x, sleeve, skin, glove) {
  const { g, rest } = armG[-x], m = new T3.SkinnedMesh(g, [SK(sleeve), SK(skin)]), B = Array.from({ length:13 }, () => new T3.Bone()); m.castShadow = true; m.frustumCulled = false;
  B[1].position.z = .4; B[2].position.z = .8; m.add(B[0], B[1], B[2]);
  rest.forEach(([r, l], i) => { const a = B[3 + i*2], b = B[4 + i*2]; r.decompose(a.position, a.quaternion, a.scale); a.position.z -= .8; b.position.z = l; a.userData.q = a.quaternion.clone(); B[2].add(a); a.add(b); });
  m.updateMatrixWorld(true); m.bind(new T3.Skeleton(B)); B[2].scale.setScalar(glove ? 1.75 : 1.3); parent.add(m);
  return { m, B, x, sh:new V3(x*.335, 1.24, 0), h:new V3(x*.3, 1.08, .62), to:new V3(x*.3, 1.08, .62), f:new V3(0, 0, 1), ft:new V3(0, 0, 1), u:new V3(0, 1, 0), ut:new V3(0, 1, 0), c:.3, ct:.3, th:.3, tht:.3, tap:0 };
}
// two-bone IK in the body's space; targets are given in the seat's space so planted hands stay planted while the body moves
function solveArm(p, a, dt, k, free) {
  const e = Math.min(1, dt*k); a.h.lerp(a.to, e); a.f.lerp(a.ft, e).normalize(); a.u.lerp(a.ut, e).normalize(); a.c += (a.ct - a.c)*e; a.th += (a.tht - a.th)*e;
  a2.copy(a.h); iq.identity(); if (!free) { iq.copy(p.b.quaternion).invert(); a2.sub(p.b.position).applyQuaternion(iq); }
  a4.subVectors(a2, a.sh); let d = a4.length(); if (d > .795) { a4.multiplyScalar(.795/d); d = .795; a2.copy(a.sh).add(a4); }
  a3.set((a.px ?? a.x)*.62, -.75, -.3).addScaledVector(a4, -a3.dot(a4)/(d*d || 1)).normalize(); const kn = Math.sqrt(Math.max(0, .16 - d*d/4)), E = p.tmpE.copy(a.sh).addScaledVector(a4, .5).addScaledVector(a3, kn), pole = p.tmpU.copy(a3).negate();
  a.B[0].position.copy(a.sh); aimQ(a.B[0].quaternion, a4.subVectors(E, a.sh), pole); a.B[1].position.copy(E); aimQ(a.B[1].quaternion, a4.subVectors(a2, E), pole); a.B[2].position.copy(a2);
  aimQ(a.B[2].quaternion, p.tmpE.copy(a.f).applyQuaternion(iq), p.tmpU.copy(a.u).applyQuaternion(iq));
  for (let i = 0; i < 4; i++) { const w = a.tap ? Math.max(0, Math.sin(clock*a.tap - i*.7))*.22 : 0, c = a.c*(1 + (i - 1.5)*.05) - w; a.B[3 + i*2].rotation.set(c*1.25, (1.5 - i)*.05*(1 - a.c), 0); a.B[4 + i*2].rotation.x = Math.max(0, a.c)*1.45; }
  a.B[11].quaternion.copy(a.B[11].userData.q).multiply(bq.setFromEuler(ge0.set(a.th*.75, a.x*a.th*.55, 0))); a.B[12].rotation.x = a.th*.9;
}
const ge0 = new T3.Euler();
const pose = (a, x, y, z, f, u, c, th=c) => { a.to.set(x, y, z); a.ft.set(...f).normalize(); a.ut.set(...u).normalize(); a.ct = c; a.tht = th; };

const packOf = ch => ch;
function person(ch) {
  if (RP) { if (protos[ch] === undefined) fetchPerson(ch); if (protos[ch]) return realPerson(ch, protos[ch]); }
  return simplePerson(ch);
}
function simplePerson(ch) {
  const s = spec[ch], g = new Group(), b = new Group(), t = new Group(), h = new Group(), hat = new Group(); g.add(b); b.add(t); h.position.y = 1.5; b.add(h); h.add(hat);
  const skin = M(s.skin, { roughness:.6 });
  put(t, torsoG, s.top, 0, 0, 0, [1, 1, .78]); if (s.head == null) put(t, C1, skin, 0, 1.5, 0, [.095, .2, .095]);
  const an = s.head != null, E = s.eye || [.1, .3, .218, 1], face = new Group(); face.userData.dyn = 1; h.add(face); if (an) { const [my, mz, ms] = s.m; put(h, animalHead(s.head), headM); face.scale.setScalar(ms); face.position.set(0, my - .15*ms, mz - .25*ms); } else {
  put(h, S1, skin, 0, .27, 0, [.265, .285, .27]); put(h, S1, skin, 0, .235, .275, [.042, .05, .05]); for (const x of [-1, 1]) { put(h, S1, skin, x*.265, .26, 0, [.04, .065, .045]); put(h, S1, M('#'+new T3.Color(s.skin).lerp(new T3.Color('#d8432f'), .2).getHexString(), { roughness:.65 }), x*.15, .194, .185, [.04, .026, .016]).rotation.y = x*.7; } }
  const eyes = [], brows = [];
  for (const x of [-1, 1]) { const e = new Group(); e.position.set(x*E[0], E[1], E[2]); if (an) e.scale.set(E[3], E[3], E[3]*.86); else e.scale.set(1, 1.06, .74); e.userData.dyn = 1; h.add(e); const ball = flat(put(e, ballG, eyeM[ch])), up = flat(put(e, lidG, skin)), lo = flat(put(e, lidG, skin)); lo.rotation.z = PI; eyes.push({ ball, up, lo }); const bg = new Group(); bg.userData.dyn = 1; h.add(bg); if (an) bg.position.set(x*E[0], E[1] + s.by[0] - .385, E[2] + s.by[1] - .253); const w = flat(put(bg, an ? S1 : B1, s.brow, an ? 0 : x*.1, .392, .25, an ? [.062*s.by[2], .017, .024] : [.1, .021, .026])); brows.push(w); }
  const mouth = flat(put(face, new Tor(.055, .011, 8, 18, PI), s.lip || (an ? '#35100f' : '#7a2a28'), 0, .15, .25)); mouth.rotation.x = PI + .25; mouth.material = mouth.material.clone(); mouth.material.side = 2; 
  const open = new Group(); open.position.set(0, .115, .226); face.add(open); flat(put(open, S1, '#2c060c', 0, 0, 0, [1, 1, .35])); flat(put(open, S1, '#c2504e', 0, -.45, .12, [.62, .38, .3])); flat(put(open, S1, '#fffaf2', 0, .62, .16, [.7, .24, .26]));
  s.wear(h, hat, t); bake(hat); bake(h, [hat]); bake(t);
  const pads = [], arms = [-1, 1].map(x => { pads.push(put(b, S1, s.top, x*.32, 1.235, 0, .12)); return makeArm(b, x, s.top, s.hand ? M(s.hand, { roughness:an ? .8 : .4 }) : skin, s.hand && !an); });
  const fan = new Group(); fan.position.set(0, 1.27, .69); fan.rotation.x = -.3; g.add(fan);
  const cards = Array.from({ length:7 }, () => { const c = new Mesh(cardG, backM); c.castShadow = true; fan.add(c); return c; });
  return { pads, mz:s.mz || 0, lid:s.lid || 0, ch, g, b, t, h, hat, eyes, brows, mouth, open, arms, fan, cards, tmpE:new V3(), tmpU:new V3(), fc:[...FACE.calm], mood:'calm', moodT:0, base:'calm', ly:0, lp:0, ex:0, ey:0, sx:0, sy:0, sT:0, gz:null, gT:0, kick:0, kv:0, fw:0, bl:R()*4, pose:'', poseT:0, aim:new V3(), n:0, nv:0, fo:1, pick:-1, pl:null, talk:0, out:0, ph:R()*9 };
}

/* ---- realistic people (people.js): same interface as the simple figures above, which stay as the fallback ---- */
function realPerson(ch, proto) {
  const g = new Group(), b = new Group(), t = new Group(), h = new Group(), RR = RP.make(proto); g.add(b); b.add(RR.root); h.position.y = 1.5;
  const skel = RR.meshes.find(z => z.isSkinnedMesh).skeleton; for (const { a, m } of proto.parts) if (a) for (const sd of 'LR') { if (!a[sd]) continue; const o = new T3.SkinnedMesh(a[sd], m); o.frustumCulled = false; o.castShadow = false; o.visible = false; RR.root.add(o); o.bind(skel, new T3.Matrix4()); (RR.own ??= []).push(o); }
  const arm = x => ({ x, h:new V3(x*.3, 1.08, .62), to:new V3(x*.3, 1.08, .62), f:new V3(0, 0, 1), ft:new V3(0, 0, 1), u:new V3(0, 1, 0), ut:new V3(0, 1, 0), c:.3, ct:.3, th:.3, tht:.3, tap:0 });
  const fan = new Group(); fan.position.set(0, 1.27, .69); fan.rotation.x = -.3; g.add(fan); const cards = Array.from({ length:7 }, () => { const c = new Mesh(cardG, backM); c.castShadow = true; fan.add(c); return c; });
  const an = spec[ch].head != null ? simplePerson(ch) : null; if (an) { const q = an.h, hp0 = RR.J[RR.I.head]; q.position.set(0, 1.52 - hp0.y, .02 - hp0.z); q.scale.setScalar(.80); RR.head.add(q); const nk = put(b, C1, M(spec[ch].skin, { roughness:.8 }), 0, 1.47, .0, [.092, .24, .092]); RR.meshes.push(nk); q.traverse(o => { if (o.isMesh) o.castShadow = true; }); RR.meshes.push(q); }
  return { R:RR, an, ...(an ? { mouth:an.mouth, open:an.open, lid:an.lid } : {}), pads:[], mz:an ? an.mz : 0, ch, g, b, t, h, hat:an ? an.hat : RR.hat, eyes:an ? an.eyes : [], brows:an ? an.brows : [], arms:[arm(-1), arm(1)], fan, cards, tmpE:new V3(), tmpU:new V3(), fc:[...FACE.calm], mood:'calm', moodT:0, base:'calm', ly:0, lp:0, ex:0, ey:0, sx:0, sy:0, sT:0, gz:null, gT:0, kick:0, kv:0, fw:0, bl:R()*4, pose:'', poseT:0, aim:new V3(), n:0, nv:0, fo:1, pick:-1, pl:null, talk:0, out:0, ph:R()*9 };
}
function fetchPerson(ch) { protos[ch] = null; const done = () => { for (let i = 0; i < 4; i++) { const q = seats[i], p = q?.p; if (!p || p.ch != ch || p.R || p.out) continue; q.g.remove(p.g); q.p = null; sit(i, ch); for (const k of ['n','nv','mood','moodT','base','fo','pick']) q.p[k] = p[k]; } if (me.ch === ch) { me.ch = -1; sleeves(ch); } api.onPeople?.(); }; RP.load(packOf(ch)).then(p => { protos[ch] = p; done(); if (api.isReady) for (const S of seats) if (S.p?.ch == ch) { warm(S.g); break; } }, () => { protos[ch] = false; }); }
// drive the bones from the same numbers the simple figures use
const pv1 = new V3(), pv2 = new V3(), pv3 = new V3(), pv4 = new V3();
function reachReal(q, a, at, turn) { pv2.copy(a.f).applyQuaternion(turn); pv3.copy(a.u).applyQuaternion(turn); pv4.set(a.x*(a.px ?? .75), -.75, -.42); RP.arm(q, a.x, at, pv2, pv3, pv4, a.c, a.th, a.tap, clock); }
const ease = (a, e) => { a.h.lerp(a.to, e); a.f.lerp(a.ft, e).normalize(); a.u.lerp(a.ut, e).normalize(); a.c += (a.ct - a.c)*e; a.th += (a.tht - a.th)*e; };
function moveReal(p, dt, k, free, t) {
  const q = p.R; RP.pose(q, { hunch:clamp(p.fw, -.2, .4)*.55, br:Math.sin(t*1.7)*.010, side:(p.lean || 0)*.5, tw:p.ly*.14 + (p.tw || 0), hp:p.h.rotation.x, hy:p.h.rotation.y, hz:p.h.rotation.z }); RP.chest(q);
  for (const a of p.arms) { ease(a, Math.min(1, dt*k)); pv1.copy(a.h); iq.identity(); if (!free) { iq.copy(p.b.quaternion).invert(); pv1.sub(p.b.position).applyQuaternion(iq); } reachReal(q, a, pv1, iq); }
}
function realFace(p, dt, t) {
  if (p.moodT > 0 && (p.moodT -= dt) <= 0) p.mood = p.base || 'calm'; const f = p.R.infl, I = RP.MI, fast = p.mood == 'shock' || p.mood == 'scared';
  for (const m of RP.MOODS) { if (m == 'blink' || m == 'talk') continue; const w = p.mood == m ? (m == 'happy' && p.moodT > 0 ? .82 + .18*Math.sin(t*9) : 1) : 0; f[I[m]] += (w - f[I[m]])*Math.min(1, dt*(fast ? 13 : 6)); if (f[I[m]] < .012 && !w) f[I[m]] = 0; }
  p.bl -= dt; if (p.bl < -.12) p.bl = p.mood == 'nervous' ? .5 + R()*1.2 : 1.8 + R()*4; f[I.blink] += ((p.bl < 0 ? 1 : 0) - f[I.blink])*Math.min(1, dt*32); const tk = p.talk*(.55 + .45*Math.sin(t*23)*Math.sin(t*7.7 + 1)); f[I.talk] += (Math.max(0, tk) - f[I.talk])*Math.min(1, dt*24); p.talk = Math.max(0, p.talk - dt*5);
  const open = f[I.talk] + f[I.angry] + f[I.scared] + f[I.shock] + f[I.happy] + f[I.relief] > .04, own = p.ownV; for (const m of p.R.mouth) m.visible = open && !own; for (const e of p.R.eyes) e.rotation.set(clamp(p.ey, -.32, .38), clamp(p.ex, -.55, .55), 0);
}

/* ---- seats and chairs ---- */
// neighbours sit slightly further round the table than 90 degrees, so a tall phone screen shows them
let eye = 0; const angOf = i => -(eye + (i - eye + 4) % 4)*PI/2 + [0, -.24, 0, .24][(i - eye + 4) % 4], seatPos = (i, y=0, r=SEAT) => new V3(Math.sin(angOf(i))*r, y, Math.cos(angOf(i))*r);
const chairW = M('#54240f', { roughness:.38 }), velvet = M('#7d1c2c', { roughness:.88, envMapIntensity:.3 });
function chair() { const c = new Group(); for (const x of [-1, 1]) { put(c, new Cyl(.028, .02, .5, 10), chairW, x*.27, .25, .25).rotation.set(.06, 0, x*.05); put(c, new Cyl(.03, .022, .52, 10), chairW, x*.25, .25, -.27).rotation.set(-.12, 0, x*.05); put(c, C1, chairW, x*.265, .82, -.335, [.024, .66, .024]).rotation.set(-.11, 0, -x*.04); put(c, S1, gold, x*.278, 1.165, -.372, .034); put(c, C1, chairW, x*.26, .2, 0, [.014, .5, .014]).rotation.x = PI/2; }
  put(c, B1, chairW, 0, .485, 0, [.62, .055, .6]); put(c, new Cyl(.3, .32, .09, 26), velvet, 0, .55, 0, [1.02, 1, .96]); put(c, S1, velvet, 0, .585, 0, [.3, .045, .285]); put(c, new Tor(.31, .012, 6, 30), gold, 0, .518, 0, [1.02, .96, 1]).rotation.x = PI/2;
  const bk = put(c, S1, velvet, 0, .9, -.34, [.245, .27, .055]); bk.rotation.x = -.11; const fr = put(c, new Tor(.255, .024, 8, 30), chairW, 0, .9, -.345, [1, 1.1, 1]); fr.rotation.x = -.11; put(c, S1, chairW, 0, 1.19, -.375, [.12, .05, .03]); put(c, S1, gold, 0, 1.195, -.35, [.035, .025, .02]);
  for (const [x, y] of [[0,.98],[-.11,.9],[.11,.9],[0,.82]]) put(c, S1, gold, x, y, -.292 - (y - .9)*.11, .011); bake(c); return c; }
const seats = [0, 1, 2, 3].map(i => { const g = new Group(); g.position.copy(seatPos(i)); g.rotation.y = angOf(i) + PI; sc.add(g); const c = chair(); g.add(c); return { g, chair:c, p:null }; });
const sit = (i, ch) => { const s = seats[i]; if (s.p?.ch === ch) return; if (s.p) s.g.remove(s.p.g); s.p = person(ch); s.g.add(s.p.g); };
seats.forEach(s => { s.gun = revolver(); });
const place = v => { eye = v; seats.forEach((q, i) => { q.g.position.copy(seatPos(i)); q.g.rotation.y = angOf(i) + PI; }); };

/* ---- table cards ---- */
const pile = []; const pileG = new Group(); sc.add(pileG); const say = k => api.onSound?.(k);
const gauss = () => (R() + R() + R() - 1.5)*.9;
function toPile(i, n) { const a = angOf(i), p = seats[i].p, mine = i == st.vp && st.me && st.ph == 'play' && !orbit, from = mine || !p || p.out ? cam.localToWorld(new V3(.06, -.34, -.95)) : new V3(), ox = gauss()*.07, oz = gauss()*.07, tw = gauss()*.45, held = [];
  for (let k = 0; k < n; k++) { const m = new Mesh(cardG, backM); m.castShadow = true; m.receiveShadow = true; m.scale.setScalar(1.35); m.position.copy(from); m.visible = false; pileG.add(m);
    const u = k - (n - 1)/2, c = { m, s:from.clone(), to:new V3(ox + Math.cos(a)*u*.06 + gauss()*.02, TOP + .012 + pile.length*.0062, oz - Math.sin(a)*u*.06 + gauss()*.02), rz:a + tw - u*.16, sp:(R() < .5 ? -1 : 1)*(2.2 + R()*1.6), tilt:.5 + R()*.4, t:-.12 - k*.11, held:from.lengthSq() ? 0 : 1, u, a }; pile.push(c); held.push(c); }
  lastPlay = { i, t:0 }; if (!mine && p && !p.out) { p.pl = { t:0, c:held }; } }
function clearPile() { for (const c of pile) pileG.remove(c.m); pile.length = 0; }
function movePile(dt) { for (const c of pile) { if (c.d || c.held) continue; c.t += dt; if (c.t < 0) continue; c.m.visible = true;
    if (c.slide) { const u = Math.min(1, c.t/.42), e = 1 - (1 - u)**3, y = Math.min(1, c.t/.11); c.m.position.lerpVectors(c.s, c.to, e); c.m.position.y = c.s.y + (c.to.y - c.s.y)*y*y; c.m.rotation.set(-PI/2 + (1 - y)*c.r0, 0, c.z0 + (c.rz - c.z0)*e); if (y >= 1 && !c.hit) { c.hit = 1; say('place'); } c.d = u >= 1; }
    else { const u = Math.min(1, c.t/.55), e = 1 - (1 - u)**2.4; c.m.position.lerpVectors(c.s, c.to, e); c.m.position.y = c.s.y + (c.to.y - c.s.y)*u*u + Math.sin(u*PI)*.13; c.m.rotation.set(-PI/2 + (1 - e)*c.tilt, 0, c.rz + (1 - e)*c.sp); if (u > .86 && !c.hit) { c.hit = 1; say('place'); } c.d = u >= 1; } } }

/* ---- dealing: cards fly from the deck, land in front of each player, and are picked up ---- */
const D = { on:false, t:0, c:[], g:new Group(), end:[] }; sc.add(D.g); const deck = put(sc, cardG, backM, 0, TOP + .06, 0, [1.35, 1.35, 22]); deck.rotation.x = -PI/2; deck.visible = false;
function stopDeal() { for (const c of D.c) D.g.remove(c.m); D.c.length = 0; D.on = false; deck.visible = false; seats.forEach(s => { if (s.p) { s.p.nv = s.p.n; s.p.pick = -1; s.p.fo = 1; } }); }
function dealOut(list) { stopDeal(); D.on = true; D.t = 0; D.end = []; deck.visible = true; D.n = list.length*7; say('shuffle'); let j = 0; for (let k = 0; k < 7; k++) for (const i of list) { const m = new Mesh(cardG, backM); m.castShadow = true; m.scale.setScalar(1.35); m.visible = false; D.g.add(m); const at = seats[i].g.localToWorld(new V3(gauss()*.05, TOP + .014 + k*.006, .83 + gauss()*.03)); D.c.push({ m, i, at, d:.45 + j*.05, rz:angOf(i) + gauss()*.4, sp:3 + R()*3 }); D.end[i] = .45 + j*.05 + .45; j++; }
  list.forEach(i => { const p = seats[i].p; p.nv = 0; p.pick = -1; p.fo = 0; }); }
function moveDeal(dt) { if (!D.on) return; D.t += dt; let gone = 0; for (const c of D.c) { const u = (D.t - c.d)/.36; if (u < 0) continue; gone++; if (c.up) continue; c.m.visible = true; const v = Math.min(1, u), e = 1 - (1 - v)**2.2; c.m.position.set(c.at.x*e, TOP + .1 + (c.at.y - TOP - .1)*v + Math.sin(v*PI)*.07, c.at.z*e); c.m.rotation.set(-PI/2, 0, c.rz + (1 - e)*c.sp); if (v >= 1 && !c.hit) { c.hit = 1; if (R() < .6) say('slide'); } }
  deck.visible = gone < D.n; deck.scale.z = Math.max(1, 22*(1 - gone/D.n)); deck.position.y = TOP + .004 + deck.scale.z*.0024;
  let left = 0; D.end.forEach((t, i) => { const p = seats[i].p; if (D.t < t) { left++; return; } if (p.pick < 0 && p.fo < 1 && p.nv == 0) p.pick = 0; if (p.pick >= 0) { left++; p.pick += dt; if (p.pick > .34 && p.nv == 0) { p.nv = p.n; for (const c of D.c) if (c.i == i) { c.up = 1; c.m.visible = false; } if (R() < .7) say('fan'); } if (p.pick > .34) p.fo = Math.min(1, (p.pick - .34)/.45); if (p.pick > .85) { p.pick = -1; p.fo = 1; } } });
  if (!left) stopDeal(); }

/* ---- card faces (drawn by game.js) ---- */
const faceM = {}; const planeG = new T3.PlaneGeometry(1, 1.4);
const backFlat = new T3.MeshBasicMaterial({ map:backM.map, fog:false, toneMapped:false, color:new T3.Color(.82, .82, .82) });
function face(k, c) { const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (faceM[k]) { faceM[k].map = t; faceM[k].needsUpdate = true; } else faceM[k] = new T3.MeshBasicMaterial({ map:t, transparent:true, alphaTest:.4, fog:false, toneMapped:false }); }
const haloG = (() => { const s = new T3.Shape(), w = .55, h = .75, q = .12; s.moveTo(-w + q, -h); s.lineTo(w - q, -h); s.quadraticCurveTo(w, -h, w, -h + q); s.lineTo(w, h - q); s.quadraticCurveTo(w, h, w - q, h); s.lineTo(-w + q, h); s.quadraticCurveTo(-w, h, -w, h - q); s.lineTo(-w, -h + q); s.quadraticCurveTo(-w, -h, -w + q, -h); return new T3.ShapeGeometry(s, 5); })();
const halo = c => new T3.MeshBasicMaterial({ color:L(c), fog:false, toneMapped:false }), redH = halo('#ff4030'), greenH = halo('#38d088');

/* ---- reveal: the last cards slide out of the pile and are turned over one by one on the felt ---- */
const REV0 = 1.35, rev = { g:new Group(), c:[], t:0, on:false, end:0, yaw:0, done:false }; sc.add(rev.g);
function openCards(cards, marks, yaw) { closeCards(); rev.on = true; rev.t = 0; rev.done = false; rev.yaw = yaw; rev.end = REV0 + .55 + cards.length*.55 + .15; const last = pile.slice(-cards.length); rev.last = last;
  [...cards].forEach((k, i) => { const g = new Group(), f = new Mesh(planeG, faceM[k] || backFlat), b = new Mesh(planeG, backFlat), h = new Mesh(haloG, marks[i] ? greenH : redH); b.rotation.y = PI; b.position.z = -.012; h.position.z = -.006; h.visible = false; g.add(f, b, h); g.visible = false; rev.g.add(g); const l = last[i]; rev.c.push({ g, h, from:l ? l.to.clone() : new V3(0, TOP + .02, 0), rz:l ? l.rz : 0 }); }); }
function closeCards() { for (const c of rev.c) rev.g.remove(c.g); rev.c.length = 0; rev.on = false; }
const rq = new T3.Quaternion(), rqx = new T3.Quaternion().setFromAxisAngle(new V3(1, 0, 0), -PI/2), rqy = new T3.Quaternion(), rp = new V3();
function moveCards(dt) { if (!rev.on) return; rev.t += dt; const n = rev.c.length, s = Math.sin(rev.yaw), c0 = Math.cos(rev.yaw); if (rev.t < REV0) return; if (rev.last) { rev.last.forEach(c => c.m.visible = false); rev.last = null; say('slide'); }
  rev.c.forEach((c, i) => { const u = clamp((rev.t - REV0 - i*.06)/.4, 0, 1), e = u*u*(3 - 2*u), fl0 = clamp((rev.t - REV0 - .55 - i*.55)/.4, 0, 1), fl = fl0*fl0*(3 - 2*fl0), o = (i - (n - 1)/2)*.27; c.g.visible = true; if (fl0 > 0 && !c.snd) { c.snd = 1; say('flip'); }
    rp.set(s*.17 + c0*o, TOP + .03 + Math.max(0, pile.length - n)*.0062, c0*.17 - s*o); c.g.position.lerpVectors(c.from, rp, e); c.g.position.y += Math.sin(fl*PI)*.17; let d = (rev.yaw - c.rz) % PI; if (d > PI/2) d -= PI; if (d < -PI/2) d += PI;
    rq.setFromAxisAngle(UP, rev.yaw - d*(1 - e)).multiply(rqx).multiply(rqy.setFromAxisAngle(UP, PI*(1 - fl))); c.g.quaternion.copy(rq); c.g.scale.setScalar(.2 + e*.04); c.h.visible = fl > .92; });
  if (!rev.done && rev.t > rev.end) { rev.done = true; const m = (i, k, t) => { const p = seats[i].p; if (p && !p.out) { p.mood = k; p.moodT = t; } }; for (let i = 0; i < 4; i++) m(i, 'happy', 2.4); if (st.lie) { m(st.acc, 'scared', 5); m(st.by, 'smug', 5); } else { m(st.acc, 'smug', 5); m(st.by, 'shock', 5); } say('laugh'); } }

/* ---- my own hands, holding my cards in front of the camera ---- */
const vm = new Group(); cam.add(vm); const fanG = new Group(); vm.add(fanG); const armsG = new Group(); vm.add(armsG);
const me = { key:'', cards:'', see:false, sel:[], show:false, up:false, y:-1, ch:-1, reach:0, list:[] };
const handL = new T3.PointLight('#ffe0b8', .75, 2.4, 1.2); handL.position.set(.2, .35, .1); cam.add(handL);
function realSleeves(P) { me.arms = [1, -1].map(x => { const q = { b:new Group(), R:RP.make(P, x > 0 ? 'L' : 'R') }; q.b.add(q.R.root); q.R.root.rotation.y = PI; armsG.add(q.b); q.b.scale.setScalar(.88); q.R.cq = new T3.Quaternion(); q.R.cp = q.R.J[q.R.I.chest].clone(); q.a = { x, px:x > 0 ? .5 : 1, h:new V3(0, -.6, 0), to:new V3(), f:new V3(0, 1, 0), ft:new V3(), u:new V3(0, 0, -1), ut:new V3(), c:.3, ct:.3, th:.3, tht:.3, tap:0 }; const S = q.R.arms[x].S, sh = x > 0 ? [-.30, -.92, .42] : [.42, -.95, .42]; q.R.root.position.set(sh[0] + S.x, sh[1] - S.y, sh[2] + S.z); q.R.root.traverse(o => o.layers.set(1)); return q; }); }
const flipY = new T3.Quaternion().setFromAxisAngle(new V3(0, 1, 0), PI);
function ownArm(q, a, dt, k) { if (!q.R) return solveArm(q, a, dt, k, true); ease(a, Math.min(1, dt*k)); pv1.copy(a.h).sub(q.R.root.position).applyQuaternion(flipY); reachReal(q.R, a, pv1, flipY); }
function sleeves(ch) { if (me.ch === ch) return; me.ch = ch; while (armsG.children.length) armsG.remove(armsG.children[0]); if (RP) { if (protos[ch] === undefined) fetchPerson(ch); if (protos[ch]) return realSleeves(protos[ch]); } const s = spec[ch], glv = s.hand && s.head == null, sk = s.hand ? M(s.hand, { roughness:glv ? .4 : .8 }) : M(s.skin, { roughness:.6 }), top = s.top;
  me.arms = [1, -1].map(x => { const q = { b:new Group(), tmpE:new V3(), tmpU:new V3() }; armsG.add(q.b); const a = makeArm(q.b, x, top, sk, glv); a.m.castShadow = false; q.a = a; return q; });
  me.arms[0].b.scale.setScalar(.8); me.arms[1].b.scale.setScalar(.8); me.arms[0].a.sh.set(-.12, -.95, .5); me.arms[1].a.sh.set(.42, -.95, .45); me.arms[0].a.px = -1; me.arms[1].a.px = 1; }
function hand(o) { sleeves(o.ch); Object.assign(me, o); const k = o.cards + o.see; if (k != me.key) { me.key = k; const old = me.list; me.list = [...o.cards].map((c, i) => { const g = new Group(), f = new Mesh(planeG, o.see && faceM[c] || backFlat), h = new Mesh(haloG, redH); f.userData.i = i; h.position.z = -.004; g.add(f, h); g.userData = { c, i, lift:0 }; if (old[i]) { g.position.copy(old[i].position); g.rotation.copy(old[i].rotation); } else g.position.set(0, -.3, 0); return g; }); old.forEach(g => fanG.remove(g)); me.list.forEach(g => fanG.add(g)); } vm.traverse(o => o.layers.set(1)); }
function moveHand(dt) { const hh = Math.tan(cam.fov*PI/360), hw = hh*cam.aspect, vis = me.show && st.ph == 'play' && !orbit && !(D.on && D.end[st.vp]), to = vis ? (me.up ? 1 : 0) : -1; me.y += (to - me.y)*Math.min(1, dt*7); vm.visible = me.y > -.96; handL.visible = vm.visible; if (!vm.visible) return;
  const u = Math.max(0, me.y), low = Math.min(0, me.y), cw = Math.min(.235, hw*.52), n = me.list.length, stp = Math.min(cw*.62, n > 1 ? (hw*1.84 - cw)/(n - 1) : 9), sway = Math.sin(clock*1.3)*.004;
  vm.position.set(0, -hh + (.1 + u*.29)*(cw/.226) + low*.5 + sway, -1); vm.rotation.x = -.42*(1 - u); vm.scale.setScalar(.86 + u*.14);
  const k = Math.min(1, dt*12), fo = Math.min(1, 1 + me.y*1.05); me.list.forEach((g, i) => { const q = ((n - 1)/2 - i)*(.25 + .75*Math.max(0, fo)), d = g.userData, on = me.sel.includes(i); d.lift += ((on ? 1 : 0) - d.lift)*k; const a = -q*.062; g.scale.setScalar(cw); const x = q*stp - Math.sin(a)*d.lift*.07, y = -q*q*.0052 + Math.cos(a)*d.lift*.07; g.position.x += (x - g.position.x)*k; g.position.y += (y - g.position.y)*k; g.position.z = i*.0065; g.rotation.z += (a - g.rotation.z)*k; g.children[1].visible = on; });
  const s = cw/.226; armsG.scale.setScalar(s); me.reach = Math.max(0, me.reach - dt*1.5); const e = Math.sin(Math.min(1, me.reach)*PI), l = me.arms[0], r = me.arms[1];
  if (l.R) pose(l.a, ...MYH.p, MYH.f, MYH.u, MYH.c, MYH.th); else pose(l.a, .0, -.405, -.06, [.1, 1, -.12], [0, -.1, -1], .22, .95); ownArm(l, l.a, dt, 20);
  const pick = me.sel.length && !e ? 1 : 0; pose(r.a, .46 - e*.42 - pick*.02, -.62 + e*.52 + pick*.16, .12 - e*.5, [-.35, .75 - e*.4, -.5 - e*.6], [.3, .5, .6], .45 - e*.2, .4); ownArm(r, r.a, dt, 16); r.b.visible = e > 0 || pick || hw > .7; }
const ray = new T3.Raycaster(); ray.layers.set(1); const rv = new T3.Vector2();
function pick(x, y) { if (!vm.visible || me.y < -.4) return -1; rv.set(x/W*2 - 1, 1 - y/H*2); ray.setFromCamera(rv, cam); const h = ray.intersectObjects(me.list.map(g => g.children[0]), false)[0]; return h ? h.object.userData.i : -1; }

/* ---- thrown things and bits ---- */
const soleG = new Box(.13, .03, .34);
const items = {
  shoe() { const g = new Group(); put(g, soleG, '#d9812c'); put(g, new Tor(.075, .02, 8, 16, PI), '#35609a', 0, .01, .05, [.9, 1, 1.6]); put(g, B1, '#8a4a18', 0, -.02, -.12, [.12, .03, .1]); return g; },
  bottle() { const g = new Group(); put(g, bottleG, M('#3f9a6a', { roughness:.15, metalness:.1 }), 0, -.19, 0); put(g, new Cyl(.082, .082, .1, 14), '#fff1e3', 0, -.07, 0); return g; },
  tomato() { const g = new Group(); put(g, S1, M('#d8301f', { roughness:.35 }), 0, 0, 0, [.095, .085, .095]); put(g, new T3.ConeGeometry(.05, .03, 5), '#2d7a3d', 0, .08, 0); return g; }
};
const fly = [], bits = [];
function burst(p, color, n, sp=2, size=.03, life=.9, g=6, geo=B1) { for (let i = 0; i < n; i++) { const m = new Mesh(geo, M(color, { roughness:.3 })); m.position.copy(p); m.scale.setScalar(size*(.5 + R())); sc.add(m); bits.push({ m, v:new V3((R() - .5)*sp, R()*sp*.8, (R() - .5)*sp), l:life*(.6 + R()*.6), g }); } }
function smoke(p, n) { for (let i = 0; i < n; i++) { const m = new T3.Sprite(new T3.SpriteMaterial({ map:glowT, color:L('#d8cfd0'), transparent:true, opacity:.5, depthWrite:false })); m.position.copy(p); m.scale.setScalar(.14); sc.add(m); bits.push({ m, v:new V3((R() - .5)*.7, .3 + R()*.5, (R() - .5)*.7), l:1.4 + R(), g:0, s:1 }); } }
const frus = new T3.Frustum(), cull = new T3.Sphere(new V3(), 1.25), frM = new T3.Matrix4();
const headW = i => seats[i].g.localToWorld(new V3(0, 1.78, .05));

/* ---- camera: a small director that blends between shots ---- */
const look = { y:0, p:0 }; let W = 1, H = 1, st = { ph:'idle', vp:0, P:[] }, camMode = 0, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fpv = false, auto = 0, autoP = -.4, ay = 0, ap = -.4, roll = 0, orbit = false, spin = 0, shake = 0, shotT = -1, shotDone = true, clock = 0, slow = 0, phT = 0, lastPlay = null, dragT = 9, slowmo = 0, fallS = false;
const cp = new V3(0, 3, 5), ct = new V3(0, 1.2, 0), cv0 = new V3(), eyeP = new V3(), wp = new V3(), wt = new V3(), sp = new V3(), qp = new V3(), qt = new V3(); let snap = true, rate = 3;
const between = (p, q) => { let d = (angOf(q) - angOf(p)) % (PI*2); if (d > PI) d -= PI*2; if (d < -PI) d += PI*2; return { d, a:angOf(p) + d/2 + PI, far:Math.abs(d) > 2 }; };
const faceShot = (i, side, r=.9) => { const a = angOf(i) + side; wt.copy(seatPos(i, 1.73)); wp.set(wt.x - Math.sin(a)*r, 1.79, wt.z - Math.cos(a)*r); };
const turnTo = (i, k=1) => { let d = Math.atan2(seatPos(i).x - eyeP.x, seatPos(i).z - eyeP.z) - (angOf(st.vp) + PI); d %= PI*2; if (d > PI) d -= PI*2; if (d < -PI) d += PI*2; return d*k; };
function firstPerson(dt, wide) {
  const ph = st.ph, v = st.vp, a0 = angOf(v), me0 = seats[v].p; let fwd = 0, side = 0, up = 0; eyeP.copy(seatPos(v, 1.74, SEAT - .1)); ay = 0; ap = -.42;
  if (ph == 'shot' && st.bang && st.loser == v && (shotT < 0 || shotT > SD + .04)) { const k = clamp((shotT < 0 ? 9 : shotT - SD - .04)/.6, 0, 1), e = k*k; wp.copy(seatPos(v, 1.74 - e*1.35, SEAT - .1 + e*.75)); const yaw = a0 + PI, pt = -.05 + e*1.15; wt.set(wp.x + Math.sin(yaw)*Math.cos(pt)*3, wp.y + Math.sin(pt)*3, wp.z + Math.cos(yaw)*Math.cos(pt)*3); roll = e*.35; rate = 16; return; } // knocked off the chair
  if (ph == 'play') { if (D.on) ap = -.5; else if (me.up) ap = -.47; else if (st.turn != v && !calm) { if (lastPlay && lastPlay.i != v && lastPlay.t < 1.5) { ay = turnTo(lastPlay.i, .5); ap = -.44; } else { ay = turnTo(st.turn, .62); ap = -.33; } } }
  else if (ph == 'reveal') { const who = st.acc == v ? st.by : st.acc; if (phT < REV0 - .1) { ay = turnTo(who, .96); ap = -.17; } else if (rev.on && rev.t < rev.end + .35) { ap = -.62; fwd = .3; up = .06; } else { const w = st.loser == v ? st.sh : st.loser; ay = turnTo(w, .85); ap = -.2; } }
  else if (st.loser == v) { const see = ph == 'shoot' ? sm(PUSH + .1, HELD, PT) : 1; ay = turnTo(st.sh, .97)*see - .30*(1 - see); ap = -.55 + .40*see; } // my gun leaves me, then comes round to face me
  else if (st.sh == v) { const see = ph == 'shoot' ? sm(tAim() - .25, tAim() + .3, PT) : after() > .9 && after() < 1.7 ? .5 : 1, early = ph == 'shoot' && PT < PUSH; ay = turnTo(st.loser, .97)*(early ? 1 : see); ap = early ? -.25 : -.50 + .35*see; }
  else { ay = turnTo(ph == 'shoot' && PT < tAim() + 1 ? st.sh : st.loser, .92); ap = -.2; fwd = calm ? 0 : .30; up = .03; }
  if (wide && (ph == 'play' || ap < -.3 && (ph == 'shoot' || ph == 'shot'))) ap += .15; // a wide screen crops the faces otherwise
  const pen = ph == 'shoot' || ph == 'shot'; if (pen) { look.y = clamp(look.y, -.5, .5); look.p = clamp(look.p, -.2, .25); if (!drag) { const b = Math.min(1, dt*3.5); look.y -= look.y*b; look.p -= look.p*b; } } const free = pen || dragT >= 3 ? 1 : 0, k = Math.min(1, dt*(ph == 'play' ? 2.6 : 4.2)); auto += (ay - auto)*k*free; autoP += (ap - autoP)*k; if (free && !pen) { look.y -= look.y*Math.min(1, dt*1.6); look.p -= look.p*Math.min(1, dt*1.6); }
  roll += (side*.5 - roll)*Math.min(1, dt*8); const yaw = a0 + PI + auto - look.y, pt = clamp(autoP + look.p, -1.1, .5);
  wp.copy(eyeP); wp.x += Math.sin(a0 + PI)*fwd + Math.cos(a0)*side; wp.z += Math.cos(a0 + PI)*fwd - Math.sin(a0)*side; wp.y += up + Math.sin(clock*1.5)*.004;
  wt.set(wp.x + Math.sin(yaw)*Math.cos(pt)*3, wp.y + Math.sin(pt)*3, wp.z + Math.cos(yaw)*Math.cos(pt)*3); rate = cp.distanceTo(wp) > .6 ? 3.2 : 14;
}
function want(dt) {
  const ph = st.ph, wide = W/H > 1; phT += dt; dragT += dt; if (lastPlay) lastPlay.t += dt; rate = 2.8;
  const a0 = angOf(st.vp), r0 = wide ? 2.95 : 3.85; sp.set(Math.sin(a0)*r0, wide ? 2.2 : 2.4, Math.cos(a0)*r0);
  const alive = st.P[st.vp]?.alive || ph == 'shot' && st.bang && st.loser == st.vp && phT < 3.4; fpv = !!(st.me && camMode == 0 && alive && ph != 'idle' && ph != 'over'); if (fpv) return firstPerson(dt, wide); roll *= .9;
  if (ph == 'idle' || orbit && ph == 'play') { spin += dt*.16; const a = spin - look.y*2, r = Math.min(wide ? 4 : 4.7, PL[placeNow]?.orb || 9); wp.set(Math.sin(a)*r, 2.6 + look.p*2, Math.cos(a)*r); wt.set(0, ph == 'idle' ? (wide ? 1.2 : .55) : 1.15, 0); return; }
  if (ph == 'over') { const a = angOf(st.win) + PI + Math.sin(phT*.25)*.35 + .4 - look.y, r = 1.9 - Math.min(.5, phT*.06); wp.set(Math.sin(a)*r, 2.1 + look.p, Math.cos(a)*r); wt.copy(seatPos(st.win, 1.5, 1.5)); return; }
  if (ph == 'play') {
    const yaw = a0 + PI - look.y, pit = (wide ? -.33 : -.335) + look.p + (me.up ? -.05 : 0); wp.copy(sp); wt.set(wp.x + Math.sin(yaw)*Math.cos(pit)*3, wp.y + Math.sin(pit)*3, wp.z + Math.cos(yaw)*Math.cos(pit)*3); rate = cp.distanceTo(wp) > .35 ? 3 : 8;
    if (calm || me.up || dragT < 2.5 || D.on) return; let w = 0;
    if (lastPlay && lastPlay.i != st.vp && lastPlay.t < 1.5) { qp.copy(seatPos(st.vp, 1.95, wide ? 1.5 : 1.75)); qt.copy(seatPos(lastPlay.i, 1.12, .55)); w = .72; rate = 3.4; } // hand shot
    else if (st.turn != st.vp && !seats[st.turn].p?.out) { const s = [0, .3, .12, -.3][(st.turn - st.vp + 4) % 4], a = angOf(st.turn) + s; qt.copy(seatPos(st.turn, 1.62)); qp.set(qt.x - Math.sin(a)*1.7, 1.95, qt.z - Math.cos(a)*1.7); w = .42; rate = 1.7; } // lean in on whoever is thinking
    if (w) { wp.lerp(qp, w); wt.lerp(qt, w); } return; }
  const p = ph == 'reveal' ? st.by : st.sh, q = ph == 'reveal' ? st.acc : st.loser, { d, a, far } = between(p, q), mine = ph != 'reveal' && st.loser == st.vp && st.me;
  if (!calm) { if (ph == 'reveal' && phT < REV0 - .1) { faceShot(q, d > 0 ? .34 : -.34); rate = 3.8; return; }
    if (ph == 'reveal' && rev.on && rev.t < rev.end + .35) { const s = Math.sin(rev.yaw), c = Math.cos(rev.yaw), z = wide ? .85 : .95 + rev.c.length*.07; wt.set(s*.16, TOP, c*.16); wp.set(s*(.16 + z*.6), TOP + z, c*(.16 + z*.6)); rate = 3.6; return; }
    if (ph == 'shot' && !st.bang && phT > SD + .3 && phT < 3.2) { faceShot(q, d > 0 ? .4 : -.4, 1.05); rate = 3; return; } }
  const ly = mine ? 0 : look.y, b = a + Math.sin(phT*.35)*.09 - ly, push = ph == 'shoot' ? 1.06 - Math.min(.2, phT*.03) : 1, r = (far ? 4.1 : 2.65 + Math.max(0, Math.abs(d) - 1.57)*2.4)*(wide ? .8 : 1)*push; wp.set(Math.sin(b)*r, 2.05 - (ph == 'shoot' ? Math.min(.25, phT*.035) : 0) + (mine ? 0 : look.p), Math.cos(b)*r); wt.copy(seatPos(p, 1.4, 1)).add(seatPos(q, 1.4, 1)).multiplyScalar(.5); wt.y = 1.3;
}
const RES = touch ? [2.25, 2, 1.8, 1.6] : [2, 1.6, 1.3, 1]; let lvl = 0, lvT = 0, lvN = 0, lvWas = 0, lvFrom = 0, lvStop = false;
// every ~1.5 s: too slow -> fewer pixels; if two steps did not help (a 30 Hz screen, say) go back and leave it
function measure(raw) { lvT += raw; if (++lvN < 60 && lvT < 2) return; const ms = lvT/lvN*1000; lvT = lvN = 0; slow = +ms.toFixed(1); if (lvStop) return; if (lvWas && ms > lvWas*.93) { if (lvl < Math.min(lvFrom + 2, RES.length - 1)) lvl++; else { lvl = lvFrom; lvStop = true; } return size(); } lvWas = 0; if (ms > 21 && lvl < RES.length - 1) { lvWas = ms; lvFrom = lvl++; size(); } }
function size() { const sm = lvl > 1 ? 1024 : 2048; if (spot.shadow.mapSize.x != sm) { spot.shadow.mapSize.setScalar(sm); spot.shadow.map?.dispose(); spot.shadow.map = null; ren.shadowMap.needsUpdate = true; } const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; W = r.width; H = r.height; ren.setPixelRatio(Math.min(devicePixelRatio || 1, RES[lvl])); ren.setSize(W, H, false); cam.aspect = W/H; const hf = 62*PI/180; cam.fov = W/H > 1 ? 62 : Math.min(82, 2*Math.atan(Math.tan(hf/2)/cam.aspect)*180/PI); cam.updateProjectionMatrix(); }

/* ---- per-frame character animation ---- */
const local = new V3(), gp0 = new V3(), gp1 = new V3(), gt = new V3(), gd = new V3(), gq0 = new T3.Quaternion(), gq1 = new T3.Quaternion(), gq2 = new T3.Quaternion(), ge = new T3.Euler(), gm = new T3.Matrix4();
function showFace(p, dt, t) {
  if (p.R && !p.an) return realFace(p, dt, t);
  if (p.moodT > 0 && (p.moodT -= dt) <= 0) p.mood = p.base || 'calm';
  const f = FACE[p.mood] || FACE.calm; for (let k = 0; k < 9; k++) p.fc[k] += (f[k] - p.fc[k])*Math.min(1, dt*(p.mood == 'shock' ? 16 : 8));
  const [bl, br, hl, hr, sm, op, lu, ll, mx] = p.fc; p.bl -= dt; if (p.bl < -.13) p.bl = p.mood == 'nervous' ? .5 + R()*1.2 : 1.8 + R()*4; const shut = p.bl < 0 ? 1 : 0; p.bk = (p.bk || 0) + (shut - (p.bk || 0))*Math.min(1, dt*34);
  const up = Math.max(lu + p.lid*(1 - clamp(lu, 0, 1)) *(p.mood == 'shock' || p.mood == 'scared' ? 0 : 1) + p.ey*.35, p.bk*1.05), lo = Math.max(ll, p.bk*.5);
  for (const e of p.eyes) { e.ball.rotation.set(p.ey, p.ex, 0); e.up.rotation.x = -.98 + up*1.35; e.lo.rotation.x = .98 - lo*.85; }
  p.brows[0].rotation.z = -bl; p.brows[1].rotation.z = br; [hl, hr].forEach((v, k) => { v *= .55; p.brows[k].position.y = .385 + v; p.brows[k].position.z = .253 - Math.max(0, v)*.55; });
  const talk = p.talk*(.6 + .4*Math.sin(t*23)), o = Math.max(op*(p.mood == 'happy' ? .6 + .4*Math.sin(t*17) : 1), talk); p.mouth.scale.set(1 - Math.abs(mx)*.5, Math.abs(sm) < .08 ? .08 : sm, 1); p.mouth.position.set(mx*.06, .15 - (sm < 0 ? .03 : 0), .25 + p.mz); p.mouth.rotation.z = mx*(sm < 0 ? -1 : 1); const jaw = clamp(o, 0, 1.4), rnd = p.mood == 'shock'; p.open.visible = o > .06; p.mouth.visible = !p.open.visible; p.open.scale.set(rnd ? .034 : .048 + Math.max(0, sm)*.022, .008 + .034*jaw, .05); p.open.rotation.x = .28; p.open.position.set(mx*.04, .118 - jaw*.012, .232 + p.mz); p.talk = Math.max(0, p.talk - dt*5);
}
// where the eyes want to go; the eyes get there first and the head follows
function gaze(s, i, p, dt, t, look0) {
  let ty = 0, tp = .05; const see = j => { local.copy(seatPos(j, 1.72)); s.g.worldToLocal(local); return Math.atan2(local.x, local.z); };
  if (look0) { ty = -look0.y; tp = -look0.p*.8; }
  else { p.gT -= dt; if (p.gT < 0) { const mine = st.turn == i && st.ph == 'play', o = [0, 1, 2, 3].filter(j => j != i && seats[j].p && !seats[j].p.out); p.gT = .7 + R()*(mine ? 1.1 : 2.2); p.gz = mine ? (R() < .55 ? 'cards' : R() < .6 && lastPlay ? lastPlay.i : 'table') : R() < .62 ? st.turn : R() < .3 ? 'cards' : o[Math.floor(R()*o.length)]; }
    let at = p.gz; if (st.ph == 'reveal') at = rev.on && rev.t > REV0 && rev.t < rev.end ? 'table' : i == st.acc ? st.by : st.acc; else if (st.ph == 'shoot' || st.ph == 'shot') at = i == st.loser ? st.sh : st.loser; else if (st.ph == 'over') at = i == st.win ? null : st.win; else if (D.on) at = 'table'; if (at === i) at = 'cards';
    if (at == 'cards') tp = .5; else if (at == 'table') tp = .4; else if (at != null) ty = see(at); }
  p.sT -= dt; if (p.sT < 0) { const w = p.mood == 'nervous' ? .3 : .07; p.sT = p.mood == 'nervous' ? .12 + R()*.35 : .4 + R()*1.4; p.sx = (R() - .5)*w; p.sy = (R() - .5)*w*.6; }
  return [ty, tp];
}
function animate(s, i, dt) {
  const p = s.p; if (!p) return; const t = clock + p.ph, ph = st.ph, duel = ph == 'reveal' ? [st.by, st.acc] : ph == 'shoot' || ph == 'shot' ? [st.sh, st.loser] : null; // bystanders between the camera and the duel step out of the shot
  p.g.updateMatrixWorld(); const near = cp.distanceTo(a1.copy(s.g.position).setY(1.6));
  const own = i == st.vp && fpv && cp.distanceTo(eyeP) < 1.3; p.h.visible = p.t.visible = !own; for (const o of p.pads) o.visible = !own; if (p.R && p.ownV !== own) { p.ownV = own; for (const o of p.R.meshes) o.visible = !own; for (const o of p.R.eyes) o.visible = !own; p.hat.visible = !own; for (const o of p.R.own || []) o.visible = own; }
  p.hid = own ? ph == 'play' || p.out > 0 : fpv ? false : duel ? !duel.includes(i) && near < 3.2 || near < .75 : i == st.vp && st.me && ph == 'play' && !orbit && (p.hid || cp.distanceTo(sp) < 1.7);
  if (p.pl) movePlay(p, s, dt); else if (!D.on || !D.end[i]) p.nv = p.n;
  if (p.out > 0) { p.out += dt; const k = Math.min(1, p.out/.75), e = k*k; p.b.rotation.set(-1.75*e, 0, .15*e); p.b.position.set(0, .35*Math.sin(k*PI) - e*.35, -e*.9); s.chair.rotation.x = -1.5*e; s.chair.position.set(0, .3*e, -e*.35); p.b.visible = p.out < 1.6; p.mood = 'shock'; }
  if (p.R && !own) { cull.center.copy(s.g.position).setY(1.15); if (!frus.intersectsSphere(cull)) p.away = 1; else p.away = 0; } else p.away = 0;
  p.g.visible = !p.hid && !p.away && !(RP && !p.R && protos[p.ch] === null); s.chair.visible = !p.hid && !own; if (p.hid) return;
  const target = (ph == 'shoot' || ph == 'shot') && st.loser == i, perf = target && !p.out, gunner = (ph == 'shoot' || ph == 'shot') && st.sh == i && st.loser != i && !p.out, hd = perf || gunner ? null : Stage.heads[i] || (i == st.vp && st.me && (target || ph == 'over') ? look : null);
  let [ty, tp] = gaze(s, i, p, dt, t, hd), lean = 0; if (perf || gunner) { const g = (perf ? victimGaze : gunnerGaze)(p, i, s, t); ty = g[0]; tp = g[1]; lean = g[2]; }
  if (p.no > 0) { p.no -= dt; ty += Math.sin(p.no*8.5)*.3*Math.min(1, p.no*2); } p.lean = (p.lean || 0) + (lean - (p.lean || 0))*Math.min(1, dt*7);
  const hy = clamp(ty, -1.2, 1.2)*(hd ? 1 : .82), hp = clamp(tp, -.5, .5)*(tp > .3 ? .62 : 1); p.ly += (hy - p.ly)*Math.min(1, dt*(p.no > 0 ? 9 : 4.6)); p.lp += (hp - p.lp)*Math.min(1, dt*4.6); const ek = Math.min(1, dt*20); p.ex += (clamp(ty - p.ly, -.6, .6) + p.sx - p.ex)*ek; p.ey += (clamp(tp - p.lp, -.4, .5) + p.sy - p.ey)*ek;
  showFace(p, dt, t);
  p.kv += (-p.kick*90 - p.kv*9)*dt; p.kick += p.kv*dt; const laugh = p.mood == 'happy' && p.moodT > 0 ? Math.abs(Math.sin(t*11))*.014 : 0, shiver = p.mood == 'scared' ? Math.sin(t*38)*.012 : p.mood == 'nervous' ? Math.sin(t*31)*.004 : 0;
  p.h.rotation.set(p.lp + p.kick - laugh*4, p.ly + shiver, Math.sin(t*.9)*.03 - p.kick*.4 + p.lean*.5 + (p.mood == 'suspect' ? .13 : 0)); p.h.position.y = 1.5 + Math.sin(t*1.7)*.004;
  p.t.scale.set(1 + Math.sin(t*1.7)*.008, 1 + Math.sin(t*1.7)*.006, 1 + Math.sin(t*1.7)*.02);
  // body: leans into the table to play, jerks back when accused
  p.poseT -= dt; const ps = perf || gunner ? 'aim' : p.pl ? 'play' : p.pick >= 0 ? 'pick' : p.poseT > 0 ? p.pose : p.base == 'happy' ? 'cheer' : '', hold = p.nv > 0 && ph == 'play' && p.pick < 0;
  const fw = ps == 'play' && p.pl.t > .22 && p.pl.t < .85 ? .3 : ps == 'pick' ? .13 : ps == 'slam' ? .16 : ps == 'startle' ? -.16 : p.mood == 'suspect' ? .1 : p.mood == 'nervous' ? -.03 : perf ? victimLean() : gunner ? gunnerLean() : .035; p.fw += (fw - p.fw)*Math.min(1, dt*(ps == 'startle' ? 12 : 6));
  if (!p.out) { p.b.rotation.set((p.R ? p.fw*.55 : p.fw) + p.kick*.25 + Math.sin(t*1.7)*.004, 0, p.lean*.55); p.b.position.set(0, laugh, -Math.sin(p.fw)*.5); }
  // hands: arms[0] is the right hand, arms[1] holds the cards
  const lay = p.R ? .15 : .24, ty0 = p.R ? 1.092 : 1.078; const [r, l] = p.arms, tapping = p.mood == 'nervous' ? 15 : p.tap ? 8 : 0; if (R() < dt*.12) p.tap = !p.tap;
  pose(r, -.27, ty0, .6, [.3, -.1, 1], [0, 1, .1], lay, .2); r.tap = !ps ? tapping : 0; pose(l, .27, ty0, .6, [-.3, -.1, 1], [0, 1, .1], lay, .2);
  const study = hold && p.gz == 'cards' && ph == 'play'; p.ins = (p.ins || 0) + ((study ? 1 : 0) - (p.ins || 0))*Math.min(1, dt*3); if (hold) holdFan(p, l, t); // looking at his cards he lifts them a little
  let k = 7;
  if (ps == 'play') { const q = p.pl.t; if (q < .3) pose(r, -.24, 1.24, .60, [.72, .42, .42], [-.5, .45, .75], .3, .6); else if (q < .86) pose(r, -.05, 1.15, .92, [.08, -.20, 1], [0, 1, .20], .26, .62); k = 11; }
  if (ps == 'pick') { if (p.pick < .36) { pose(r, -.13, 1.075, .64, [.2, -.18, 1], [0, 1, .15], .5, .5); pose(l, .13, 1.075, .64, [-.2, -.18, 1], [0, 1, .15], .5, .5); } else { holdFan(p, l, t); pose(r, -.20, 1.17, .62, [.62, .55, .35], [-.45, .35, .8], .35, .5); } k = 10; }
  if (ps == 'slam') { p.poseT > .62 ? pose(r, -.3, 1.62, .35, [.1, .8, .6], [0, .2, -1], .1) : pose(r, -.12, 1.09, .8, [.05, -.05, 1], [0, 1, 0], .04); k = p.poseT > .62 ? 13 : 26; if (p.poseT < .5 && !p.hitT) { p.hitT = 1; shake = Math.max(shake, .05); say('slam'); } if (p.poseT < .06) { p.pose = 'point'; p.poseT = 2.4; } }
  if (ps == 'point') { local.copy(p.aim); s.g.worldToLocal(local); a2.copy(local).sub(a4.set(-.33, 1.24, .1)).normalize(); r.ft.copy(a2); r.to.copy(a4).addScaledVector(a2, .7); r.ut.set(0, 1, 0); r.ct = .95; r.tht = .8; k = 9; }
  if (ps == 'startle') { pose(r, -.4, 1.36, .5, [-.15, .8, .5], [0, .3, -1], .12); if (!hold) pose(l, .4, 1.36, .5, [.15, .8, .5], [0, .3, -1], .12); k = 14; }
  if (ps == 'up') { const y = own ? 1.2 : 1.62, z = own ? .5 : .26, x = own ? .42 : .42; pose(r, -x, y, z, [-.12, 1, .12], [0, 0, -1], .06, .1); pose(l, x, y, z, [.12, 1, .12], [0, 0, -1], .06, .1); } if (ps == 'cheer') { const y = 1.78 + Math.sin(t*9)*.07; pose(r, -.48, y, .12, [-.15, 1, 0], [0, 0, -1], .95); pose(l, .48, y, .12, [.15, 1, 0], [0, 0, -1], .95); }
  p.rec = Math.max(0, (p.rec || 0) - dt*3.2);
  let turn = 0; r.px = undefined;
  if (perf) k = victim(p, s, i, dt, own, r, l, t); else if (gunner) { k = shooter(p, s, i, dt, own, r, l, t); turn = s.turn || 0; r.px = .9; }
  if (ps == 'cover') { pose(l, .15, 1.60 + Math.sin(t*2)*.004, .30, [-.78, .60, -.10], [.15, .15, 1], .16, .3); k = 6; } // cannot watch
  p.tw = (p.tw || 0) + (turn - (p.tw || 0))*Math.min(1, dt*4);
  if (ps == 'throw') { p.poseT > .38 ? pose(r, -.46, 1.62, -.2, [0, .9, -.4], [0, -.4, -1], .55) : pose(r, -.16, 1.5, .62, [.1, .1, 1], [0, 1, 0], .1); k = 18; }
  if (p.out) { pose(r, -.6, 1.75, .3, [-.4, 1, .3], [0, 0, -1], .1); pose(l, .6, 1.75, .3, [.4, 1, .3], [0, 0, -1], .1); k = 14; }
  if (p.R) moveReal(p, dt, k, p.out > 0, t); else { solveArm(p, r, dt, k, p.out > 0); solveArm(p, l, dt, k, p.out > 0); }
  p.fan.visible = p.nv > 0 && ph != 'over' && !p.out && (ph == 'play' || ph == 'reveal'); if (p.fan.visible) placeFan(p, ph == 'play', dt); else p.hb = 0;
}
/* cards in the left hand: the fan is fixed to the hand bones, so the fingers always carry it.
   HOLD is the hand as seen from the fan (x along the fan, y up a card, z towards the others) */
const HOLD = { w:[.115, -.225, .050], f:[-.62, .78, .12], u:[.0, -.12, 1], c:.2, th:.75 }, MYH = { p:[-.06, -.31, -.045], f:[.55, .83, -.12], u:[0, -.15, -1], c:.1, th:.95 }, fq = new T3.Quaternion(), fq2 = new T3.Quaternion(), fv = new V3(), fv2 = new V3(), fx = new V3(), fy = new V3(), fz = new V3(), fm4 = new T3.Matrix4();
const frameOf = (q, f, u) => { fz.copy(f).normalize(); fy.copy(u).addScaledVector(fz, -u.dot(fz)).normalize(); fx.crossVectors(fy, fz); return q.setFromRotationMatrix(fm4.makeBasis(fx, fy, fz)); };
function holdFan(p, l, t) { const n = p.ins || 0; fq.setFromEuler(ge.set(-.34 - n*.16, .06, Math.sin(t*.7)*.012, 'XYZ')); l.to.set(.015, 1.275 + n*.045 + Math.sin(t*1.1)*.004, .67 - n*.05).add(fv.set(...HOLD.w).applyQuaternion(fq)); l.ft.set(...HOLD.f).normalize().applyQuaternion(fq); l.ut.set(...HOLD.u).normalize().applyQuaternion(fq); l.ct = HOLD.c; l.tht = HOLD.th; l.tap = 0; }
function placeFan(p, held, dt) { const l = p.arms[1], F = p.fan; p.hb = clamp((p.hb || 0) + (held ? 3.4 : -3)*dt, 0, 1);
  if (p.R) { p.g.updateWorldMatrix(true, false); p.b.updateMatrixWorld(true); p.g.worldToLocal(p.R.arms[1].hb.getWorldPosition(fv)); } else fv.copy(l.h);
  frameOf(fq, l.f, l.u).multiply(frameOf(fq2, fv2.set(...HOLD.f), a1.set(...HOLD.u)).invert()); fv.sub(fv2.set(...HOLD.w).applyQuaternion(fq)); const e = p.hb*p.hb*(3 - 2*p.hb);
  F.position.set(.1, TOP + .03, .86).lerp(fv, e); F.quaternion.setFromEuler(ge.set(PI/2, 0, 0, 'XYZ')).slerp(fq, e);
  const fo = .12 + p.fo*.88; p.cards.forEach((c, j) => { c.visible = j < p.nv; const u = (j - (p.nv - 1)/2)*fo*.115; c.position.set(Math.sin(u)*.31, (Math.cos(u) - 1)*.31, (j - (p.nv - 1)/2)*.0045); c.rotation.z = -u; }); }
// the right hand lifts the cards out of the fan, carries them over the felt and lets them slide
function movePlay(p, s, dt) { const q = p.pl; q.t += dt; if (q.t > .26) p.nv = p.n; const a = p.arms[0];
  if (q.t > .26 && q.c) { if (p.R) { p.b.updateMatrixWorld(true); p.g.worldToLocal(p.R.arms[-1].hb.getWorldPosition(local)); } else local.copy(a.h); local.addScaledVector(a.f, .275).addScaledVector(a.u, -.052); s.g.localToWorld(local); /* pinched: thumb under, fingers over */ const u = clamp((q.t - .26)/.45, 0, 1); for (const c of q.c) { c.m.visible = true; c.m.position.copy(local); c.m.position.x += Math.cos(c.a)*c.u*.05; c.m.position.z -= Math.sin(c.a)*c.u*.05; c.m.position.y += c.u*.004; c.r0 = (1 - u)*1.1 + .1; c.z0 = c.a - c.u*.12; c.m.rotation.set(-PI/2 + c.r0, 0, c.z0); }
    if (q.t > .8 || p.hid) { for (const c of q.c) { c.held = 0; c.slide = 1; c.s = c.m.position.clone(); c.t = -(c.u + 1)*.03; } q.c = null; say('slide'); } }
  if (q.t > 1.15) p.pl = null; }

/* ---- the bartender polishes glasses in the background ---- */
let barman = person(BAR); barman.g.position.set(-1.1, .3, -5.62); barman.fan.visible = false; sc.add(barman.g); const mug = new Group(); put(mug, new Cyl(.06, .05, .15, 16), glassM); barman.g.add(mug); const rag = flat(put(barman.g, S1, '#f3e6d2', 0, 0, 0, [.055, .04, .05]));
function moveBarman(dt) { if (placeNow != 'bar') { barman.g.visible = false; return; } if (RP && protos[BAR] === undefined) fetchPerson(BAR); if (barman.R) barman.g.visible = true; if (RP && !barman.R) { barman.g.visible = protos[BAR] === false; if (protos[BAR] === null) return; if (protos[BAR]) { const o = barman; sc.remove(o.g); barman = realPerson(BAR, protos[BAR]); barman.g.position.copy(o.g.position); barman.g.position.y = .42; barman.fan.visible = false; barman.g.traverse(o => { o.castShadow = false; }); sc.add(barman.g); barman.g.add(mug, rag); } } const p = barman, t = clock; p.g.position.x = -1.1 + Math.sin(t*.11)*1.6; p.g.rotation.y = Math.cos(t*.11)*.25; showFace(p, dt, t); const at = Math.sin(t*.23) > .1 ? .42 : -.02; p.lp += (at - p.lp)*dt*2; p.ly += (Math.sin(t*.17)*.5 - p.ly)*dt*2; p.h.rotation.set(p.lp, p.ly, 0); p.ey = p.lp*.3; if (st.ph == 'shot' && st.bang && phT < 2) { p.mood = 'shock'; p.moodT = 1; }
  const [r, l] = p.arms; pose(l, .12, 1.12, .5, [-.4, .75, .3], [.6, .2, .7], .45, .6); const c = Math.sin(t*6), d = Math.cos(t*6); pose(r, -.1 + c*.035, 1.27 + d*.03, .5, [.75, .1, .45], [0, 1, -.2], .45, .5); if (p.R) moveReal(p, dt, 11, false, t); else { solveArm(p, r, dt, 12); solveArm(p, l, dt, 10); } mug.position.set(.04, 1.26, .56); mug.rotation.set(.35, t*1.2, .25); rag.position.set(.02 + c*.03, 1.31 + d*.025, .57); }

/* ---- haze, dust and a cigar left burning ---- */
const haze = Array.from({ length:3 }, (_, i) => { const m = new T3.Sprite(new T3.SpriteMaterial({ map:glowT, color:L('#c8a48c'), transparent:true, opacity:.05, depthWrite:false, fog:false })); m.scale.set(4.2, 2.2, 1); m.userData = { a:i*.7, y:1.9 + (i % 4)*.5, r:1.6 + (i % 3)*1.3 }; sc.add(m); return m; });
const dustG = new T3.BufferGeometry(), dustP = new Float32Array(90*3), dustV = new Float32Array(90*3); for (let i = 0; i < 90; i++) { const a = R()*7, r = Math.sqrt(R())*1.7; dustP.set([Math.cos(a)*r, 1.1 + R()*1.9, Math.sin(a)*r], i*3); } dustG.setAttribute('position', new T3.BufferAttribute(dustV, 3)); const dust = new T3.Points(dustG, new T3.PointsMaterial({ map:glowT, color:L('#ffdca8'), size:.017, transparent:true, opacity:.5, depthWrite:false, blending:T3.AdditiveBlending, fog:false })); sc.add(dust);
const ash = new Group(); ash.position.set(Math.sin(-.52)*.55, TOP + .006, Math.cos(-.52)*.55); sc.add(ash);
{ // heavy smoked glass; every edge is doubled so the light breaks on it instead of smearing across
  const e = 1e-4, pts = [[0,.012],[.050,.012],[.050 + e,.0121],[.064,.030],[.066,.033],[.066 + e,.0331],[.078,.033],[.078 + e,.0329],[.080,.030],[.074,.002],[.072,0],[.072 - e,0],[0,0]], ag = new Mesh(lathe(pts, 40), M('#1d3a40', { roughness:.34, metalness:0, envMapIntensity:.55 })); ag.castShadow = ag.receiveShadow = true; ash.add(ag);
  const bed = put(ash, new Cyl(.046, .046, .003, 24), M('#5b5551', { roughness:1, envMapIntensity:.1 }), 0, .0125, 0); bed.castShadow = false; bed.receiveShadow = true;
  const cig = new Group(); cig.position.set(.012, .031, .006); cig.rotation.set(0, .5, .30); ash.add(cig); const band = (x, l, r, m) => { const c = put(cig, C1, m, x, 0, 0, [r, l, r]); c.rotation.z = PI/2; return c; };
  band(.028, .098, .0088, M('#5a341c', { roughness:.85, envMapIntensity:.2 })); band(.046, .012, .0091, M('#b8892f', { roughness:.5, metalness:.3 })); band(-.0235, .004, .0086, bas('#ff5a1e', 1.25)); band(-.031, .012, .0080, M('#8d8781', { roughness:1, envMapIntensity:.1 })); }
const wisp = Array.from({ length:12 }, (_, i) => { const m = new T3.Sprite(new T3.SpriteMaterial({ map:glowT, color:L('#e8dcd4'), transparent:true, opacity:0, depthWrite:false, fog:false })); m.userData.k = i/12; ash.add(m); return m; });
function moveAir(dt) { if (mist.visible) for (const m of mist.children) { const u = m.userData, a = u.a + clock*.012; m.position.x = Math.sin(a)*u.d; m.position.z = Math.cos(a)*u.d; } for (const m of haze) { const u = m.userData, a = u.a + clock*.045; m.position.set(Math.sin(a)*u.r, u.y + Math.sin(clock*.2 + u.a)*.2, Math.cos(a*1.1)*u.r); m.material.opacity = .018 + Math.sin(clock*.3 + u.a*3)*.008; }
  for (let i = 0; i < 90; i++) { dustP[i*3] += Math.sin(clock*.4 + i)*dt*.03; dustP[i*3 + 1] += Math.sin(clock*.25 + i*2)*dt*.025; dustP[i*3 + 2] += Math.cos(clock*.33 + i)*dt*.03; const near = Math.hypot(dustP[i*3] - cp.x, dustP[i*3 + 1] - cp.y, dustP[i*3 + 2] - cp.z) < 1.1; dustV[i*3] = dustP[i*3]; dustV[i*3 + 1] = near ? -9 : dustP[i*3 + 1]; dustV[i*3 + 2] = dustP[i*3 + 2]; } dustG.attributes.position.needsUpdate = true;
  for (const m of wisp) { const k = (m.userData.k + clock*.11) % 1; m.position.set(-.020 + Math.sin(k*7 + clock*.8)*.05*k, .035 + k*.75, Math.cos(k*5 + clock*.6)*.04*k); m.scale.setScalar(.03 + k*.16); m.material.opacity = .22*Math.sin(Math.min(1, k*4)*PI/2)*(1 - k); } }
let last = 0, on = true;
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden || !on || window.menuOn && api.isReady && !api._hold) return; // the menu covers the whole screen: no need to draw behind it
  const raw = (now - last)/1000, dt = Math.min(.05, raw || .016); last = now;
  if (roomDone && api.isReady && raw < .4) measure(raw);
  if (!api._hold) step(dt); draw3(); api.onFrame?.();
}
let lit = false;
function draw3() { if (!lit) { lit = true; sc.traverse(o => { if (o.isLight) o.layers.enable(1); }); } cam.layers.set(0); ren.autoClear = true; ren.shadowMap.needsUpdate = true; ren.toneMappingExposure = 1.25*(1 - dark*.8); ren.render(sc, cam); ren.toneMappingExposure = 1.25;
  if (vm.visible) { const bg = sc.background; sc.background = null; ren.autoClear = false; ren.clearDepth(); cam.layers.set(1); ren.render(sc, cam); cam.layers.set(0); sc.background = bg; ren.autoClear = true; } }
/* ---- the gun sits in the hand: it takes its place and direction from the real hand bones ---- */
const GRAB = .42, GUN_Y = .058, GRIP = new V3(.052, GUN_Y, .205), gx = new V3(), gy = new V3(), gz = new V3();
const gunRest = (S, v, q) => { S.g.localToWorld(v.set(-.43, TOP + .035, 1.0)); return q.setFromEuler(ge.set(0, S.g.rotation.y + 1.32, PI/2, 'YXZ')); };
// the palm comes down on the grip
function gripAt(r) { r.to.set(-.50, TOP + .125, .80); r.ft.set(-.05, -.42, 1).normalize(); r.ut.set(-.1, 1, .4).normalize(); r.ct = .5; r.tht = .5; r.tap = 0; }
/* the penalty. The caught player pushes his own revolver over the felt to the one who caught him (or whom he wrongly accused);
   that one picks it up, sends the drum round if it is the gun's first time, takes aim, waits, and pulls.
   PT runs from the start of the scene; the result is known SD seconds after the pull */
const PUSH = .45, CATCH = 1.10, HELD = 1.28, sm = (a, b, x) => { x = clamp((x - a)/(b - a), 0, 1); return x*x*(3 - 2*x); };
let PT = 0, first = true; const tAim = () => first ? 2.75 : 1.62, SPIN = HELD + .52;
const after = () => st.ph == 'shot' ? (shotT < 0 ? 9 : shotT - SD) : -1; // seconds since the result was known
const yawTo = (s, j) => { local.copy(seatPos(j, 1.6)); s.g.worldToLocal(local); return Math.atan2(local.x, local.z); };
// between the eyes of the caught player, wherever that head moves; for my own seat it is the camera
function aimPoint(i, v) { const q = seats[i].p; if (i == st.vp && fpv) return v.copy(cp).setY(cp.y - .05); if (!q) return v.copy(seatPos(i, 1.7)); if (q.R) { q.R.head.getWorldPosition(v); v.y += .08; } else { q.h.getWorldPosition(v); v.y += .27; } return v; }
const gunFrame = (q, f, u) => { gz.copy(f).normalize(); gx.copy(u).negate(); gy.crossVectors(gz, gx).normalize(); gx.crossVectors(gy, gz); return q.setFromRotationMatrix(gm.makeBasis(gx, gy, gz)); };
const gunIn = r => gd.copy(GRIP).applyQuaternion(gunFrame(gq2, r.ft, r.ut)).add(r.to); // where the gun's middle will be for this hand
const flat90 = r => r.ut.set(-r.ft.z, 0, r.ft.x).normalize();
function victimGaze(p, i, s, t) { const a = after(), y = yawTo(s, st.sh);
  if (st.ph == 'shoot') { if (PT < PUSH) return [-.20, .42, 0]; if (PT < HELD) return [y*.7, .30, 0]; const T = PT - tAim(), away = sm(.6, 1.6, T)*(1 - .8*sm(.1, .8, Math.sin(t*1.05))); return [y*(1 - away*.75) - .22*away*Math.sign(y || 1), .05 + .10*away, -.05*away]; } // keeps looking away and back
  if (a < 0) return [y*.3 - .30*Math.sign(y || 1), .20, -.08]; if (st.bang) return [y, -.1, 0];
  return a < .4 ? [y, .05, 0] : a < 1.5 ? [0, .46, 0] : a < 2.3 ? [.05, -.10, 0] : [y*.6, .08, 0]; }
const victimLean = () => { const a = after(); return st.ph == 'shoot' ? PT < PUSH + .3 ? .16 : -.05 - .07*sm(0, 2.5, PT - tAim()) : a < 0 ? -.14 : a < .4 ? -.10 : a < 1.5 ? .12 : .02; };
function victim(p, s, i, dt, own, r, l, t) { const a = after(), sway = Math.sin(t*1.9)*.007; r.tap = l.tap = 0; if (!own && RP) r.px = undefined;
  if (st.ph == 'shoot' && PT < PUSH) { gripAt(r); p.base = 'nervous'; return 11; }
  if (st.ph == 'shoot' && PT < PUSH + .26) { gripAt(r); fv.copy(seatPos(st.sh, TOP, .3)); s.g.worldToLocal(fv); fv2.set(fv.x - r.to.x, 0, fv.z - r.to.z).normalize(); r.to.addScaledVector(fv2, .26); r.to.y -= .02; r.ct = .12; return 15; } // a push off the fingertips
  if (a < .42) { const e = sm(PUSH + .3, tAim() + .3, PT), up = sm(.4, 2.4, PT - tAim()), shake = Math.sin(t*27)*.0022*up; // open hands come up, closer together the longer it takes
    if (own) { pose(r, -.27, 1.12 + .10*e + sway, .46, [-.10, 1, .22], [0, .1, -1], .10, .12); pose(l, .27, 1.12 + .10*e - sway, .46, [.10, 1, .22], [0, .1, -1], .10, .12); }
    else { pose(r, -.36 + .07*up + shake, 1.18 + .26*e + sway, .40 - .06*up, [-.14 + .1*up, 1, .16], [0, .1, -1], .10, .14); pose(l, .38 - .09*up - shake, 1.16 + .23*e - sway*1.3, .42 - .06*up, [.18 - .1*up, 1, .20], [0, .1, -1], .14, .16); }
    if (a < 0) { p.base = p.mood = st.ph == 'shot' || PT - tAim() > .9 ? 'scared' : 'nervous'; if (st.ph == 'shot') p.bl = -.05; } return st.ph == 'shot' ? 9 : 5; } // eyes shut for the pull
  p.base = 'calm'; if (a < 2.05 && !own) { const w = sm(.9, 1.7, a); pose(l, .20 + w*.10, 1.70 - w*.02, .30, [-.80, .52, -.18], [.10, .30, 1], .22, .3); } return 5; } // lived: a long breath, back of the hand over the brow
function gunnerGaze(p, i, s, t) { const a = after(), y = yawTo(s, st.loser); if (st.ph == 'shoot') return PT < PUSH ? [y, .12, 0] : PT < SPIN ? [y*.35, .42, 0] : PT < tAim() ? [.12, .36, 0] : [y, .03, .03]; return a < .9 ? [y, .03, .03] : a < 1.6 ? [y*.4, .34, 0] : [y, .1, 0]; }
const gunnerLean = () => { const a = after(); return st.ph == 'shoot' ? PT < CATCH ? .10 : PT < tAim() ? .05 : .09 : a < .9 ? .07 : a < 1.7 ? .10 : .03; };
// where the pushed gun comes to rest: just inside the rim, in front of the one who takes it
function catchAt(r) { r.to.set(-.05, TOP + .125, .60); r.ft.set(-.05, -.42, 1).normalize(); r.ut.set(-.1, 1, .4).normalize(); r.ct = PT > CATCH || st.ph == 'shot' ? .55 : .22; r.tht = .45; r.tap = 0; }
function shooter(p, s, i, dt, own, r, l, t) { const u = seats[st.loser].gun, a = after(), T = PT - tAim(), shy = Math.sin(t*1.7)*.0025; s.turn = 0; r.tap = 0;
  if (st.ph == 'shoot' && PT < HELD) { if (PT > PUSH - .1) catchAt(r); return 9; }
  if (st.ph == 'shoot' && first && PT < tAim()) { // muzzle up and away, the other hand sends the drum round
    r.to.set(-.17, 1.14 + shy, own ? .54 : .50); r.ft.set(.80, .50, .34).normalize(); flat90(r); r.ct = .84; r.tht = .7;
    const q = clamp((PT - SPIN - .1)/.34, 0, 1), back = sm(.45, .85, PT - SPIN); gunIn(r); l.ft.set(-.35, .72, .55).normalize(); l.ut.set(.95, .25, .05); l.to.copy(gd).addScaledVector(l.ft, -.15).add(fv.set(.052 + back*.10, .055 - q*.115, -.01 - back*.03)); l.ct = .22; l.tht = .25; l.tap = 0; if (PT < SPIN) l.to.x += .10*(1 - sm(HELD, SPIN, PT));
    if (PT > SPIN + .12 && !u.spun) { u.spun = 1; u.w = 30; say('spin'); } return 8; }
  if (a < .85 || st.bang && a < 1.2) { aimPoint(st.loser, gt); s.g.worldToLocal(local.copy(gt)); const e = sm(-.1, .7, T), x = a >= 0 ? 0 : .0012; s.turn = clamp(Math.atan2(local.x, local.z), -1, 1)*.42*e;
    a4.set(own ? -.17 : -.27, own ? 1.42 : 1.40, .06); a2.subVectors(local, a4); a2.y *= .35; a2.normalize(); r.to.copy(a4).addScaledVector(a2, (own ? .56 : .60)*(.64 + .36*e) - p.rec*.13); r.to.y += p.rec*.12 - .05 + shy; r.to.x += Math.sin(t*21)*x;
    a3.copy(r.to); a3.y += GUN_Y; r.ft.subVectors(local, a3).normalize(); r.ft.y += (1 - e)*.8 + p.rec*.6; r.ft.normalize(); flat90(r); r.ct = st.ph == 'shot' && a < 0 ? .97 : .86; r.tht = .75; u.spun = 0; return p.rec > 0 ? 24 : st.ph == 'shot' ? 18 : 7; }
  if (a < 1.75) catchAt(r); return 8; } // puts it down and sends it back
/* each gun: on the table in front of its owner, sliding across, or fixed to the hand bones of whoever holds it */
const gpC = new V3(), gqC = new T3.Quaternion(), gqY = new T3.Quaternion();
function moveGun(S, i, dt) {
  const u = S.gun, live = (st.ph == 'shoot' || st.ph == 'shot') && st.loser == i && st.sh != i, K = live ? seats[st.sh] : null, a = after(); gunRest(S, gp0, gq0);
  if (!live || !K.p) { const k = Math.min(1, dt*9); u.at = 0; if (u.g.position.distanceToSquared(gp0) < 1e-5) { u.g.position.copy(gp0); u.g.quaternion.copy(gq0); } else { u.g.position.lerp(gp0, k); u.g.quaternion.slerp(gq0, k); } return; }
  K.g.localToWorld(gpC.set(.02, TOP + .035, .80)); gqC.setFromEuler(ge.set(0, K.g.rotation.y + 1.32, PI/2, 'YXZ'));
  const put = st.bang ? 1.55 : 1.30, out = st.ph == 'shoot' ? sm(PUSH, CATCH, PT) : 1 - sm(put + .12, put + .85, a), way = st.ph == 'shoot' ? 1 : -1; // 0 at its owner, 1 at the taker
  gp0.lerp(gpC, out); gq0.slerp(gqC, out).premultiply(gqY.setFromAxisAngle(UP, way*PI*2*out)); if (st.ph == 'shoot' && PT > PUSH && !u.slid) { u.slid = 1; say('slide'); } if (st.ph == 'shot' && a > put + .1 && u.slid) { u.slid = 0; say('slide'); }
  const on = st.ph == 'shoot' ? PT > HELD - .06 : a < put; u.at = clamp(u.at + (on ? 5 : -7)*dt, 0, 1);
  if (u.at > 0) { const p = K.p, h = p.arms[0]; if (p.R) { p.g.updateWorldMatrix(true, false); p.b.updateMatrixWorld(true); p.R.arms[-1].hb.getWorldPosition(gp1); } else p.g.localToWorld(gp1.copy(h.h));
    p.g.getWorldQuaternion(gq2); gunFrame(gq1, fv.copy(h.f).applyQuaternion(gq2), fv2.copy(h.u).applyQuaternion(gq2)); gp1.add(gd.copy(GRIP).applyQuaternion(gq1)); const e = u.at*u.at*(3 - 2*u.at); gp0.lerp(gp1, e); gq0.slerp(gq1, e); }
  u.g.position.copy(gp0); u.g.quaternion.copy(gq0);
  u.w = (u.w || 0)*Math.exp(-dt*3.1); if (u.w > 2) u.drum.rotation.z += u.w*dt; else { const z = u.drum.rotation.z, g = (st.n || 0)*PI/3, e = Math.round((z - g)/(PI*2))*PI*2 + g; u.drum.rotation.z += (e - z)*Math.min(1, dt*8); }
  u.ham.rotation.x += ((st.ph == 'shot' && a < 0 || st.ph == 'shoot' && PT > tAim() + .7 ? -1.15 : -.1) - u.ham.rotation.x)*Math.min(1, dt*(st.ph == 'shoot' ? 6 : 40));
}
// the other two: one cannot look, one enjoys it
function watch() { if (PT < tAim() + .7 || watch.k == st.key) return; watch.k = st.key; let n = 0; for (let j = 0; j < 4; j++) { const p = seats[j].p; if (j == st.sh || j == st.loser || !p || p.out) continue; if (n++) { p.mood = 'smug'; p.moodT = 9; } else { p.pose = 'cover'; p.poseT = 9; p.mood = 'nervous'; p.moodT = 9; } } }
const vel = new V3(); let dark = 0, darkT = 0, placeNow = ''; const glows = [];
function step(dt) {
  clock += dt;
  if (slowmo > 0) { slowmo -= dt; dt *= .32; }
  want(dt); // critically damped springs, so shots glide into each other instead of cutting
  const w = snap ? 1 : 1 - Math.exp(-dt*rate); snap = false; cv0.subVectors(wp, cp).multiplyScalar(w); vel.lerp(cv0, w == 1 ? 1 : Math.min(1, dt*9)); if (w == 1) { cp.copy(wp); ct.copy(wt); vel.set(0, 0, 0); } else { cp.add(vel); ct.lerp(wt, w); } cam.position.copy(cp); shake *= Math.exp(-dt*5); cam.position.x += (R() - .5)*shake; cam.position.y += (R() - .5)*shake; cam.lookAt(ct); if (Math.abs(roll) > .001) cam.rotateZ(roll);
  { const z = calm || st.ph != 'shoot' && !(st.ph == 'shot' && after() < .1) ? 1 : 1 + .13*sm(0, 4, PT - tAim()); const n = cam.zoom + (z - cam.zoom)*Math.min(1, dt*(z < cam.zoom ? 5 : 3)); if (Math.abs(n - cam.zoom) > 1e-5) { cam.zoom = n; cam.updateProjectionMatrix(); } }
  cam.updateMatrixWorld(); frus.setFromProjectionMatrix(frM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert()));
  if (dark != (st.ev == 'dark' && st.ph != 'over' ? 1 : 0)) { const z = st.ev == 'dark' && st.ph != 'over' ? 1 : 0; darkT += dt; dark += (z - dark)*Math.min(1, dt*5); if (z && darkT < .5) dark = Math.sin(darkT*70) > 0 ? .1 : .8; if (Math.abs(z - dark) < .01) { dark = z; darkT = 0; } } for (const g of glows) g.m.material.opacity = g.o*(.92 + .08*Math.sin(clock*(7 + g.k) + g.k*9)*Math.sin(clock*3.1 + g.k));
  lamp.rotation.z = Math.sin(clock*.8)*.035; lamp.rotation.x = Math.cos(clock*.6)*.025; sign.material.opacity = Math.sin(clock*23) > .985 ? .4 : 1;
  if (st.ph == 'shoot') { PT += dt; watch(); } else if (st.ph == 'shot') PT = Math.max(PT, tAim() + 1);
  for (let i = 0; i < 4; i++) animate(seats[i], i, dt);
  for (let i = 0; i < 4; i++) moveGun(seats[i], i, dt);
  if (shotT >= 0 && st.ph != 'shot') { shotT = -1; for (const S of seats) S.gun.flash.visible = false; } // the next deal came early
  if (shotT >= 0) { shotT += dt; const L = seats[st.loser], K = seats[st.sh], q = L.p, a = shotT - SD;
    if (!shotDone && a >= 0) { shotDone = true; const U = L.gun; for (const S of seats) if (S.p?.pose == 'cover') S.p.poseT = st.bang ? 1.4 : .5;
      if (st.bang) { U.flash.visible = true; U.flash.rotation.z = R()*6; shake = .3; K.p.rec = 1; slowmo = .6; fallS = false; smoke(U.g.localToWorld(new V3(0, .03, .6)), 12); q.mood = 'shock'; q.moodT = 2; for (let j = 0; j < 4; j++) if (j != st.loser && j != st.sh && seats[j].p && !seats[j].p.out) { if (seats[j].p.pose != 'cover') { seats[j].p.pose = 'startle'; seats[j].p.poseT = 1.2; } seats[j].p.mood = 'shock'; seats[j].p.moodT = 2.4; } }
      else if (st.saved) { U.flash.visible = true; U.flash.rotation.z = R()*6; shake = .22; K.p.rec = 1; slowmo = .45; smoke(U.g.localToWorld(new V3(0, .03, .6)), 9); q.kv = 4; q.mood = 'shock'; q.moodT = .5; K.p.mood = 'shock'; K.p.moodT = 2; const own = st.loser == st.vp && fpv, w = L.g.localToWorld(new V3(0, 1.45, own ? 1.15 : .5)), z = own ? .45 : 1; burst(w, '#8fc4ff', 26, 3.2*z, .035*z, .8, 5, S1); burst(w, '#ffe0a0', 14, 4*z, .02*z, .5, 3, S1); for (let j = 0; j < 4; j++) { const o = seats[j].p; if (j != st.loser && j != st.sh && o && !o.out) { o.mood = 'shock'; o.moodT = 2; } } }
      else { q.mood = 'shock'; q.moodT = .4; K.p.mood = 'angry'; K.p.moodT = 1.6; for (let j = 0; j < 4; j++) { const o = seats[j].p; if (j != st.loser && j != st.sh && o && !o.out) { o.mood = o.pose == 'cover' ? 'relief' : 'happy'; o.moodT = 2.2; } } } }
    if (a < 0) q.eased = 0; if (!st.bang && a > .4 && !q.eased) { q.eased = 1; q.mood = 'relief'; q.moodT = 2.6; }
    if (st.bang && a > .04 && !q.out) { q.out = .001; const w = new V3(); q.hat.getWorldPosition(w); sc.attach(q.hat); fly.push({ m:q.hat, free:1, v:new V3((R() - .5)*1.4, 3.4, (R() - .5)*1.4), sp:5, t:0 }); }
    if (st.bang && a > .6 && !fallS) { fallS = true; say('fall'); } if (a > .09) for (const S of seats) S.gun.flash.visible = false; if (shotT > 4.8) shotT = -1; }
  movePile(dt); moveDeal(dt); moveBarman(dt); moveAir(dt);
  moveCards(dt); moveHand(dt);
  { const w = st.ph == 'play' ? st.turn : null; turnG.visible = w != null; if (w != null) { let d = (angOf(w) - turnG.rotation.y) % (PI*2); if (d > PI) d -= PI*2; if (d < -PI) d += PI*2; turnG.rotation.y += d*Math.min(1, dt*6); turnArc.material.opacity = .7 + Math.sin(clock*4)*.3; } }
  for (const f of flames) { const k = f.userData.k; f.scale.set(1 + Math.sin(clock*7 + k)*.15, .75 + Math.abs(Math.sin(clock*(5 + k*.7) + k*2))*.65, 1); f.position.y = .22 + f.scale.y*.3; } flames.glow.material.opacity = .5 + Math.sin(clock*11)*.05 + Math.sin(clock*7.3)*.06;
  for (let i = fly.length; i--;) { const f = fly[i]; f.t += dt; f.m.rotation.x += f.sp*dt; f.m.rotation.z += f.sp*.6*dt;
    if (f.free) { f.v.y -= 9*dt; f.m.position.addScaledVector(f.v, dt); if (f.m.position.y < .1 || f.t > 4) { f.m.position.y = Math.max(-.25, f.m.position.y); fly.splice(i, 1); f.gone ? sc.remove(f.m) : setTimeout(() => sc.remove(f.m), 9000); } continue; }
    if (f.t < 0) { f.m.visible = false; continue; } f.m.visible = true; const u = Math.min(1, f.t/.62), a = f.a, b = f.to(); f.m.position.lerpVectors(a, b, u); f.m.position.y += Math.sin(u*PI)*.55;
    if (u >= 1) { const w = f.m.position.clone(); if (f.k == 'bottle') { burst(w, '#6fd09a', 26, 3.4, .05); sc.remove(f.m); fly.splice(i, 1); } else if (f.k == 'tomato') { burst(w, '#e23a22', 22, 2.4, .05, 1, 6, S1); sc.remove(f.m); fly.splice(i, 1); } else { f.free = 1; f.gone = 0; f.v = new V3((R() - .5)*2, 1.8, (R() - .5)*2); f.t = 0; }
      const p = seats[f.i].p; if (p) { p.kv = 5.5; p.mood = 'angry'; p.moodT = 2; } if (f.i == st.vp && st.me && st.ph == 'play' && !orbit) shake = .16; api.onHit?.(f.k, f.i); } }
  for (let i = bits.length; i--;) { const b = bits[i]; b.l -= dt; b.v.y -= b.g*dt; b.m.position.addScaledVector(b.v, dt); if (b.s) { b.m.scale.addScalar(dt*.5); b.m.material.opacity = Math.max(0, b.l*.24); } else { b.m.rotation.x += dt*7; if (b.m.position.y < .02) { b.m.position.y = .02; b.v.set(0, 0, 0); } } if (b.l <= 0) { sc.remove(b.m); if (b.s) b.m.material.dispose(); bits.splice(i, 1); } }
}

/* ---- portraits for the picker ---- */
const ports = [];
function portraits() { const s2 = new T3.Scene(); s2.background = L('#6d2233'); s2.add(new T3.HemisphereLight('#fff0e0', '#5a2030', .95)); const d = new T3.DirectionalLight('#ffe3bd', 1.1); d.position.set(-2, 3, 4); s2.add(d); const c = new T3.PerspectiveCamera(30, 1, .1, 20); c.position.set(.45, 1.85, 2.75); c.lookAt(0, 1.7, 0); ren.setPixelRatio(1); ren.setSize(168, 168, false);
  for (let i = 0; i < BAR; i++) { const p = person(i); if (spec[i].head != null) { c.position.set(.5, 1.95, 3.05); c.lookAt(0, 1.76, 0); } p.fan.visible = false; p.open.visible = false; p.mouth.scale.y = .8; for (const e of p.eyes) { e.up.rotation.x = -.7; e.lo.rotation.x = .9; } for (const a of p.arms) a.m.visible = false; s2.add(p.g); ren.render(s2, c); ports.push(cv.toDataURL('image/jpeg', .85)); s2.remove(p.g); } }
if (!RP) portraits();

/* ---- pointer: drag to look, tap to pick a player ---- */
let drag = null; const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => { drag = { x:e.clientX, y:e.clientY, y0:e.clientY, m:0, card:pick(...at(e)) }; try { cv.setPointerCapture(e.pointerId); } catch {} });
cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; if (drag.card >= 0) return; dragT = 0; look.y = clamp(look.y - dx*.0052, -1.3, 1.3); look.p = clamp(look.p + dy*.004, -.35, .45); });
cv.addEventListener('pointerup', e => { const d = drag; drag = null; if (!d) return; if (d.card >= 0 && Math.abs(e.clientY - d.y0) > 40) return api.onSwipe?.(e.clientY < d.y0); if (d.m > 9) return; const c = pick(...at(e)); if (c >= 0) return api.onCard?.(c); const r = cv.getBoundingClientRect(); let best = null, bd = 85; for (let i = 0; i < 4; i++) { const t = tag(i, 1.5); if (!t) continue; const q = Math.hypot(t.x - (e.clientX - r.left), t.y - (e.clientY - r.top)); if (q < bd) { bd = q; best = i; } } if (best != null && api.onTap?.(best)) return; api.onMiss?.(); });
cv.addEventListener('pointercancel', () => drag = null);
const tv = new V3();
function tag(i, y=2.2) { const s = seats[i]; if (!s.p) return null; tv.copy(seatPos(i, y)); tv.project(cam); return tv.z > 1 ? null : { x:(tv.x + 1)*W/2, y:(1 - tv.y)*H/2, shown:s.p.g.visible }; }

let lastDeal = null;
/* ---- the real bar: built and lit in Blender (CC0 models), delivered as env/room.bin with its light already in it ---- */
const base3 = RP ? RP.pak('env/base.json') : null, getImg = async n => { await base3; return RP.image(n + '.webp'); };
const getTex = async (n, srgb = true, rep = true) => { const t = new T3.Texture(await getImg(n)); if (srgb) t.encoding = T3.sRGBEncoding; if (rep) t.wrapS = t.wrapT = T3.RepeatWrapping; t.anisotropy = n[0] == 't' ? Math.min(8, ren.capabilities.getMaxAnisotropy()) : 4; t.needsUpdate = true; return t; };
async function getPack(f) { await base3; const b = RP.raw(f), l = new Uint32Array(b, 0, 1)[0], J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), o = 4 + l;
  for (const h of J.parts) { const g = h.g = new T3.BufferGeometry(), n = h.nv, P = new Uint16Array(b, o + h.p, n*3), N = new Int8Array(b, o + h.n, n*3), U = new Uint16Array(b, o + h.u, n*2), p = new Float32Array(n*3), q = new Float32Array(n*3), u = new Float32Array(n*2); for (let i = 0; i < n*3; i++) { p[i] = h.lo[i % 3] + P[i]*h.sc[i % 3]; q[i] = N[i]/127; } for (let i = 0; i < n*2; i++) u[i] = h.ulo[i % 2] + U[i]*h.us[i % 2];
    g.setAttribute('position', new T3.BufferAttribute(p, 3)); g.setAttribute('normal', new T3.BufferAttribute(q, 3)); g.setAttribute('uv', new T3.BufferAttribute(u, 2)); g.setIndex(new T3.BufferAttribute(new (h.i32 ? Uint32Array : Uint16Array)(b, o + h.i, h.ni), 1));
    if (h.u2 !== undefined) g.setAttribute('uv2', new T3.BufferAttribute(new Uint16Array(b, o + h.u2, n*2), 2, true)); if (h.c !== undefined) { const C = new Uint8Array(b, o + h.c, n*3), c = new Float32Array(n*3); for (let i = 0; i < n*3; i++) c[i] = (C[i]/255)**2*J.rv; g.setAttribute('color', new T3.BufferAttribute(c, 3)); } }
  return J; }
/* Seven places. Each is one file that holds its geometry, its baked light and its reflections; only the chosen one is loaded.
   spot: the light over the table; w: four soft lights that match the baked ones; leg: the table's foot; sky: colours of an open sky */
const PL = {
  bar:{ bg:'#050203', spot:['#ffe2ba', 1.32], hemi:['#ffdcc0', '#2a1612', .10], bounce:['#ffe8cc', .26], w:[['#ffc48a', 0, 2.5, -4.3, .62], ['#ffc48a', 0, 2.5, 4.6, .40], ['#ffbf86', 4.8, 2.5, 0, .46], ['#ff8a48', -4.6, 1.5, 0, .70]], lamp:1, cone:['#ffcf8a', .085], haze:'#c8a48c', fire:[[-5.98, .16, 0, 1]], bar:1 },
  prison:{ bg:'#050608', spot:['#ffe6c4', 1.25], hemi:['#b8c8dc', '#20201e', .13], bounce:['#e8e0d0', .22], w:[['#8fb0ff', -1, 2.7, -4.2, .60], ['#8fb0ff', 1, 2.7, 4.2, .55], ['#ffd08a', 5, 2.4, 0, .60], ['#ffd08a', -5, 2.4, 0, .60]], lamp:1, cone:['#ffe0b0', .075], haze:'#a8b4bc', metal:.45, leg:[[.52,0],[.52,.05],[.14,.08],[.11,.5],[.11,.86],[.5,.93]] },
  dark:{ bg:'#010102', fog:['#010102', 4.5, 11], spot:['#ffe9c8', 1.75], hemi:['#8090b0', '#101014', .05], bounce:['#ffe8cc', .30], w:[['#5a78d0', 3, 3, -4, .30], ['#5a78d0', -3, 3, 4, .30], ['#5a78d0', 5, 3, 1, .22], ['#5a78d0', -5, 3, -1, .22]], lamp:1, cone:['#ffe4b8', .17], haze:'#8890a0', leg:[[.60,0],[.62,.07],[.34,.12],[.30,.5],[.36,.84],[.8,.93]] },
  ship:{ bg:'#02040a', spot:['#ffc890', 1.22], hemi:['#ffcf9c', '#24140c', .10], bounce:['#ffd8a8', .24], w:[['#8fb4ff', -1, 2.4, -4.4, .55], ['#8fb4ff', 1, 2.4, 4.4, .45], ['#ffb060', 3.4, 2.4, -1, .55], ['#ffb060', -3.6, 2.4, 1, .55]], haze:'#c0a080', orb:3.9, sky:['#101f3c', '#54708c', '#0a1a28', [-.30, .20, -1]], sea:1, leg:[[.50,0],[.56,.15],[.60,.45],[.56,.75],[.50,.93]] },
  tent:{ bg:'#0a1028', fog:['#141a38', 9, 60], spot:['#ffcb8e', 1.22], hemi:['#ffc890', '#301408', .12], bounce:['#ffcf9a', .26], w:[['#ff8a40', .6, 1.4, -5.4, .85], ['#ffb868', 0, 2.3, 4.6, .45], ['#ffb868', 4, 2.3, 0, .50], ['#ffb868', -4, 2.3, 0, .50]], haze:'#d0a070', orb:3.9, fire:[[.6, .26, -8.3, 1]], sky:['#0e1228', '#484864', '#141018', [.42, .30, -1]], leg:[[.70,0],[.74,.05],[.40,.12],[.26,.3],[.32,.55],[.24,.75],[.60,.93]] },
  grave:{ bg:'#0c1418', fog:['#1a272e', 5, 26], spot:['#ffd8a0', 1.18], hemi:['#a8c4dc', '#16201c', .16], bounce:['#ffe0b4', .24], w:[['#8fb4e0', -3, 3.2, -4.5, .60], ['#8fb4e0', 3, 3.2, 4.5, .45], ['#ffb060', 4, .8, 2, .30], ['#ffb060', -4, .8, -2, .30]], haze:'#9ab4c0', mist:1, sky:['#0a1622', '#30454f', '#0b1114', [-.48, .40, -1]], leg:[[.56,0],[.58,.12],[.36,.16],[.32,.5],[.34,.8],[.5,.93]] },
  garage:{ bg:'#050506', spot:['#ffe4c0', 1.25], hemi:['#c8dcf0', '#1c1a1a', .14], bounce:['#ffe8d0', .22], w:[['#ff3a68', -3, 2.8, -4.4, .55], ['#4a88ff', 2, 2.8, 4.4, .55], ['#c8e4ff', 4, 3.4, -2, .45], ['#c8e4ff', -4, 3.4, 2, .45]], lamp:1, cone:['#ffe0b8', .07], haze:'#a8b0bc', neon:[['#ff2a58', -3.5, 2.85, -5.6], ['#2a78ff', -1.9, 2.85, 5.6], ['#ff2a58', 6.9, 2.85, -2.6]], leg:[[.42,0],[.42,.02],[.41,.28],[.43,.30],[.41,.32],[.41,.60],[.43,.62],[.41,.64],[.42,.93]] } };
const skyM = new T3.ShaderMaterial({ side:1, depthWrite:false, fog:false, uniforms:{ a:{ value:L('#000') }, b:{ value:L('#000') }, c:{ value:L('#000') }, m:{ value:new V3(0, 1, 0) }, sea:{ value:0 } }, vertexShader:'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader:'uniform vec3 a, b, c, m; uniform float sea; varying vec3 d; float h(vec3 p){ return fract(sin(dot(p, vec3(12.98, 78.23, 37.72)))*43758.55); } void main(){ vec3 n = normalize(d); float y = n.y; vec3 k = y > 0. ? mix(b, a, pow(min(1., y*2.1), .55)) : mix(b*.55, c, smoothstep(0., -.10, y)); vec3 q = n*150., i = floor(q); float s = h(i); vec3 f = fract(q) - .5; k += vec3(1., .96, .88)*step(.986, s)*smoothstep(.38, .05, length(f))*smoothstep(.02, .30, y)*(.25 + .9*fract(s*917.)); float e = dot(n, m); k += vec3(1., .95, .82)*(smoothstep(.99945, .99965, e)*1.5 + pow(max(e, 0.), 420.)*.30 + pow(max(e, 0.), 28.)*.07); if (y < 0. && sea > .5) { vec3 r = vec3(n.x, -n.y, n.z); float g = pow(max(dot(normalize(vec3(r.x, r.y*.35 + m.y*.65, r.z)), m), 0.), 160.); k += vec3(.9, .85, .7)*g*.22*step(.45, h(floor(vec3(n.x*90., n.y*260., n.z*90.)))); } gl_FragColor = vec4(k, 1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n }' });
const sky = new Mesh(new Sph(100, 40, 24), skyM); sky.visible = false; sky.renderOrder = -5; sky.frustumCulled = false; sc.add(sky);
let roomG = null, tableG = null, envRT = null;
const lose = g => { if (!g) return; g.traverse(o => { if (!o.isMesh && !o.isSprite) return; if (o.isMesh) o.geometry.dispose(); for (const m of Array.isArray(o.material) ? o.material : [o.material]) { for (const k of ['map','lightMap','normalMap','roughnessMap']) if (m[k] && m[k] !== glowT) m[k].dispose(); m.dispose(); } }); g.parent?.remove(g); };
async function loadRoom(pl) {
  const D = PL[pl]; await RP.pak('env/' + pl + '.json');
  const [J, li, ei] = await Promise.all([getPack('room.bin'), getTex('light', true, false), getImg('env')]);
  const G = new Group(), maps = {}; await Promise.all([...new Set(J.parts.map(h => h.tex).filter(Boolean))].map(async n => { maps[n] = await getTex(n); }));
  const tt = D.leg ? await Promise.all(['tt', 'ttn', 'ttr', 'tl', 'tln', 'tlr'].map(n => getTex(n, n.length == 2))) : null;
  // everything has arrived: from here on the old place goes and the new one comes in
  { const k = document.createElement('canvas'); k.width = ei.width; k.height = ei.height; const g = k.getContext('2d'); g.drawImage(ei, 0, 0); const d = g.getImageData(0, 0, k.width, k.height).data, f = new Uint16Array(d.length); for (let i = 0; i < d.length; i++) f[i] = T3.DataUtils.toHalfFloat(i % 4 == 3 ? 1 : (d[i]/255)**2*J.re); const t = new T3.DataTexture(f, k.width, k.height, T3.RGBAFormat, T3.HalfFloatType); t.minFilter = t.magFilter = T3.LinearFilter; t.flipY = true; t.needsUpdate = true; const p = new T3.PMREMGenerator(ren), old = envRT; envRT = p.fromEquirectangular(t); sc.environment = envRT.texture; old?.dispose(); p.dispose(); t.dispose(); }
  for (const h of J.parts) { const o = { fog:!!D.fog && !h.glow, map:h.tex ? maps[h.tex] : null, color:h.col ? new T3.Color(...h.col) : new T3.Color(1, 1, 1) };
    if (h.glow) { if (h.tex) o.color.setScalar(h.glow); } else if (h.lit) { o.lightMap = li; o.lightMapIntensity = J.rl; } else { o.vertexColors = true; if (h.env > .03) { o.envMap = sc.environment; o.combine = T3.AddOperation; o.reflectivity = h.env; } } if (h.cut) { o.alphaTest = .5; o.side = 2; } if (pl == 'tent' && !h.lit && h.col) o.side = 2;
    const m = new Mesh(h.g, new T3.MeshBasicMaterial(o)); m.matrixAutoUpdate = false; m.name = h.name; G.add(m); }
  lose(roomG); lose(tableG); tableG = null; for (const o of oldRoom) sc.remove(o); sc.add(G); roomG = G; roomIn = true; placeNow = pl;
  sc.background = L(D.bg); sc.fog = D.fog ? new T3.Fog(L(D.fog[0]), D.fog[1], D.fog[2]) : null;
  sky.visible = !!D.sky; if (D.sky) { const u = skyM.uniforms; u.a.value = L(D.sky[0]); u.b.value = L(D.sky[1]); u.c.value = L(D.sky[2]); u.m.value.set(...D.sky[3]).normalize(); u.sea.value = D.sea || 0; }
  // small glows: lanterns, candles, neon and the fire
  while (glows.length) { const g = glows.pop(); sc.remove(g.m); g.m.material.dispose(); }
  for (const [x, y, z] of J.glow || []) { const big = y > .6; glows.push({ m:glow(sc, '#ffa850', x, y + .04, z, big ? 1.1 : .55, .5), o:big ? .5 : .42, k:R()*6 }); }
  for (const [c, x, y, z] of D.neon || []) glows.push({ m:glow(sc, c, x, y, z, 3.4, .42), o:.42, k:0 });
  if (flames.glow && flames.glow.parent !== sc) { sc.attach(flames.glow); flames.glow.scale.setScalar(2.6); } lightFire(D.fire || []);
  // the table of this place
  barTable.forEach(o => o.visible = !tt); turnG.position.y = TOP + (tt ? .016 : .055);
  if (tt) { const [a, an, ar, b, bn, br] = tt, set = (x, y, ...q) => q.forEach(t => t.repeat.set(x, y)), mk3 = (m, n, r, e) => std({ map:m, normalMap:n, roughnessMap:r, roughness:1, metalness:e, envMapIntensity:e ? .9 : .45 }); set(1, 1, a, an, ar); set(4, 2, b, bn, br);
    const top = mk3(a, an, ar, D.metal || 0), leg = mk3(b, bn, br, 0), edge = pl == 'tent' ? std({ color:L('#c98f3e'), roughness:.32, metalness:.95 }) : leg; tableG = new Group();
    const q = put(tableG, new Cyl(1.13, 1.13, .03, 64), [edge, top, edge], 0, TOP - .01, 0); q.receiveShadow = true; put(tableG, lathe(pl == 'tent' ? [[0,-.09],[1.12,-.09],[1.155,-.05],[1.16,.0],[1.145,.022],[1.125,.02],[1.12,.004]] : [[0,-.09],[1.125,-.09],[1.145,-.075],[1.145,-.008],[1.13,.005]], 72), edge, 0, TOP, 0).receiveShadow = true; put(tableG, lathe(D.leg, 40), leg).receiveShadow = true; table.add(tableG); }
  lightsForRoom(); lamp.children.forEach(o => { if (o === coneM) return; o.visible = !!D.lamp; }); coneM.visible = !!D.cone; if (D.cone) { coneM.material.uniforms.c.value = L(D.cone[0]).multiplyScalar(D.cone[1]/.085); }
  sign.visible = sign2.visible = barman.g.visible = !!D.bar; haze.forEach(m => m.material.color = L(D.haze)); wisp.forEach(m => m.visible = true); mist.visible = !!D.mist; snap = true;
}
// low ground mist that drifts between the graves
const mist = new Group(); mist.visible = false; sc.add(mist); for (let i = 0; i < 16; i++) { const m = new T3.Sprite(new T3.SpriteMaterial({ map:glowT, color:L('#8aa4b0'), transparent:true, opacity:.10, depthWrite:false, fog:false })), a = i*2.4, d = 4.6 + (i % 5)*1.3; m.scale.set(5.5, 1.3, 1); m.position.set(Math.sin(a)*d, .35, Math.cos(a)*d); m.userData = { a, d }; mist.add(m); }
let roomIn = false, placeP = Promise.resolve(), wantPl = '';
function setPlace(pl) { if (!RP) return Promise.resolve(); if (!PL[pl]) pl = 'bar'; wantPl = pl; return placeP = placeP.then(async () => { if (placeNow == pl || wantPl != pl) return; const shown = api.isReady; if (shown) window.loadOn?.(pl); try { await loadRoom(pl); if (shown) { if (pl == 'bar') for (let i = 0; i < 80 && !(barman.R || protos[BAR] === false); i++) { moveBarman(.016); await new Promise(r => setTimeout(r, 60)); } warm(); } } catch (e) { console.warn('place', e); if (!placeNow && pl != 'bar') { try { await loadRoom('bar'); } catch {} } } finally { if (shown) window.loadOff?.(); } }); }
const fireM = new T3.ShaderMaterial({ transparent:true, depthWrite:false, side:2, blending:T3.AdditiveBlending, uniforms:{ t:{ value:0 }, s:{ value:0 } }, vertexShader:'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader:'uniform float t, s; varying vec2 u; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)))*43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); } float b(vec2 p){ return n(p)*.5 + n(p*2.1)*.28 + n(p*4.3)*.14 + n(p*8.7)*.08; } void main(){ vec2 p = u; float w = b(vec2(p.x*3. + s, p.y*2. - t*1.7)); p.x += (w - .5)*.34*p.y; float x = abs(p.x - .5)*2.; float shape = 1. - smoothstep(.0, 1., x*x*1.25 + p.y*(.72 + .55*b(vec2(p.x*4. + s*3., t*.9)))); float f = shape*(b(vec2(p.x*5. + s, p.y*3.2 - t*2.6))*1.7 - .18)*smoothstep(0., .08, p.y); f = clamp(f*1.9, 0., 1.6); vec3 c = mix(vec3(.9, .10, .01), vec3(1., .50, .10), smoothstep(.2, .7, f)); c = mix(c, vec3(1., .86, .48), smoothstep(.75, 1.4, f)); gl_FragColor = vec4(c*f*1.35, 1.); \n#include <tonemapping_fragment>\n#include <encodings_fragment>\n }' });
const fireG = new Group();
sc.add(fireG);
function lightFire(at) { while (fireG.children.length) { const f = fireG.children[0]; fireG.remove(f); f.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); } if (flames.glow) flames.glow.visible = !!at.length;
  for (const [X, Y, Z, K] of at) { const ry = Math.atan2(-X, -Z), g = new Group(); g.position.set(X, Y, Z); g.rotation.y = ry; fireG.add(g); if (flames.glow) { flames.glow.position.set(X*.93, Y + .7, Z*.93); }
    [[0, 0, 1.25, 1.05, 0], [-.14, .16, .95, .85, 2.3], [.12, -.18, .9, .75, 5.1]].forEach(([x, z, w, h, s]) => { const m = fireM.clone(); m.uniforms.s.value = s; const f = new Mesh(new T3.PlaneGeometry(w*K, h*K), m); f.position.set(x, h*K/2, z*.6); f.rotation.y = -x; f.onBeforeRender = () => { m.uniforms.t.value = clock; }; f.renderOrder = 4; g.add(f); }); } }
const std = o => new T3.MeshStandardMaterial(o), std3 = async (n, o = {}) => { const [m, k, r] = await Promise.all([getTex(n), getTex(n + 'n', false), getTex(n + 'r', false)]); return std({ map:m, normalMap:k, roughnessMap:r, metalnessMap:r, roughness:1, metalness:1, ...o }); };
async function loadProps() {
  const J = await getPack('props.bin'), q = {}; J.parts.forEach(h => q[h.name] = h.g); const [cm, lm, zm, km, gw, gs, le, ln, tt, ft, fn] = await Promise.all([std3('p_chair', { envMapIntensity:.8 }), std3('p_lamp', { side:2 }), std3('p_lighter'), std3('p_cigs'), getTex('g_wood'), getTex('g_steel', false), getTex('t_leather'), getTex('t_leathern', false), getTex('t_table'), getTex('t_felt'), getTex('t_feltn', false)]);
  const mesh = (g, m, r = true) => { const o = new Mesh(g, m); o.castShadow = true; o.receiveShadow = r; return o; };
  for (const S of seats) { S.chair.clear(); const c = mesh(q.chair, cm); c.position.z = .02; S.chair.add(c); }
  lampOld.forEach(o => lamp.remove(o)); const l = mesh(q.lamp, lm, false); l.castShadow = false; l.scale.setScalar(.80); lamp.add(l);
  const st = std({ color:L('#8f9298'), roughness:1.15, metalness:.95, roughnessMap:gs, envMapIntensity:1.15 }), dr = std({ color:L('#b4b6bb'), roughness:1.05, metalness:.95, roughnessMap:gs, envMapIntensity:1.2 }), gr = std({ map:gw, roughness:.42, envMapIntensity:.8 }), br = std({ color:L('#d6a850'), roughness:.3, metalness:.9 });
  for (const S of seats) { const U = S.gun; [...U.g.children].forEach(o => { if (o != U.flash) U.g.remove(o); }); U.g.add(mesh(q.g_steel, st), mesh(q.g_grip, gr), mesh(q.g_brass, br)); U.drum = new Group(); U.drum.position.set(0, .001, .031); U.drum.add(mesh(q.g_drum, dr)); U.ham = new Group(); U.ham.position.set(0, .028, -.112); U.ham.add(mesh(q.g_hammer, st)); U.g.add(U.drum, U.ham); }
  // table: leather rim, turned wood, woollen felt
  le.repeat.set(16, 2); ln.repeat.set(16, 2); rimMesh.material = std({ map:le, normalMap:ln, roughness:.5, envMapIntensity:.9 }); tt.repeat.set(3, 2); legMesh.material = std({ map:tt, roughness:.8, envMapIntensity:.25 }); fn.repeat.set(7, 7); const fm = felt.material[1]; fm.normalMap = fn; fm.normalScale.set(.7, .7); fm.map = feltCloth(ft.image); fm.needsUpdate = true;
  for (const [g, m, a, r, y, ry] of [[q.lighter, zm, 2.52, .53, .052, .5], [q.cigs, km, 2.18, .56, .032, 1.1]]) { const o = mesh(g, m); o.position.set(Math.sin(a)*r, TOP + y, Math.cos(a)*r); o.rotation.set(g == q.cigs ? -PI/2 : 0, 0, g == q.cigs ? ry : 0); if (g == q.lighter) { o.rotation.y = ry; } table.add(o); }
}
const CAST = [4, 1, 0, 5, 7]; let castIn = !RP; if (RP) Promise.all(CAST.map(c => RP.load(c).catch(() => 0))).then(() => { castIn = true; }); if (RP) { cv.style.opacity = 0; cv.style.transition = 'opacity .9s'; }
const roomReady = RP ? Promise.all([setPlace(window.PLACE || 'bar'), loadProps().catch(e => console.warn('props', e))]).then(() => { api.onRoom?.(); }) : Promise.resolve();
function warm(only) { const vis = [], cu = [], seen = new Set(), add = m => { for (const k of ['map','normalMap','roughnessMap','lightMap','alphaMap','emissiveMap']) if (m[k]?.image && !seen.has(m[k])) { seen.add(m[k]); ren.initTexture(m[k]); } };
  (only || sc).traverse(o => { if (!o.visible) { vis.push(o); o.visible = true; } if (o.isMesh || o.isSprite || o.isPoints) { if (o.frustumCulled) { cu.push(o); o.frustumCulled = false; } (Array.isArray(o.material) ? o.material : [o.material]).forEach(add); } });
  ren.shadowMap.needsUpdate = true; cam.layers.enable(1); ren.render(sc, cam); cam.layers.set(0); vis.forEach(o => o.visible = false); cu.forEach(o => o.frustumCulled = true); }
let roomDone = false; const waitIn = () => { if (!api._ready()) return setTimeout(waitIn, 120); warm(); cv.style.opacity = 1; api.isReady = true; api.onReady?.(); }; roomReady.then(() => { roomDone = true; if (RP) waitIn(); });
const api = { ok:true, look, face, hand, heads:{}, NAMES, size, tag, portrait:i => RP && protos[i] !== false ? 'chr/p' + i + '.webp' : ports[i], onTap:null, onHit:null, onFrame:null,
  // 0 through my own eyes, 1 film shots, 2 circles the table
  side(i) { tv.copy(seatPos(i, 1.7)); cam.worldToLocal(tv); return tv.x < 0 ? -1 : 1; },
  facing:() => ({ y:look.y - (fpv ? auto : 0), p:look.p }),
  view(v) { if (v !== undefined) { camMode = v; orbit = v == 2; look.y = look.p = 0; } return camMode; },
  tell(i, m) { const p = seats[i]?.p; if (p && !p.out && FACE[m]) { p.mood = m; p.moodT = 3.4; } }, talk(i, v) { const p = seats[i]?.p; if (p) p.talk = Math.max(p.talk, v); },
  // s: {ph, vp, me, turn, acc, by, sh, loser, win, n, bang, P:[{ch,alive,n}]}
  set(s) { const was = st, same = !!s.duel && was.duel === s.duel && was.ph == s.ph, moved = !same && (was.ph != s.ph || was.key != s.key); st = s; if (same && s.ph == 'shoot') { if (was.loser != s.loser) { const u = seats[was.loser].gun; u.slid = u.spun = 0; PT = 0; phT = 0; first = !s.n; } else if (was.n && !s.n) { first = true; PT = Math.min(PT, HELD); } } if (moved && (was.ph != s.ph || s.ph != 'play')) phT = 0; if (was.ph == 'idle' && s.ph != 'idle' || was.vp != s.vp) look.y = look.p = 0; if (s.vp != eye) place(s.vp);
    s.P.forEach((q, i) => { sit(i, q.ch); const S = seats[i], p = S.p; if (q.alive && p.out) { S.g.remove(p.g); S.p = null; S.chair.rotation.x = 0; S.chair.position.set(0, 0, 0); sit(i, q.ch); } if (!q.alive && !p.out && !(s.ph == 'shot' && s.loser == i)) { p.out = 9; p.hat.visible = false; } const c = seats[i].p; c.n = q.n; c.base = s.ph == 'over' && s.win == i ? 'happy' : s.ph == 'shoot' && s.loser == i ? 'nervous' : s.ph == 'shoot' && s.by == i ? 'smug' : 'calm'; if (moved && !c.out && !(s.ph == 'play' && was.ph == 'play')) { c.mood = c.base; c.moodT = 0; } });
    if (moved && s.ph == 'reveal') { stopDeal(); const a = seats[s.by].p, q = seats[s.acc].p; a.pose = 'slam'; a.poseT = .85; a.hitT = 0; a.aim.copy(headW(s.acc)); a.mood = 'angry'; a.moodT = 3; q.pose = 'startle'; q.poseT = 1; q.mood = 'shock'; q.moodT = 1.1; q.pl = null; for (const c of pile) if (c.held) { c.held = 0; c.d = 1; c.m.visible = true; c.m.position.copy(c.to); c.m.rotation.set(-PI/2, 0, c.rz); } for (let j = 0; j < 4; j++) if (j != s.by && j != s.acc && seats[j].p && !seats[j].p.out) { seats[j].p.mood = 'shock'; seats[j].p.moodT = 1.6; } say('scrape'); }
    if (moved && s.ph == 'reveal') openCards(s.cards, s.marks, camMode == 0 && s.P[s.vp].alive ? angOf(s.vp) : between(s.by, s.acc).a); else if (moved && rev.on && s.ph != 'reveal') closeCards();
    if (moved && s.ph == 'shoot') { PT = 0; first = !s.n; } if (moved && s.ph == 'shot') { shotT = 0; shotDone = false; } if (s.pile === 0) clearPile(); else if (s.pile > pile.length) { const k = s.pile - pile.length; if (s.from != null) { toPile(s.from, k); if (s.from == s.vp) me.reach = 1; const nx = seats[s.turn]?.p; if (nx && s.turn != s.from) { nx.mood = 'suspect'; nx.moodT = 2.6; nx.gz = s.from; nx.gT = 1.6; } } }
    if (s.ph == 'play' && !s.pile && s.deal !== lastDeal) { lastDeal = s.deal; closeCards(); dealOut([0, 1, 2, 3].filter(i => s.P[i].alive && s.P[i].n)); } },
  idle() { clearPile(); closeCards(); stopDeal(); lastDeal = null; lastPlay = null; me.show = false; [0, 1, 2, 3].forEach(i => { const S = seats[i]; if (S.p) S.g.remove(S.p.g); S.p = null; S.chair.rotation.x = 0; S.chair.position.set(0, 0, 0); sit(i, [4, 1, 5, 0][i]); }); st = { ph:'idle', vp:0, P:[], turn:0 }; look.y = look.p = 0; },
  throwAt(k, from, to) { if (!items[k] || !seats[from]?.p || !seats[to]?.p) return; const p = seats[from].p; p.pose = 'throw'; p.poseT = .7; const m = items[k](); m.visible = false; sc.add(m); const mine = from == st.vp && st.me && st.ph == 'play' && !orbit; const a = mine ? cam.position.clone().add(new V3(0, -.45, 0)).lerp(headW(to), .12) : seats[from].g.localToWorld(new V3(.2, 1.75, .4)); const hitMe = to == st.vp && st.me && st.ph == 'play' && !orbit; fly.push({ m, k, a, i:to, t:-.28, sp:11, to:() => hitMe ? cam.position.clone().lerp(ct, .32) : headW(to) }); },
  special(k, i, t) { const p = seats[i]?.p, q = seats[t]?.p; if (p && !p.out && st.ph == 'play') { p.mood = 'smug'; p.moodT = 2.4; } if (q && !q.out) { q.mood = k == 'bullet' ? 'scared' : 'shock'; q.moodT = 2.2; } },
  place:p => setPlace(p),
  sign(t) { if (t == signT) return; signT = t; signNow(); document.fonts?.load('150px Lalezar', t).then(signNow).catch(() => {}); },
  emote(i, mood) { const p = seats[i]?.p; if (p && !p.out && mood == 'no') { p.no = 1.7; mood = 'scared'; } if (p && !p.out) { p.mood = mood; p.moodT = 2.6; } },
  _step(sec) { for (let t = 0; t < sec; t += .033) step(.033); }, _draw:() => draw3(), _cam(c, a, f) { const o = [cam.position.clone(), cam.quaternion.clone(), cam.fov], v = vm.visible, r = roll; cam.position.set(...c); cam.lookAt(...a); cam.fov = f; cam.updateProjectionMatrix(); vm.visible = false; seats.forEach(q => { if (q.p?.R) { for (const m of [...q.p.R.meshes, ...q.p.R.eyes]) m.visible = true; q.p.hat.visible = true; q.p.ownV = 9; q.p.g.visible = true; q.chair.visible = true; } }); draw3(); cam.position.copy(o[0]); cam.quaternion.copy(o[1]); cam.fov = o[2]; cam.updateProjectionMatrix(); vm.visible = v; }, _ready:() => !RP || roomDone && castIn && Object.values(protos).every(v => v !== null), _aim() { const u = seats[st.loser].gun, f = new V3(0, 0, 1).applyQuaternion(u.g.quaternion), t = aimPoint(st.loser, new V3()).sub(u.g.position); return { deg:+(f.angleTo(t)*180/PI).toFixed(1), at:u.at }; }, _x:() => ({ HOLD, MYH, me, sc, ren, seats, vm, haze, spot, wallL, bounce, handL, hemi, cam, fireG, dust }), _dbg:() => ({ slow, calls:ren.info.render.calls, tris:ren.info.render.triangles }) };
window.Stage = api; api.idle(); size(); addEventListener('resize', size); new ResizeObserver(size).observe(cv);
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; }); cv.addEventListener('webglcontextrestored', () => { on = true; });
requestAnimationFrame(frame);
return api;
})();
