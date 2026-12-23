// Realistic people: loads chr/<id>.bin (CC0 MakeHuman bodies built by our own tool) and poses them with bones, IK and face morphs.
window.People = (() => {
const T = window.THREE; if (!T) return null;
const V = T.Vector3, Q = T.Quaternion, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const MOODS = ['suspect','smug','nervous','angry','scared','shock','happy','relief','sad','blink','talk'], MI = {}; MOODS.forEach((m, i) => MI[m] = i);
const L = c => new T.Color(c).convertSRGBToLinear();
let base = 'chr/', small = false, aniso = 4;
const texs = new Map(), blobs = {};
// one bundle holds a character's shape and all its pictures
// counts what has arrived, for the loading bar
const text = async r => { const rd = r.body?.getReader?.(); if (!rd) { const t = await r.text(); got(t.length); return t; } const d = new TextDecoder(); let t = ''; for (;;) { const { done, value } = await rd.read(); if (done) return t + d.decode(); got(value.length); t += d.decode(value, { stream:true }); } };
const got = n => window.onBytes?.(n);
const pak = async url => { const r = await fetch(url); if (!r.ok) throw Error(url); const s = atob(JSON.parse(await text(r))), y = new Uint8Array(s.length); for (let i = 0; i < y.length; i++) y[i] = s.charCodeAt(i); const b = y.buffer, n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n; for (const k in H) blobs[k] = [b, o + H[k][0], H[k][1]]; };
const raw = k => { const [b, o, n] = blobs[k]; return b.slice(o, o + n); };
const image = async k => { const u = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(new Blob([raw(k)], { type:'image/webp' })); }); delete blobs[k]; return new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = u; }); };
const tex = (n, srgb) => { const k = n + srgb; if (!texs.has(k)) texs.set(k, image(n + '.webp').then(im => { let src = im; if (small && im.width >= 512) { src = document.createElement('canvas'); src.width = im.width >> 1; src.height = im.height >> 1; src.getContext('2d').drawImage(im, 0, 0, src.width, src.height); }
  const t = new T.Texture(src); if (srgb) t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso; t.needsUpdate = true; return t; })); return texs.get(k); };
// light bleeds a little past the shadow edge on skin, in red first
const skinShader = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', 'vec3 wr = vec3(.26, .11, .07); vec3 wl = clamp((dot(geometry.normal, directLight.direction) + wr)/(1. + wr), 0., 1.); vec3 irradiance = dotNL*directLight.color; vec3 irrD = mix(vec3(dotNL), wl*wl, .7)*directLight.color;')
  .replace('irradiance *= PI;', 'irradiance *= PI; irrD *= PI;').replace(/reflectedLight\.directDiffuse \+= ([^;]*)irradiance \*/, 'reflectedLight.directDiffuse += $1irrD *')); };
