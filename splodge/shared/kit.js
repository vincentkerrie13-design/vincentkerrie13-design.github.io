// Shop behaviour: filters, toy window with its safety passport, basket, form and smooth scroll.
import { gsap, ScrollTrigger, SplitText, CustomEase, Flip, Lenis } from './vendor/vendor.js';
import data from './data.js';
gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip);
CustomEase.create('clay', 'M0,0 C0.16,1 0.3,1 1,1');
export { data, gsap, ScrollTrigger, SplitText, Flip };
export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TOUCH = matchMedia('(pointer: coarse)').matches;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const cost = (p) => `${p.note ? p.note + ' ' : ''}£${Number.isInteger(p.price) ? p.price : p.price.toFixed(2)}`;
export const img = (f) => `shared/img/${f}`;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const GROUPS = data.groups;
const inGroup = (p, g) => g === 'all' || p.type.includes(g) || (g === 'under10' && p.price < 10);
/** Real buttons that filter the product grid. `after` runs once the new set is showing. */
export function filters(bar, items, change) {
  bar.innerHTML = GROUPS.filter(([g]) => data.products.some((p) => inGroup(p, g))).map(([g, l], i) => `<button type="button" data-g="${g}" aria-pressed="${!i}">${l}</button>`).join('');
  const live = document.createElement('p'); live.className = 'sr'; live.setAttribute('aria-live', 'polite'); bar.after(live);
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', bar).forEach((x) => x.setAttribute('aria-pressed', x === b));
    let n = 0; const apply = () => items().forEach((el) => { const on = inGroup(data.products.find((p) => p.id === el.dataset.id), b.dataset.g); el.hidden = !on; n += on; });
    change(apply, b); live.textContent = `${n} toys shown`; ScrollTrigger.refresh();
  });
}

/** Previous / next buttons and arrow keys for a sideways scroller. */
export function carousel(el) {
  const bar = document.createElement('div'), by = (d) => { const w = el.firstElementChild.offsetWidth + 20, end = el.scrollWidth - el.clientWidth - 4; let x = el.scrollLeft + d * w; if (d > 0 && el.scrollLeft >= end) x = 0; else if (d < 0 && el.scrollLeft <= 4) x = end; el.scrollTo({ left: x, behavior: RM ? 'auto' : 'smooth' }); };
  bar.className = 'arrows'; bar.innerHTML = '<button type="button">Previous</button><button type="button">Next</button>'; el.after(bar);
  bar.children[0].onclick = () => by(-1); bar.children[1].onclick = () => by(1);
  el.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); by(d); } });
}

let lenis;
export function smooth() {
  if (RM) return null;
  lenis = new Lenis({ lerp: .11, anchors: false }); lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  return lenis;
}
export const lock = (on) => { document.documentElement.classList.toggle('locked', on); on ? lenis?.stop() : lenis?.start(); };
export function go(target) {
  const el = typeof target === 'string' ? $(target) : target; if (!el) return;
  lenis ? lenis.scrollTo(el, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4), force: true }) : el.scrollIntoView();
  const f = el.matches('[tabindex]') ? el : $('h2', el); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); }
}

/** Fill the enquiry form, then take the visitor to it. */
export function enquire(subject, message) {
  const f = $('#enquiry'); f.elements.subject.value = subject; f.elements.message.value = message;
  for (const n of ['subject', 'message']) f.elements[n].dispatchEvent(new Event('input', { bubbles: true }));
  go('#contact');
}

