import { data, gsap, ScrollTrigger, SplitText, Flip, RM, TOUCH, $, $$, esc, cost, img, clamp, filters, carousel, start, pacer, tint as tone } from './shared/kit.js';
import { THREE } from './shared/vendor/vendor.js';
import { loadEnv } from './shared/env.js';
import { Toy } from './squish.js';
import { Bucket } from './bucket.js';
import { Backdrop } from './backdrop.js';

/* ---------- colour ---------- */
const DARK = '#25104a', CREAM = '#fff6e6';
const G = { Bubblegum: ['#ff8cc6', DARK], Sky: ['#4cc3ff', DARK], Lime: ['#b6ee3b', DARK], Tangerine: ['#ff9a3d', DARK], Grape: ['#5b2fe0', CREAM] };
const NEXT = { Sky: 'Lime', Bubblegum: 'Sky', Lime: 'Bubblegum', Tangerine: 'Sky', Grape: 'Tangerine' };
let theme = 'Sky', zone = 'a', can = 'Bubblegum', mood = data.moods[0];
const colour = (z) => z === 'cream' ? [CREAM, DARK] : G[z === 'a' ? theme : z === 'b' ? NEXT[theme] : mood.bg];
const back = new Backdrop($('#paint'), G.Sky[0]);
const ink = ([bg, fg], late = 0) => { const s = document.documentElement.style; const f = () => { s.setProperty('--bg', bg); s.setProperty('--ink', fg); }; late && !RM ? setTimeout(f, late) : f(); };
function show(z, from) { zone = z; const c = colour(z); RM ? back.set(c[0]) : back.to(c[0], from); ink(c, from ? 260 : 420); tint(c); }