async function material(h) {
  const m = h.tex ? await tex(h.tex, true) : null, n = h.nrm && !small ? await tex(h.nrm, false) : null, mo = !!h.m, o = { map:m, skinning:h.si !== undefined, morphTargets:mo, morphNormals:mo }; if (n) { o.normalMap = n; }
  const S = (x) => new T.MeshStandardMaterial({ ...o, ...x }); let r;
  switch (h.kind) {
    case 'skin': r = S({ roughness:.56, envMapIntensity:.55 }); if (n) r.normalScale.set(.75, .75); r.onBeforeCompile = skinShader; r.customProgramCacheKey = () => 'skin'; break;
    case 'flat': r = S({ color:L(h.col), roughness:.7, envMapIntensity:.05 }); break;
    case 'hair': r = S({ alphaTest:h.beard ? .32 : .42, side:2, roughness:.72, envMapIntensity:.22 }); break;
    case 'brow': case 'lash': r = S({ transparent:true, alphaTest:.03, side:2, roughness:.9, envMapIntensity:.1, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2 }); break;
    case 'teeth': r = S({ roughness:.35, envMapIntensity:.15, color:new T.Color(.86, .82, .76), side:2 }); break;
    case 'tongue': r = S({ roughness:.4, envMapIntensity:.1, color:new T.Color(.6, .5, .5) }); break;
    case 'eye': r = S({ roughness:.08, envMapIntensity:1.1, color:new T.Color(.82, .80, .78) }); break;
    case 'cloth': r = S({ roughness:.88, envMapIntensity:.3, side:2 }); break;
    case 'glass': r = S({ transparent:true, opacity:h.op ?? .12, roughness:.03, metalness:.2, envMapIntensity:2.2, depthWrite:false, color:L(h.col || '#ffffff') }); break;
    default: r = S({ roughness:h.ro ?? .7, metalness:h.me ?? 0, envMapIntensity:h.en ?? .5, side:2, ...(h.col ? { color:L(h.col) } : {}) });
  }
  return r;
}
const protos = {};
const load = id => protos[id] ??= (async () => {
  await pak(base + id + '.json'); const buf = raw(id + '.bin'), jl = new Uint32Array(buf, 0, 1)[0], meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, jl))), o0 = 4 + jl;
  const P = { id, meta, parts:[] }, hand = (g, h, sd) => { // triangles that belong to the arms, for my own view
    const B = meta.bones, ok = B.map(b => /^(uarm|farm|twist|hand|f\d)/.test(b) && b.endsWith(sd)), si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, nv = h.nv, a = new Uint8Array(nv); for (let i = 0; i < nv; i++) { let s = 0; for (let k = 0; k < 4; k++) if (ok[si[i*4 + k]]) s += sw[i*4 + k]; a[i] = s > 150; }
    const ix = g.index.array, out = []; for (let i = 0; i < ix.length; i += 3) if (a[ix[i]] && a[ix[i + 1]] && a[ix[i + 2]]) out.push(ix[i], ix[i + 1], ix[i + 2]); if (!out.length) return null; const q = new T.BufferGeometry(); for (const n of ['position','normal','uv','skinIndex','skinWeight']) q.setAttribute(n, g.attributes[n]); q.setIndex(out); return q; };
  for (const h of meta.parts) {
    const g = new T.BufferGeometry(), nv = h.nv, q = new Uint16Array(buf, o0 + h.p, nv*3), p = new Float32Array(nv*3); for (let i = 0; i < nv*3; i++) p[i] = h.lo[i % 3] + q[i]*h.sc[i % 3];
    const nq = new Int8Array(buf, o0 + h.n, nv*3), n = new Float32Array(nv*3); for (let i = 0; i < nv*3; i++) n[i] = nq[i]/127; const uq = new Uint16Array(buf, o0 + h.u, nv*2), u = new Float32Array(nv*2); for (let i = 0; i < nv*2; i++) u[i] = h.ulo[i % 2] + uq[i]*h.us[i % 2];
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setIndex(new T.BufferAttribute(new Uint16Array(buf, o0 + h.i, h.ni), 1));
    if (h.si !== undefined) { g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(buf, o0 + h.si, nv*4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(buf, o0 + h.sw, nv*4), 4, true)); }
    if (h.m) { const z = new T.BufferAttribute(new Float32Array(nv*3), 3), mp = [], mn = []; g.morphTargetsRelative = true;
      for (const k of MOODS) { const d = h.m[k]; if (!d) { mp.push(z); mn.push(z); continue; } const [c, mx, a, b, e] = d, ix = new Uint16Array(buf, o0 + a, c), dp = new Int16Array(buf, o0 + b, c*3), dn = new Int8Array(buf, o0 + e, c*3), A = new Float32Array(nv*3), N = new Float32Array(nv*3), s = mx/32767; for (let i = 0; i < c; i++) for (let j = 0; j < 3; j++) { A[ix[i]*3 + j] = dp[i*3 + j]*s; N[ix[i]*3 + j] = dn[i*3 + j]/63; } mp.push(new T.BufferAttribute(A, 3)); mn.push(new T.BufferAttribute(N, 3)); }
      g.morphAttributes.position = mp; g.morphAttributes.normal = mn; }
    P.parts.push({ h, g, m:await material(h), a:h.arm ? { L:hand(g, h, 'L'), R:hand(g, h, 'R') } : null });
  }
  return P;
})();
const X = new V(1, 0, 0), Y = new V(0, 1, 0), v1 = new V(), v2 = new V(), v3 = new V(), v4 = new V(), v5 = new V(), v6 = new V(), m1 = new T.Matrix4(), q1 = new Q(), q2 = new Q(), q3 = new Q(), q4 = new Q(), e1 = new T.Euler();
// rotation with +Z along f and +Y leaning to u
const aim = (q, f, u) => { v5.crossVectors(u, f); if (v5.lengthSq() < 1e-8) v5.set(1, 0, 0); v5.normalize(); v6.crossVectors(f, v5).normalize(); m1.makeBasis(v5, v6, v4.copy(f).normalize()); return q.setFromRotationMatrix(m1); };
function make(P, armsOnly) {
  const M = P.meta, J = M.J.map(a => new V(...a)), I = {}; M.bones.forEach((b, i) => I[b] = i); const root = new T.Group(), B = M.bones.map((b, i) => { const o = new T.Bone(); o.name = b; o.position.copy(J[i]); if (M.par[i] >= 0) o.position.sub(J[M.par[i]]); return o; }); B.forEach((b, i) => M.par[i] >= 0 ? B[M.par[i]].add(b) : root.add(b));
  root.updateMatrixWorld(true); const inv = J.map(j => new T.Matrix4().makeTranslation(-j.x, -j.y, -j.z)), sk = new T.Skeleton(B, inv), infl = new Array(MOODS.length).fill(0), R = { P, root, B, I, J, infl, eyes:[], hat:new T.Group(), meshes:[], mouth:[], arms:{} }, head = B[I.head]; R.head = head; const hj = J[I.head]; head.add(R.hat); R.hat.position.copy(hj).negate();
  for (const { h, g, m, a } of P.parts) {
    if (armsOnly) { if (!a?.[armsOnly]) continue; const o = new T.SkinnedMesh(a[armsOnly], m); o.frustumCulled = false; root.add(o); o.bind(sk, new T.Matrix4()); R.meshes.push(o); continue; }
    if (h.at) { const e = new T.Mesh(g, m); e.position.fromArray(h.at).sub(hj); head.add(e); R.eyes.push(e); continue; }
    if (h.hat || h.on) { const o = new T.Mesh(g, m); if (h.hat) R.hat.add(o); else { const b = I[h.on]; o.position.copy(J[b]).negate(); B[b].add(o); } o.castShadow = h.kind != 'glass'; o.receiveShadow = true; if (h.kind == 'glass') o.renderOrder = 5; R.meshes.push(o); continue; }
    const o = new T.SkinnedMesh(g, m); o.name = h.name; o.frustumCulled = false; o.castShadow = !/brow|lash|teeth|tongue|flat/.test(h.kind); o.receiveShadow = !/brow|lash/.test(h.kind); if (/brow|lash/.test(h.kind)) o.renderOrder = 2; root.add(o); o.bind(sk, new T.Matrix4()); if (h.m) o.morphTargetInfluences = infl; if (/teeth|tongue|flat/.test(h.kind)) R.mouth.push(o); R.meshes.push(o);
  }
  // arm rest frames: x is -1 for the seat's right hand (negative side), +1 for the left
  for (const [x, s] of [[1, 'L'], [-1, 'R']]) { const S = J[I['uarm.' + s]], E = J[I['farm.' + s]], W = J[I['hand.' + s]], side = Math.sign(S.x) == x ? s : s == 'L' ? 'R' : 'L'; R.arms[x] = armRest(side); }
  function armRest(s) { const S = J[I['uarm.' + s]], E = J[I['farm.' + s]], W = J[I['hand.' + s]], pole = new V(0, 0, -1), f = new V(...M.hand[s].f), u = new V(...M.hand[s].u), a = { s, S, E, W, l1:S.distanceTo(E), l2:E.distanceTo(W), qu:new Q(), qf:new Q(), qh:new Q(), f, u, fing:[], cl:B[I['clav.' + s]], ub:B[I['uarm.' + s]], fb:B[I['farm.' + s]], tb:B[I['twist.' + s]], hb:B[I['hand.' + s]] };
    aim(a.qu, v1.subVectors(E, S), pole).invert(); aim(a.qf, v1.subVectors(W, E), pole).invert(); aim(a.qh, f, u).invert(); a.fd = v1.subVectors(W, E).normalize().clone();
    const across = J[I['f51.' + s]].clone().sub(J[I['f21.' + s]]).normalize(); // index to little finger
    for (let i = 1; i <= 5; i++) { const b = [1, 2, 3].map(j => B[I[`f${i}${j}.${s}`]]), d = J[I[`f${i}2.${s}`]].clone().sub(J[I[`f${i}1.${s}`]]).normalize(), to = i == 1 ? u.clone().multiplyScalar(-.55).addScaledVector(across, .85).normalize() : u.clone().negate(); a.fing.push({ b, ax:new V().crossVectors(d, to).normalize(), sp:u.clone() }); } a.across = across; return a; }
  return R;
}
// spine, legs, neck and head
function pose(R, o) { const { B, I } = R, r = (b, x, y=0, z=0) => B[I[b]].rotation.set(x, y, z), h = o.hunch || 0;
  r('hips', -.10); r('spineA', .06 + h*.3, 0, o.side*.3 || 0); r('spineB', .07 + h*.4 + (o.br || 0), o.tw*.4 || 0, o.side*.3 || 0); r('chest', .05 + h*.3 - (o.br || 0)*.5, o.tw*.6 || 0, 0);
  const c = -.08 - h; r('neck', o.hp*.42 + c*.5, o.hy*.4, o.hz*.4); r('head', o.hp*.58 + c*.5, o.hy*.6, o.hz*.6);
  for (const s of 'LR') { const k = Math.sign(R.J[I['thigh.' + s]].x); r('thigh.' + s, -1.42, 0, k*.16); r('calf.' + s, 1.38 + k*.06); r('foot.' + s, .02); } }