const byId = (id) => data.products.find((p) => p.id === id);
const TINT = { Sky: '#4cc3ff', Bubblegum: '#ff8cc6', Lime: '#b6ee3b', Tangerine: '#ff9a3d', Grape: '#8f6bff' };
export const tint = (p) => TINT[p.bg];
function modal(cls) {
  const d = document.createElement('dialog'); d.className = cls; document.body.append(d);
  const close = () => { if (!d.open) return; const done = () => { d.close(); lock(false); }; RM ? done() : gsap.to(d, { opacity: 0, y: 24, duration: .2, ease: 'power2.in', onComplete: done }); };
  d.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) close(); });
  return { d, close, open() { gsap.killTweensOf(d); d.showModal(); lock(true); gsap.fromTo(d, { opacity: 0, y: RM ? 0 : 60 }, { opacity: 1, y: 0, duration: RM ? 0 : .6, ease: 'back.out(1.5)' }); } };
}
function product() {
  const m = modal('piece'); m.d.setAttribute('aria-labelledby', 'piece-t');
  return (p) => {
    m.d.innerHTML = `<div class="piece-in"><button type="button" class="x" data-close>Close</button><div class="shot" style="background:${tint(p)}"><img src="${img(p.image)}" alt="${esc(p.alt)}"></div>
      <div class="piece-c"><h3 id="piece-t">${esc(p.title)}</h3><p class="cost">${cost(p)}</p><p>${esc(p.text)}</p><p>${esc(p.size)}. ${esc(p.made)}.</p>
      <div class="pass"><h4>Safety passport</h4><dl><div><dt>Marks</dt><dd>UKCA and CE</dd></div><div><dt>Tested to</dt><dd>EN 71, parts 1 to 3</dd></div><div><dt>Batch</dt><dd>${esc(p.batch)}</dd></div><div><dt>Right for</dt><dd>Ages ${p.age} and up</dd></div><div><dt>UK importer</dt><dd>Firstname Surname, Town, County</dd></div></dl><p>Example details. The real shop would show its own.</p></div>
      <button type="button" class="btn" data-add="${p.id}">Add to basket</button></div></div>`; m.open();
  };
}
/** A basket that works, up to the point where money would change hands. */
const bag = new Map();
export const bagCount = () => [...bag.values()].reduce((a, n) => a + n, 0);
function basket() {
  const m = modal('bag'); m.d.setAttribute('aria-labelledby', 'bag-t');
  const draw = () => {
    const n = bagCount(), sum = [...bag].reduce((a, [id, q]) => a + byId(id).price * q, 0); $('#bag-n').textContent = n; $('#bag').setAttribute('aria-label', `Basket, ${n} ${n === 1 ? 'toy' : 'toys'}`);
    m.d.innerHTML = `<div class="bag-in"><button type="button" class="x" data-close>Close</button><h3 id="bag-t">${n ? 'Your basket' : 'Your basket is empty'}</h3>${n ? `<ul>${[...bag].map(([id, q]) => { const p = byId(id); return `<li><img src="${img(p.image)}" alt="" style="background:${tint(p)}"><span><b>${esc(p.title)}</b>${cost(p)}</span><span class="qty"><button type="button" data-q="-1" data-id="${id}" aria-label="One fewer: ${esc(p.title)}">−</button><output>${q}</output><button type="button" data-q="1" data-id="${id}" aria-label="One more: ${esc(p.title)}">+</button></span></li>`; }).join('')}</ul><p class="sum"><span>Total</span><b>£${sum}</b></p><button type="button" class="btn" id="pay">Ask a grown-up to pay</button><p id="pay-msg" role="status"></p>` : '<p>Go and squash something first.</p><button type="button" class="btn" data-close>Back to the toys</button>'}</div>`;
  };
  $('#bag').addEventListener('click', () => { draw(); m.open(); });
  m.d.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) { const { id, q } = b.dataset, n = bag.get(id) + +q; n > 0 ? bag.set(id, Math.min(99, n)) : bag.delete(id); draw(); ($(`[data-id="${id}"][data-q="${q}"]`, m.d) || $('.x', m.d)).focus(); } if (e.target.id === 'pay') $('#pay-msg', m.d).textContent = 'This is a design preview, so nothing is for sale and no payment is taken.'; });
  return (id, from) => { bag.set(id, Math.min(99, (bag.get(id) || 0) + 1)); draw(); const live = $('#bag-live'); live.textContent = ''; setTimeout(() => { live.textContent = `${byId(id).title} is in the basket`; }, 60); if (from && !RM) fly(byId(id), from); if (from) { const t = from.textContent; if (!from.dataset.t) from.dataset.t = t; from.textContent = 'In the basket'; clearTimeout(from.tm); from.tm = setTimeout(() => { from.textContent = from.dataset.t; }, 1500); } };
}
/** The toy jumps out of the page and lands in the basket. */
function fly(p, from) {
  const a = from.getBoundingClientRect(), b = $('#bag').getBoundingClientRect(), i = new Image(); i.src = img(p.image); i.alt = ''; i.className = 'fly'; const host = from.closest('dialog') || document.body; host.append(i); $('.nav').classList.remove('up');
  const x = a.left + a.width / 2 - 60, y = a.top - 90; gsap.timeline({ onComplete: () => i.remove() }).set(i, { x, y, scale: 0 }).to(i, { scaleX: 1.15, scaleY: 1.15, duration: .22, ease: 'back.out(3)' }).to(i, { x: b.left + b.width / 2 - 60, duration: .62, ease: 'none' }).to(i, { y: Math.max(-20, Math.min(y, b.top) - 60), duration: .34, ease: 'power2.out' }, '<').to(i, { y: b.top - 40, scale: .25, duration: .28, ease: 'power2.in' }, '-=.28').to('#bag', { scaleX: 1.25, scaleY: .75, duration: .1 }).to('#bag', { scaleX: 1, scaleY: 1, duration: .8, ease: 'elastic.out(1.2,.35)' });
}

export function form() {
  const f = $('#enquiry'); if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault(); const m = $('#enquiry-msg');
    m.textContent = 'This is a design preview, so nothing was sent. On the real site it would go to the shop.'; m.hidden = false;
  });
}

export function start() {
  const open = product(), add = basket();
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]'); if (b) return add(b.dataset.add, b);
    const c = e.target.closest('[data-open]'); if (c) return open(data.products.find((p) => p.id === c.dataset.open));
    const q = e.target.closest('[data-ask]'); if (q) return enquire(q.dataset.ask, q.dataset.msg || '');
    const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1) { e.preventDefault(); go(a.getAttribute('href')); }
  });
  form(); return smooth();
}

/** Keeps frame time in hand. The picture stays sharp: only a little resolution goes, then shadows refresh less often. */
export function pacer(apply, max) {
  let dpr = Math.min(devicePixelRatio || 1, max), acc = 0, n = -90; const floor = Math.min(dpr, 1.6); apply(dpr, false);
  return (dt) => { if (++n < 1) return; acc += dt; if (n < 50) return; const ms = acc / n * 1000; acc = n = 0; if (ms > 24) { if (dpr > floor) dpr = Math.max(floor, dpr * .85); apply(dpr, dpr <= floor); } };
}
