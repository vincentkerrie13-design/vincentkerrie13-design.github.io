// The flat colour behind everything. New colours arrive as a splash from a point, or as drips from the top.
const TAU = 6.28318;
export class Backdrop {
  constructor(canvas, col) { this.c = canvas; this.g = canvas.getContext('2d'); this.base = col; this.q = []; this.resize(); }
  resize() { const w = innerWidth, h = this.c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (w === this.w && h === this.h && d === this.d) return; this.w = w; this.h = h; this.d = d; this.c.width = w * d; this.c.height = h * d; this.g.setTransform(d, 0, 0, d, 0, 0); this.draw(); }
  to(col, from) { const top = this.q.at(-1)?.col || this.base; if (col === top) return; const n = Math.ceil(this.w / 90) + 1; this.q.push({ col, from, t: 0, len: from ? 1.0 : 1.15, s: Array.from({ length: n }, () => Math.random()), a: Array.from({ length: 7 }, () => Math.random() * TAU) }); if (this.q.length > 3) { this.base = this.q.shift().col; } }
  set(col) { this.base = col; this.q = []; this.draw(); }
  step(dt) { if (!this.q.length) return false; for (const q of this.q) q.t += dt / q.len; while (this.q.length && this.q[0].t >= 1) this.base = this.q.shift().col; this.draw(); return true; }
  draw() {
    const { g, w, h } = this; g.fillStyle = this.base; g.fillRect(0, 0, w, h);
    for (const q of this.q) {
      g.fillStyle = q.col; g.beginPath(); const t = q.t;
      if (q.from) {
        const R = Math.hypot(Math.max(q.from[0], w - q.from[0]), Math.max(q.from[1], h - q.from[1])) * 1.25, r = R * (1 - Math.pow(1 - t, 2.6)), wob = .16 * (1 - t * .6);
        for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU; let k = 1; q.a.forEach((p, n) => { k += Math.sin(a * (n + 3) + p + t * 2) * wob / (n * .6 + 1); }); g.lineTo(q.from[0] + Math.cos(a) * r * k, q.from[1] + Math.sin(a) * r * k); }
      } else {
        // fat rounded drips, each at its own pace
        const cw = w / (q.s.length - 1), e = t * t * (3 - 2 * t), y = (i) => -120 + (h + 380) * Math.min(1.2, e * (.72 + q.s[i] * .62) + Math.max(0, t - .72) * 1.4);
        g.moveTo(-60, -10); g.lineTo(-60, y(0)); for (let i = 0; i < q.s.length; i++) { const x = i * cw, r = cw * .5, yy = y(i), up = Math.min(yy, i < q.s.length - 1 ? y(i + 1) : yy) - 60 - q.s[i] * 90; g.lineTo(x - r * .86, yy); g.bezierCurveTo(x - r * .86, yy + r * 1.15, x + r * .86, yy + r * 1.15, x + r * .86, yy); g.bezierCurveTo(x + r * .9, up + 30, x + r * 1.1, up + 30, x + r * 1.14, i < q.s.length - 1 ? y(i + 1) : yy); } g.lineTo(w + 60, -10);
      }
      g.closePath(); g.fill();
    }
  }
}