const chain = ['hips','spineA','spineB','chest'];
function chest(R) { const c = R.cq ??= new Q(), p = R.cp ??= new V(); c.identity(); p.set(0, 0, 0); for (const n of chain) { const b = R.B[R.I[n]]; p.add(v1.copy(b.position).applyQuaternion(c)); c.multiply(b.quaternion); } }
// h: wrist target, f: finger direction, u: back of the hand, all in body space; pole: where the elbow points
function arm(R, x, h, f, u, pole, curl, thumb, wave, t) {
  const a = R.arms[x], qc = R.cq, pc = R.cp; // clavicle follows far or high targets
  v1.copy(a.cl.position).applyQuaternion(qc).add(pc); const cp = R.kp ??= new V(); cp.copy(v1); v2.subVectors(h, cp); const far = clamp((v2.length() - .62)/.35, 0, 1), up = clamp((h.y - cp.y)/.5, -.2, 1), sx = Math.sign(a.S.x); a.cl.rotation.set(0, -sx*far*.32, sx*(up*.34));
  q1.copy(qc).multiply(a.cl.quaternion); const S = R.ks ??= new V(); S.copy(a.ub.position).applyQuaternion(q1).add(cp);
  const D = R.kd ??= new V(), tg = R.kt ??= new V(); tg.copy(h); D.subVectors(tg, S); let d = D.length(); const mx = (a.l1 + a.l2)*.992; if (d > mx) { D.multiplyScalar(mx/d); d = mx; tg.copy(S).add(D); } const mn = Math.abs(a.l1 - a.l2)*1.1 + .06; if (d < mn) d = mn;
  const c1 = (a.l1*a.l1 + d*d - a.l2*a.l2)/(2*d), kn = Math.sqrt(Math.max(0, a.l1*a.l1 - c1*c1)); D.normalize(); const K = R.kk ??= new V(); K.copy(pole).addScaledVector(D, -pole.dot(D)).normalize(); const E = R.ke ??= new V(); E.copy(S).addScaledVector(D, c1).addScaledVector(K, kn);
  aim(q2, v1.subVectors(E, S), K).multiply(a.qu); a.ub.quaternion.copy(q3.copy(q1).invert().multiply(q2)); // upper arm
  aim(q3, v1.subVectors(tg, E), K).multiply(a.qf); a.fb.quaternion.copy(q4.copy(q2).invert().multiply(q3)); // forearm
  aim(q2, f, u).multiply(a.qh); q4.copy(q3).invert().multiply(q2); a.hb.quaternion.copy(q4); // hand, and half of its twist goes to the forearm
  const w = a.fd.x*q4.x + a.fd.y*q4.y + a.fd.z*q4.z, n = Math.hypot(w, q4.w) || 1, ang = 2*Math.atan2(w/n, q4.w/n), tw = Math.atan2(Math.sin(ang), Math.cos(ang)); a.tb.quaternion.setFromAxisAngle(a.fd, tw*.55);
  for (let i = 0; i < 5; i++) { const F = a.fing[i], k = i ? curl*(1 + (i - 2.5)*.07) - (wave ? Math.max(0, Math.sin(t*wave - i*.7))*.22 : 0) : thumb, z = i ? [.95, 1.15, .75] : [.35, .55, .75]; for (let j = 0; j < 3; j++) F.b[j].quaternion.setFromAxisAngle(F.ax, k*z[j]); if (i) F.b[0].quaternion.premultiply(q4.setFromAxisAngle(F.sp, (2.5 - i)*.05*sx*(1 - clamp(curl, 0, 1)))); }
}
return { pak, raw, image, MOODS, MI, load, make, pose, chest, arm, L, set(o) { if (o.base) base = o.base; if ('small' in o) small = o.small; if (o.aniso) aniso = o.aniso; } };
})();