/* ---------- content ---------- */
$('#grid').innerHTML = data.products.map((p) => `<article class="tile" style="--k:${tone(p)}" data-id="${p.id}">${p.badge ? `<span class="b">${esc(p.badge)}</span>` : ''}<button type="button" class="pic" data-open="${p.id}" aria-label="See ${esc(p.title)} and its safety passport"><img src="${img(p.image)}" alt="${esc(p.alt)}" loading="lazy" width="900" height="900"></button><div class="t"><h3>${esc(p.title)}</h3><p class="p">${cost(p)}, ages ${p.age} and up</p></div><button type="button" class="btn" data-add="${p.id}" aria-label="Add ${esc(p.title)} to basket">Add to basket</button></article>`).join('');
$('#checks').innerHTML = data.checks.map(([a, b]) => `<li><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="17"/><path d="M10 19l6 6 11-13"/></svg><b>${esc(a)}</b>${esc(b)}</li>`).join('');
const blob = '<path class="bl" d="M60 122c-24 0-40-12-40-36 0-30 22-54 60-54s60 24 60 54c0 24-16 36-40 36z" fill="#fff6e6"/><circle cx="62" cy="80" r="6"/><circle cx="98" cy="80" r="6"/>', mouth = (d) => `<path d="${d}" fill="none" stroke="#25104a" stroke-width="5" stroke-linecap="round"/>`;
const ART = [`<g class="hot">${blob}${mouth('M70 100q10-10 20 0')}<path d="M52 22q-8-8 0-16M80 18q-8-8 0-16M108 22q-8-8 0-16" fill="none" stroke="#25104a" stroke-width="6" stroke-linecap="round"/></g>`, `<g class="cold">${blob}${mouth('M66 98l6-5 6 5 6-5 6 5 4-4')}<path d="M20 124h120M150 40v36M134 49l32 18M166 49l-32 18" stroke="#25104a" stroke-width="6" stroke-linecap="round" fill="none"/></g>`, `<g class="paint">${blob}${mouth('M72 98h16')}<g><rect x="138" y="52" width="26" height="42" rx="8" fill="#25104a"/><rect x="145" y="20" width="12" height="36" rx="5" fill="#fff6e6"/><path d="M110 58q22-22 38-34" stroke="#25104a" stroke-width="6" stroke-linecap="round" fill="none"/></g></g>`, `<g class="split">${blob}${mouth('M70 100q10-8 20 0')}<path d="M80 34l-8 14 14 8-10 14" fill="none" stroke="#25104a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M124 108q18-2 26 12-14 8-30 2z" fill="#25104a"/></g>`];
$('#hates').innerHTML = data.rules.map(([a, b], i) => `<li style="--k:${['#ff9a3d', '#4cc3ff', '#ff8cc6', '#b6ee3b'][i]}"><svg viewBox="0 0 180 130" aria-hidden="true" fill="#25104a">${ART[i]}</svg><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('');
$('#quotes').innerHTML = data.reviews.map((r, i) => `<figure style="--k:${['#ff8cc6', '#b6ee3b', '#4cc3ff', '#ff9a3d'][i]}"><blockquote>${esc(r.quote)}</blockquote><figcaption><b>${esc(r.name)}</b><br>${esc(r.about)}</figcaption></figure>`).join('');
$('#cans').innerHTML = Object.entries(G).map(([n, [k]]) => `<button type="button" style="--k:${k}" aria-label="${n}" aria-pressed="${n === can}" data-can="${n}"></button>`).join('');
$('#feel').innerHTML = data.moods.map((d, i) => `<button type="button" data-mood="${i}" aria-pressed="${!i}">${d.label}</button>`).join('');
$('#wt').textContent = Array(6).fill('Squash   Squeeze   Let go   Boing   ').join('');
carousel($('#quotes'));
filters($('#filters'), () => $$('.tile'), (apply) => {
  if (RM) return apply(); const s = Flip.getState('.tile'); apply();
  Flip.from(s, { duration: .75, ease: 'back.out(1.3)', absolute: true, onEnter: (e) => gsap.fromTo(e, { scale: 0 }, { scale: 1, duration: .6, ease: 'back.out(1.7)', stagger: .03 }), onLeave: (e) => gsap.to(e, { scale: 0, duration: .25 }) });
});
start();

/* ---------- jelly lettering ---------- */
const jelly = []; let px = -999, py = -999, pvx = 0;
addEventListener('pointermove', (e) => { pvx = e.clientX - px; px = e.clientX; py = e.clientY; });
function letters() {
  if (RM) return;
  $$('.jelly').forEach((h, n) => {
    const s = new SplitText(h, { type: 'words,chars', wordsClass: 'wd', charsClass: 'ch' }), L = { h, on: false, c: s.chars.map((el) => ({ el, y: 0, v: 0, r: 0, w: 0 })) }; jelly.push(L);
    ScrollTrigger.create({ trigger: h, start: 'top bottom', end: 'bottom top', onToggle: (t) => { L.on = t.isActive; } });
    if (n) ScrollTrigger.create({ trigger: h, start: 'top 88%', once: true, onEnter: () => { L.busy = true; gsap.from(s.chars, { y: () => -innerHeight * .5 - Math.random() * 160, rotation: () => (Math.random() - .5) * 90, duration: .62, ease: 'power2.in', stagger: { each: .022, from: 'random' }, onComplete: () => { L.busy = false; } }); L.c.forEach((c, i) => setTimeout(() => { c.v = 7; }, 620 + Math.random() * 300)); } });
  });
}
/** Every letter is a weight on a spring: squash, stretch, lean. */
function wobble(dt) {
  for (const L of jelly) { if (!L.on || L.busy) continue; const k = Math.min(1, dt * 60);
    for (const c of L.c) { if (!c.bx) { const b = c.el.getBoundingClientRect(); c.bx = b.left + b.width / 2; c.by = b.top + scrollY + b.height / 2; c.bs = b.height; }
      const dx = px - c.bx, dy = py - (c.by - scrollY), d = Math.hypot(dx, dy), near = clamp(1 - d / (c.bs * 1.1)); if (near) { c.v += near * Math.min(3, Math.abs(pvx) * .12) * k; c.w += near * clamp(pvx * .05, -3, 3) * k; }
      c.v += (-c.y * .16 - c.v * .11) * k; c.y += c.v * k; c.w += (-c.r * .14 - c.w * .12) * k; c.r += c.w * k; const q = c.y * .022; c.el.style.transform = Math.abs(c.y) + Math.abs(c.r) + Math.abs(c.v) < .02 ? '' : `rotate(${c.r.toFixed(2)}deg) scale(${(1 + q * .8).toFixed(3)},${(1 - q).toFixed(3)})`; } }
  pvx *= .8;
}
const shake = (x, y, f) => jelly.forEach((L) => L.on && L.c.forEach((c) => { const d = Math.hypot(x - (c.bx || 0), y - (c.by - scrollY || 0)); setTimeout(() => { c.v += f * 9 * Math.exp(-d / 900); c.w += (Math.random() - .5) * 5 * f; }, d * .35); }));
addEventListener('resize', () => jelly.forEach((L) => L.c.forEach((c) => { c.bx = 0; })));

/* ---------- toys ---------- */
const phone = () => innerWidth < 760, slim = () => innerWidth <= 1000, cv = $('#toys');
let ren, scene, cam, bucket, toy, test, feel, plate, pals = [], drops, strand, live = false, stage = 'hero';
const CAST = ['Capybara', 'Axolotl', 'Highland cow', 'Frog', 'Duck', 'Dumpling', 'Cloud']; let who = 0;
const S = { y: .62, x: 0, tilt: 0, spin: 0, ty: .62, tt: 0, held: false, wet: false, sc: 1, wave: 0 };
// on a phone the toy sits in the gap the layout leaves for it
const heroY = () => { const g = $('#grab').getBoundingClientRect(), t = $('#top').getBoundingClientRect().top; return (g.top - t + g.height * .60) / cv.clientHeight - .5; };
const eye = {}, VIEW = {
  hero: () => phone() ? { px: 0, py: 4.2, pz: 15.6, ay: .3, sx: .02, sy: heroY() } : { px: 0, py: 2.7, pz: 10.4, ay: .5, sx: .255, sy: -.03 },
  test: () => phone() ? { px: 0, py: 2.4, pz: 14.5, ay: .7, sx: 0, sy: innerHeight < 740 ? -.20 : -.17 } : { px: 0, py: 1.9, pz: innerWidth < 1000 ? 13 : 8.6, ay: .85, sx: .25, sy: .02 },
  mood: () => phone() ? { px: 0, py: 2.0, pz: 12.5, ay: .7, sx: 0, sy: -.20 } : { px: 0, py: 1.7, pz: innerWidth < 1000 ? 11.5 : 7.3, ay: .75, sx: .25, sy: .02 },
  contact: () => slim() ? { px: 0, py: 1.6, pz: phone() ? 13 : 11, ay: .6, sx: 0, sy: innerHeight < 740 ? .12 : .05 } : { px: 0, py: 1.6, pz: 9.6, ay: .7, sx: -.20, sy: .19 },
};
function tint(c) { if (bucket) bucket.shade.color.set(c[1] === CREAM ? '#12063a' : c[1]); }
async function init() {
  ren = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }); ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = 1.05; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFShadowMap;
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, .1, 50); scene.environment = await loadEnv(ren, 'studio'); scene.environmentIntensity = .55; scene.environmentRotation.y = 1.2;
  const key = new THREE.DirectionalLight('#fff6e8', 2.3); key.position.set(-3.5, 6, 4.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 }); key.shadow.radius = 6; key.shadow.bias = -.0008; key.shadow.normalBias = .03; scene.add(key, new THREE.HemisphereLight('#ffffff', '#ffd6ee', 1.15));
  bucket = new Bucket(DARK); scene.add(bucket.group, bucket.floor); fill(can);
  toy = new Toy().build(CAST[0]); ren.localClippingEnabled = true; toy.mat.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 99)]; test = new Toy().build('Dumpling'); feel = new Toy().build(mood.toy); scene.add(toy.group, test.group, feel.group);
  // the press: a clear lid, so you can watch the face get flatter
  plate = new THREE.Group(); const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, .16, 96), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .12, clearcoat: 1, transparent: true, opacity: .42 })), rod = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 6, 40), new THREE.MeshPhysicalMaterial({ color: '#25104a', roughness: .3, clearcoat: 1 })), cap = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, .22, 48), rod.material); disc.position.y = .08; rod.position.y = 3.2; cap.position.y = .27; disc.castShadow = rod.castShadow = true; plate.add(disc, rod, cap); scene.add(plate);
  const lathe = Array.from({ length: 21 }, (_, i) => { const t = i / 20; return new THREE.Vector2(.18 + .82 * Math.pow(Math.abs(t - .45) / .55, 2.2), t); }); strand = new THREE.Mesh(new THREE.LatheGeometry(lathe, 24), bucket.mat); strand.visible = false; scene.add(strand);
  drops = { m: new THREE.InstancedMesh(new THREE.SphereGeometry(1, 22, 16), new THREE.MeshPhysicalMaterial({ roughness: .22, clearcoat: 1 }), 130), i: 0, a: Array.from({ length: 130 }, () => ({ p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3(), s: 0 })) }; drops.a.forEach((_, i) => drops.m.setColorAt(i, new THREE.Color(G[can][0]))); drops.m.castShadow = true; drops.m.frustumCulled = false; scene.add(drops.m);
  pals = ['Frog', 'Highland cow'].map((n) => { const p = new Toy().build(n); scene.add(p.group); return p; });
  Object.assign(eye, VIEW.hero()); live = true;
}
const col = new THREE.Color();
function fill(n) { can = n; gsap.killTweensOf(bucket.mat.color); col.set(G[n][0]); const t = { r: col.r, g: col.g, b: col.b, duration: RM ? 0 : .6 }; gsap.to(bucket.mat.color, t); gsap.to(bucket.rim.material.color, { ...t }); $$('#cans button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.can === n)); if (!RM) for (let i = 0; i < 5; i++) bucket.poke(Math.random() - .5, Math.random() - .5, .25, -.05); }
function splash(n, r, f) { col.set(G[can][0]); for (let i = 0; i < n; i++) { const j = drops.i++ % 130, d = drops.a[j], a = i / n * 6.283 + Math.random() * .4; d.p.set(S.x + Math.cos(a) * r, .04, Math.sin(a) * r); const o = (.5 + Math.random() * 1.2) * f; d.v.set(Math.cos(a) * o, (2.0 + Math.random() * 2.6) * f, Math.sin(a) * o); d.s = .02 + Math.random() * Math.random() * .055; drops.m.setColorAt(j, col); } drops.m.instanceColor.needsUpdate = true; }
function drip() { col.set(G[can][0]); const j = drops.i++ % 130, d = drops.a[j], a = Math.random() * 6.283, r = .5; d.p.set(S.x + Math.cos(a) * r, S.y - .02, Math.sin(a) * r); d.v.set(0, -.2, 0); d.s = .022 + Math.random() * .025; drops.m.setColorAt(j, col); drops.m.instanceColor.needsUpdate = true; }
const screen = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * cv.clientHeight]; };
const say = (t) => { $('#hint').textContent = t; }, nice = () => toy.name.toLowerCase();
let dripping = 0, prevY = .62, squashes = 0;
function dipped() { // out it comes, and the page takes the colour
  theme = can; const at = screen(S.x, .1, 0); show(zone, at); if (!RM) shake(at[0], at[1], 1); dripping = 1.6; toy.kick(-2.4);
  const list = toy.dips.map((d) => d.name.toLowerCase()); say(list.length > 1 ? `A ${nice()} in ${list.slice(0, -1).join(', ')} and ${list.at(-1)}. Very fancy.` : `One ${list[0]} ${nice()}. Try another colour on top.`);
  $('#hello').textContent = `Your ${list.join(' and ')} ${nice()} says hello.`; $('#hello').hidden = false;
}
const CHEER = ['Boing', 'Again', 'It likes that', 'Flat as a pancake', 'And back it comes'];
function let_go(x, y) { toy.want = 0; toy.press = 0; if (!RM) { toy.kick(-3.2); shake(x ?? innerWidth * .7, y ?? innerHeight * .5, .55); } say(CHEER[squashes++ % CHEER.length]); }
function dunk() { if (!live || S.auto) return; S.held = false; S.auto = gsap.timeline({ onComplete: () => { S.auto = null; } }).to(S, { ty: 1.15, tt: (Math.random() - .5) * .5, duration: .35, ease: 'power2.out' }).to(S, { ty: -.94, duration: .42, ease: 'power3.in' }).to(S, { ty: -.96, duration: .35 }).to(S, { ty: .95, duration: .7, ease: 'power2.inOut' }).to(S, { ty: .62, tt: 0, duration: .9, ease: 'elastic.out(1,.6)' }); if (RM) S.auto.timeScale(2); }
$('#dunk').onclick = dunk; $('#cans').onclick = (e) => { const b = e.target.closest('[data-can]'); if (b && live) fill(b.dataset.can); };
// squash with a hold, a tap or the keyboard
const sb = $('#squash'); let holding = 0, leaving = false;
const down = () => { if (!live || S.auto || holding) return; holding = performance.now(); toy.want = .56; say('Hold it, hold it'); }, up = () => { if (!holding || leaving) return; leaving = true; setTimeout(() => { holding = 0; leaving = false; let_go(); }, RM ? 700 : Math.max(0, 340 - (performance.now() - holding))); };
sb.addEventListener('pointerdown', down); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) sb.addEventListener(n, up); sb.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(); }); sb.addEventListener('keyup', up); sb.addEventListener('blur', up); sb.addEventListener('click', (e) => { if (e.detail === 0 && !holding && toy.want === 0 && performance.now() - (sb.last || 0) > 500) { down(); up(); } sb.last = performance.now(); });
$('#next').onclick = () => { if (!live || S.auto) return; who = (who + 1) % CAST.length; const sw = () => { toy.build(CAST[who]); say(`Meet the ${nice()}. Poke it, or pull it down into the bucket.`); }; RM ? sw() : gsap.timeline().to(S, { sc: .01, spin: '-=4', duration: .28, ease: 'back.in(1.6)' }).add(sw).set(S, { spin: 5 }).to(S, { sc: 1, spin: 0, duration: 1, ease: 'elastic.out(1,.5)' }).add(() => toy.kick(3), '-=.8'); };
const grab = $('#grab'), ray = new THREE.Raycaster(), at2 = new THREE.Vector2(); let gx = 0, gy = 0, moved = 0;
grab.addEventListener('pointerdown', (e) => { if (S.auto || !live) return; grab.setPointerCapture(e.pointerId); S.held = true; gx = e.clientX; gy = e.clientY; moved = 0;
  const b = cv.getBoundingClientRect(); at2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(at2, cam); const h = ray.intersectObject(toy.mesh)[0]; if (h) { toy.poke(h.point, h.face.normal.clone().transformDirection(toy.mesh.matrixWorld)); toy.press = .34; toy.want = .16; } });
grab.addEventListener('pointermove', (e) => { if (!S.held) return; const k = 5.2 / innerHeight; moved += Math.abs(e.clientY - gy) + Math.abs(e.clientX - gx); if (moved > 14) { toy.press = .12; toy.want = 0; } S.ty = clamp(S.ty - (e.clientY - gy) * k, -.98, 1.35); S.tt = clamp(S.tt - (e.clientX - gx) * .006, -.62, .62); toy.lt = clamp(toy.lt - (e.clientX - gx) * .004, -.4, .4); gx = e.clientX; gy = e.clientY; });
for (const n of ['pointerup', 'pointercancel']) grab.addEventListener(n, (e) => { if (!S.held) return; S.held = false; toy.lt = 0; if (moved <= 14) let_go(e.clientX, e.clientY); toy.press = toy.want = 0; gsap.to(S, { ty: .62, tt: 0, duration: .8, ease: 'power2.out' }); });

/* ---------- feelings ---------- */
let mt = 0, hop = 0;
function setMood(i, first) { mood = data.moods[i]; mt = 0; hop = 0; $$('#feel button').forEach((b, n) => b.setAttribute('aria-pressed', n === i)); $('#m-title').textContent = mood.title; $('#m-text').textContent = mood.text; const p = data.products.find((x) => x.id === mood.product), b = $('#m-add'); b.dataset.add = p.id; delete b.dataset.t; b.textContent = `Add to basket, ${cost(p)}`; b.setAttribute('aria-label', `Add the ${p.title.toLowerCase()} to basket, ${cost(p)}`); $('#breath').textContent = ''; if (first || !live) return; feel.build(mood.toy); feel.sq = .5; feel.kick(-6); const f = $(`#feel [data-mood="${i}"]`).getBoundingClientRect(); show('c', [f.left + f.width / 2, f.top + f.height / 2]); }
$('#feel').onclick = (e) => { const b = e.target.closest('[data-mood]'); if (b) setMood(+b.dataset.mood); }; setMood(0, true);
/** Every feeling moves the toy its own way. */
function moody(dt) {
  mt += dt; const g = feel.group; let y = 0, s = 1, turn = Math.sin(mt * .5) * .3; feel.want = 0; feel.lt = 0;
  if (RM) { g.position.set(0, 0, 0); g.rotation.set(0, -.25, 0); g.scale.setScalar(1.05); if (mood.id === 'worried') $('#breath').textContent = 'In for four, out for four'; return; }
  if (mood.id === 'worried') { const c = mt % 8, inn = c < 4, k = inn ? c / 4 : 1 - (c - 4) / 4, e = k * k * (3 - 2 * k); s = .84 + e * .38; feel.want = .10 - e * .16; turn *= .5; const w = inn ? 'Breathe in' : 'Breathe out'; if ($('#breath').textContent !== w) $('#breath').textContent = w; }
  else if (mood.id === 'wriggly') { const c = mt % 1.5; if (c < .42) feel.want = .5; else { const a = (c - .42) / .72; if (a < 1) { y = 4 * a * (1 - a) * 1.05; feel.want = -.16; hop = 1; } else if (hop) { hop = 0; feel.kick(5.5); } } }
  else if (mood.id === 'bored') { const c = mt * 3.4; feel.lt = Math.sin(c) * .34; turn = Math.sin(c * .5) * .5; feel.want = mt % 7.4 > 6.6 ? .55 : .05 + Math.abs(Math.cos(c)) * .10; }
  else { const c = mt % 7, k = c < 3 ? c / 3 : c < 4 ? 1 : 1 - (c - 4) / 3; feel.want = .48 * k * k * (3 - 2 * k); turn *= .4; }
  g.position.set(0, y, 0); g.rotation.set(0, turn, 0); g.scale.setScalar(s * 1.05);
}

/* ---------- each frame ---------- */
let tested = 0, popped = false;
function step(dt, t) {
  const v = VIEW[stage](), k = stage === step.was ? 1 - Math.exp(-3.6 * dt) : 1; step.was = stage; for (const a in v) eye[a] += (v[a] - (eye[a] ?? v[a])) * k;
  const hero = stage === 'hero', vy = (S.y - prevY) / Math.max(dt, .001);
  bucket.group.visible = hero; toy.group.visible = hero || stage === 'contact'; test.group.visible = plate.visible = stage === 'test'; feel.group.visible = stage === 'mood'; pals.forEach((p) => { p.group.visible = stage === 'contact' && !slim(); }); drops.m.visible = hero; bucket.floor.position.y = hero ? -1.25 : 0; strand.visible = false; toy.mat.clippingPlanes[0].constant = hero ? .15 : 99;
  if (hero) {
    S.y += (S.ty - S.y) * Math.min(1, dt * 16); S.tilt += (S.tt - S.tilt) * Math.min(1, dt * 10); const nowv = (S.y - prevY) / Math.max(dt, .001);
    if (!RM && !holding && !toy.press) toy.want = clamp(-nowv * .035, -.24, .2); const idle = !S.held && !S.auto && !RM ? Math.sin(t * 1.4) * .05 : 0, g = toy.group;
    g.position.set(S.x, S.y + idle, 0); g.rotation.set(S.tilt * .25, 0, S.tilt); g.rotateY(S.spin + (RM ? -.3 : Math.sin(t * .6) * .38 - .12)); g.scale.setScalar(S.sc * .96); g.updateMatrixWorld();
    const inside = S.y < 0; if (inside && prevY >= 0) { toy.begin(can, G[can][0]); S.wet = true; const f = clamp(-nowv / 5, .35, 1.25); splash(RM ? 0 : Math.round(16 + f * 34), .7, f); bucket.poke(0, 0, .6, -.10 * f); toy.kick(3 * f); say('In it goes'); }
    if (inside) { toy.soak(0); bucket.poke(S.x, 0, .7, clamp(nowv * .003, -.012, .012)); }
    if (!inside && prevY < 0 && S.wet) { S.wet = false; bucket.poke(0, 0, .3, .07); dipped(); }
    if (dripping > 0) { dripping -= dt; if (!RM && Math.random() < dt * 22 * dripping) drip(); }
    const gap = S.y + idle; strand.visible = !RM && dripping > .4 && gap > .02 && gap < .85; if (strand.visible) { const w = .30 * Math.pow(1 - gap / .85, 1.5) + .012; strand.scale.set(w, gap + .06, w); strand.position.set(S.x, -.03, 0); }
    bucket.step(dt); prevY = S.y; toy.step(dt, RM);
    const M = step.M ||= new THREE.Matrix4(); drops.a.forEach((d, i) => { if (d.s) { d.v.y -= 9 * dt; d.p.addScaledVector(d.v, dt); if (d.v.y < 0 && d.p.y < .02 && Math.hypot(d.p.x, d.p.z) < 1.1) { bucket.poke(d.p.x, d.p.z, .09, -d.s * 1.6); d.s = 0; } if (d.p.y < -3) d.s = 0; } const l = 1 + Math.min(1.1, Math.abs(d.v.y) * .16); M.makeScale(d.s, d.s * l, d.s).setPosition(d.p); drops.m.setMatrixAt(i, M); }); drops.m.instanceMatrix.needsUpdate = true;
  } else if (stage === 'test') { // scrolling lowers the press; near the end it lets go
    const p = RM ? .55 : tested, e = clamp((p - .06) / .70), s = .66 * e * e * (3 - 2 * e), out = p > .84;
    test.want = out ? 0 : s; if (out && !popped) { popped = true; if (!RM) { test.kick(-7); shake(innerWidth * .72, innerHeight * .5, 1); } } if (p < .8) popped = false; if (!out) { test.sq = Math.max(test.sq, s - .01); }
    test.step(dt, RM); test.group.rotation.y = -.25 + (RM ? 0 : Math.sin(t * .5) * .06); test.group.scale.setScalar(1.12);
    const lift = out ? 2.6 : p < .06 ? .9 * (1 - p / .06) : 0, py = test.H * 1.12 * (1 - (out ? 0 : test.sq)) + lift; plate.y = (plate.y ?? py) + (py - (plate.y ?? py)) * (RM ? 1 : out ? 1 - Math.exp(-14 * dt) : 1); plate.position.y = plate.y;
    const w = out ? 'Good as new' : `${Math.round(Math.max(0, test.sq) * 100)}% flat`; if ($('#flat').textContent !== w) $('#flat').textContent = w;
  } else if (stage === 'mood') { moody(dt); feel.step(dt, RM); }
  else { const g = toy.group; toy.want = 0; if (!RM && t % 3.2 < dt) toy.kick(4.5); toy.step(dt, RM); g.position.set(0, 0, 0); g.rotation.set(0, RM ? -.2 : Math.sin(t * .7) * .4, 0); g.scale.setScalar(slim() ? 1.1 : 1); pals.forEach((p, i) => { if (!RM && (t + 1 + i) % 3.2 < dt) p.kick(4.5); p.step(dt, RM); p.group.position.set(i ? 1.75 : -1.75, 0, -.7); p.group.rotation.y = (i ? -.4 : .4) + (RM ? 0 : Math.sin(t * .7 + i) * .15); p.group.scale.setScalar(.82); }); }
}
let odd = 0;
function render() { if (!ren.shadowMap.autoUpdate) ren.shadowMap.needsUpdate = (odd ^= 1) === 0; cam.position.set(eye.px, eye.py, eye.pz); cam.lookAt(0, eye.ay, 0); cam.setViewOffset(innerWidth, cv.clientHeight, -eye.sx * innerWidth, -eye.sy * cv.clientHeight, innerWidth, cv.clientHeight); ren.render(scene, cam); }

/* ---------- scroll ---------- */
// on a phone the words go first, so the press has the screen to itself
if (innerWidth < 760) $('#safe').prepend($('.safe-top'));
function scrolls() {
  $$('[data-bg]').forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: (t) => { if (t.isActive && zone !== s.dataset.bg) show(s.dataset.bg); } }));
  const nav = $('.nav'); let last = 0; ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { const y = s.scroll(); if (Math.abs(y - last) > 6) { nav.classList.toggle('up', y > last && y > 160); last = y; } nav.classList.toggle('solid', y > 160); } });
  if (RM) return;
  const lead = () => (phone() ? $('.safe-top').offsetHeight : 0); ScrollTrigger.create({ trigger: '#safe', start: () => `top+=${lead()} top`, end: 'bottom bottom', onUpdate: (s) => { tested = s.progress; }, onRefresh: (s) => { tested = s.progress; } });
  const tl = gsap.timeline({ scrollTrigger: { trigger: '#safe', start: () => `top+=${lead()} 20%`, end: 'bottom 130%', scrub: .5 } }); $$('#checks li').forEach((l, i) => { tl.from(l, { x: -60, scale: .7, opacity: 0, duration: 1, ease: 'back.out(2)', transformOrigin: '0 50%' }, i * .9).fromTo($('svg', l), { '--o': 40 }, { '--o': 0, duration: .5, ease: 'none' }, i * .9 + .7); });
  $$('.tile').forEach((t) => { const p = $('.pic img', t); gsap.from(t, { y: 90, scale: .8, duration: .9, ease: 'back.out(1.6)', scrollTrigger: { trigger: t, start: 'top 98%' } });
    if (!TOUCH) { t.addEventListener('pointerenter', () => gsap.timeline().to(p, { scaleY: .74, scaleX: 1.12, duration: .12, overwrite: true }).to(p, { scaleY: 1.04, scaleX: 1.02, y: -8, duration: .9, ease: 'elastic.out(1.3,.35)' })); t.addEventListener('pointerleave', () => gsap.to(p, { scaleX: 1, scaleY: 1, y: 0, duration: .7, ease: 'elastic.out(1,.5)', overwrite: true })); }
    p.parentElement.addEventListener('pointerdown', () => gsap.to(p, { scaleY: .6, scaleX: 1.2, duration: .1, overwrite: true })); p.parentElement.addEventListener('click', () => gsap.to(p, { scaleY: 1, scaleX: 1, duration: 1, ease: 'elastic.out(1.3,.35)', overwrite: true })); });
  $$('.rules li,.quotes figure').forEach((e, i) => gsap.from(e, { y: 120, rotation: i % 2 ? 7 : -7, duration: 1, ease: 'back.out(1.5)', scrollTrigger: { trigger: e, start: 'top 96%' } }));
  gsap.to('.hot .bl', { scaleY: .92, scaleX: 1.05, transformOrigin: '50% 100%', duration: .16, repeat: -1, yoyo: true, ease: 'sine.inOut' }); gsap.to('.cold', { x: 2.4, duration: .06, repeat: -1, yoyo: true, repeatDelay: .02 }); gsap.to('.paint>g', { x: -9, rotation: -7, duration: .7, repeat: -1, yoyo: true, ease: 'sine.inOut' }); gsap.to('.split .bl', { scaleY: .86, transformOrigin: '50% 100%', duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
}
const wv = $('#wv'), wt = $('#wt'); let wave = 0, vel = 0, lastY = 0;
function ripple(dt) { const r = $('.wave').getBoundingClientRect(); vel += (scrollY - lastY) * .02; lastY = scrollY; vel *= .92; if (r.bottom < 0 || r.top > innerHeight) return; wave += dt * 1.3 + vel * .05; const a = 26 + Math.min(34, Math.abs(vel) * 9); let d = ''; for (let i = 0; i <= 24; i++) { const x = -200 + i * 78, y = 132 + Math.sin(i * .62 - wave) * a; d += `${i ? 'L' : 'M'}${x},${y.toFixed(1)}`; } wv.setAttribute('d', d); wt.setAttribute('startOffset', -((wave * 60) % 1500)); }

/* ---------- go ---------- */
async function boot() {
  let dpr = 1; const size = () => { back.resize(); if (!ren) return; const h = cv.clientHeight; if (size.w === innerWidth && size.h === h && size.d === dpr) return; size.w = innerWidth; size.h = h; size.d = dpr; ren.setPixelRatio(dpr); ren.setSize(innerWidth, h, false); cam.aspect = innerWidth / h; cam.updateProjectionMatrix(); };
  try { await init(); } catch (e) { console.error(e); cv.hidden = true; $('.bench').hidden = true; $('#grab').hidden = true; }
  const pace = live ? pacer((d, light) => { dpr = d; if (light) ren.shadowMap.autoUpdate = false; size(); }, TOUCH ? 2.5 : 2) : () => {}; addEventListener('resize', size);
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]); letters(); scrolls(); ripple(0);
  // the canvas belongs to whichever of its four sections fills most of the screen, and travels with it
  const homes = { hero: $('#top'), test: $('.hold'), mood: $('#moods'), contact: $('#contact') };
  const visible = () => { const h = innerHeight; let best = 0; for (const n in homes) { const r = homes[n].getBoundingClientRect(), a = Math.min(h, r.bottom) - Math.max(0, r.top); if (a > best) { best = a; stage = n; } } return best > 0; };
  const slide = () => { const h = cv.clientHeight, r = homes[stage].getBoundingClientRect(), y = slim() && stage !== 'test' ? r.top : r.top > 0 && stage !== 'hero' ? r.top : r.bottom < innerHeight ? r.bottom - Math.min(h, Math.max(innerHeight, 0)) : 0; cv.style.transform = `translate3d(0,${Math.round(y)}px,0)`; };
  let last = 0, t = 0, was = true;
  const frame = (dt, draw = true) => { t += dt; back.step(dt); ripple(RM ? 0 : dt); wobble(dt); const on = visible(); if (live && on) { step(dt, t); if (draw) render(); } if (on !== was) cv.style.visibility = on ? '' : 'hidden'; was = on; };
  gsap.ticker.add((_, ms) => { if (window.__hold) return; const dt = Math.min(.05, ms / 1000); frame(dt); slide(); if (was) pace(dt); });
  window.__t = { step: (n) => { for (let i = 0; i < n; i++) frame(1 / 60, i === n - 1); slide(); }, S, dunk, get toy() { return toy; }, feel: () => feel, test: () => test, setMood, back, fill, jelly }; window.__ready = 1;
  const l = $('#load'); if (RM) { l.remove(); return; }
  // the opening: colour rises through the name, the name gets squashed, and it all goes splodge
  const pour = $('#load .pour'), f = { y: 108, a: 9 }, wavy = () => { let d = ''; for (let i = 0; i <= 24; i++) d += `${(i / 24 * 110 - 5).toFixed(1)}% ${(f.y + Math.sin(i * .62 + performance.now() / 130) * f.a).toFixed(1)}%,`; pour.style.clipPath = `polygon(${d}105% 130%,-5% 130%)`; };
  gsap.timeline({ onComplete: () => l.remove() }).to(f, { y: -14, duration: 1.15, ease: 'power1.inOut', onUpdate: wavy }).to(f, { a: 0, duration: 1.15, ease: 'power2.in' }, '<')
    .to('#load p', { scaleY: .35, scaleX: 1.3, duration: .26, ease: 'power2.in', transformOrigin: '50% 100%' }).to('#load p', { y: -innerHeight, scaleY: 1.5, scaleX: .8, duration: .45, ease: 'power2.in' }).to(l, { clipPath: 'circle(0% at 70% 60%)', duration: .7, ease: 'power3.inOut' }, '-=.2').add(() => { jelly[0]?.c.forEach((c, i) => setTimeout(() => { c.v = 9; }, i * 24)); if (live) { toy.kick(7); splash(26, .5, .9); bucket.poke(0, 0, .5, -.3); } }, '-=.45');
  l.style.clipPath = 'circle(150% at 70% 60%)';
}
boot();
