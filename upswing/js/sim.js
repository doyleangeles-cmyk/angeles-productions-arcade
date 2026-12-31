// Upswing: the flying. Pure logic with no drawing, so it can be tested on its own.
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const MOVES = [
  { key: 'blue', name: 'Blue Hour', tempo: 'Medium swing', len: 1150, gap: [21, 25], rise: 4, cym: .75, sour: 0, horn: 0, bob: 0 },
  { key: 'mambo', name: 'Scarlet Mambo', tempo: 'Hot and Latin', len: 1450, gap: [22, 27], rise: 6, cym: .5, sour: .28, horn: .16, bob: .3 },
  { key: 'waltz', name: 'Glass Moon Waltz', tempo: 'Three to the bar', len: 1350, gap: [23, 28], rise: 8, cym: .45, sour: .32, horn: .16, bob: .65 },
  { key: 'shout', name: 'Shout the Sun Up', tempo: 'As fast as you dare', len: 1750, gap: [24, 30], rise: 9, cym: .45, sour: .42, horn: .2, bob: .45 }];
const TIERS = [18, 42, 68], G = 34, REACH = 17.5;
class Sim {
  constructor(start, seed) {
    this.seed = seed || 7; this.ev = []; this.score = 0; this.flow = 0; this.lives = 3; this.solo = 0; this.stats = { notes: 0, beat: 0, grabs: 0, sweet: 0, loops: 0, solos: 0, best: 0, chain: 0 };
    this.lamps = []; this.notes = []; this.cyms = []; this.horns = []; this.sours = []; this.gates = [];
    this.p = { x: 0, y: 20 }; this.v = { x: 0, y: 0 }; this.t = 0; this.move = start || 0; this.x0 = 0; this.build(this.move, 0); this.hangAt(this.lamps[0]);
  }
  emit(type, d) { this.ev.push(Object.assign({ type, x: this.p.x, y: this.p.y }, d)); }
  build(m, x0) {
    const M = MOVES[m], R = rng(this.seed * 977 + m * 131), end = x0 + M.len; let x = x0, y = 27, i = 0; this.x0 = x0;
    const keep = a => a.filter(o => o.x > x0 - 120);
    for (const k of ['lamps', 'notes', 'cyms', 'horns', 'sours', 'gates']) this[k] = keep(this[k]);
    let hornLast = -9;
    while (x < end - 12) {
      const bob = i > 5 && R() < M.bob ? 1.5 + R() * 2.2 : 0;
      this.lamps.push({ x, y, bx: x, by: y, bob, ph: R() * 6.3, side: R() < .4 });
      const ny = i ? Math.max(21, Math.min(38, y + (R() * 2 - 1) * M.rise)) : y, gap = i ? M.gap[0] + R() * (M.gap[1] - M.gap[0]) - Math.max(0, ny - y) * .45 : 18;
      const sx = x + 6.6, sy = y - 6.6, n = 6, vx = 17, T = Math.max(.6, (gap - 13) / vx), g = G * .82, vy = (ny - 5 - sy + .5 * g * T * T) / T;
      const horn = i > 4 && i - hornLast > 4 && R() < M.horn;
      if (R() < .86 && i) for (let k = 0; k < n; k++) { const t = T * (k + .5) / n; this.notes.push({ x: sx + vx * t, y: sy + vy * t - .5 * g * t * t, k }); }
      else if (i) for (let k = 0; k < 5; k++) { const a = -.8 + k * .4; this.notes.push({ x: x + Math.sin(a) * 9.4, y: y - Math.cos(a) * 9.4, k }); }
      if (horn) { hornLast = i; this.horns.push({ x: x + gap * .52, y: 9.5 }); for (let k = 0; k < 10; k++) { const t = .15 + k * .13; this.notes.push({ x: x + gap * .52 + 25 * t, y: 11 + 34 * t - .5 * g * t * t, k, gold: 1 }); } }
      else if (R() < M.cym || i < 3) this.cyms.push({ x: x + gap * (.5 + R() * .2), y: 6.5 + R() * 2, hit: 0 });
      if (i > 5 && R() < M.sour) this.sours.push({ x: x + gap * .5, y: R() < .5 ? Math.min(y, ny) - 13.5 : Math.max(y, ny) + 5.5, ph: R() * 6 });
      x += gap; y = ny; i++;
    }
    this.gates.push({ x: end, y: 26, m }); this.end = end;
  }
  hangAt(l) { this.lamp = l; this.state = 'swing'; this.hang = true; this.L = 8.8; this.th = -1.2; this.w = 0; this.turn = 0; this.place(); }
  place() { this.p.x = this.lamp.x + Math.sin(this.th) * this.L; this.p.y = this.lamp.y - Math.cos(this.th) * this.L; this.v.x = this.L * this.w * Math.cos(this.th); this.v.y = this.L * this.w * Math.sin(this.th); }
  target() {
    let b = null, bs = 1e9;
    for (const l of this.lamps) {
      const dx = l.x - this.p.x, dy = l.y - this.p.y; if (dx > REACH || dx < -5) continue;
      const d = Math.hypot(dx, dy); if (d > REACH || dy < 1 || d < 2) continue;
      if (l === this.lastLamp && this.air < .7 && this.p.y > 9) continue;
      const s = Math.abs(dx - 7) + Math.abs(dy - 7) * .35 + (dx < 0 ? 6 : 0); if (s < bs) { bs = s; b = l; }
    }
    return b;
  }
  press(q) {
    this.held = true; this.q = q || 0;
    if (this.state === 'swing' && this.hang) { this.hang = false; return; }
    if (this.state === 'air') { const t = this.target(); if (t) this.attach(t, this.q); else this.q = 0; }
  }
  release() {
    if (!this.held) return; this.held = false; if (this.state !== 'swing' || this.hang) return;
    const sweet = this.w > 0 && this.th > .48 && this.th < 1.2; let k = sweet ? 1.09 : 1;
    this.v.x *= k; this.v.y *= k; if (sweet) this.v.y += 2.4; if (this.w > 0) this.v.x = Math.max(this.v.x, 9);
    const s = Math.hypot(this.v.x, this.v.y); if (s > 37) { this.v.x *= 37 / s; this.v.y *= 37 / s; }
    this.state = 'air'; this.air = 0; this.lastLamp = this.lamp; this.lamp = null; this.flip = sweet ? 1 : 0;
    if (sweet) { this.stats.sweet++; this.gain(80, 7); } this.emit('release', { sweet });
  }
  attach(l, q) {
    const dx = this.p.x - l.x, dy = this.p.y - l.y, d = Math.hypot(dx, dy); this.lamp = l; this.L = d; this.th = Math.atan2(dx, -dy);
    const vt = this.v.x * Math.cos(this.th) + this.v.y * Math.sin(this.th), sp = Math.hypot(this.v.x, this.v.y); const dir = Math.abs(vt) < 2 ? 1 : Math.sign(vt);
    this.w = dir * Math.max(Math.abs(vt), sp * .8) / d; this.state = 'swing'; this.hang = false; this.turn = 0; this.stats.grabs++;
    if (q) { this.stats.beat++; this.stats.chain++; this.stats.best = Math.max(this.stats.best, this.stats.chain); } else this.stats.chain = 0;
    this.gain([20, 60, 100][q], [4, 10, 14][q]); this.check = l; this.emit('grab', { q, lamp: l, h: Math.max(0, Math.min(1, (l.y - 18) / 22)) });
  }
  get tier() { return this.solo > 0 ? 4 : TIERS.filter(t => this.flow >= t).length; }
  get mult() { return this.solo > 0 ? 8 : 1 + this.tier; }
  gain(pts, flow) {
    this.score += pts * this.mult; if (this.solo > 0) return; const a = this.tier; this.flow = Math.min(100, this.flow + flow * (a > 2 ? .7 : 1));
    if (this.tier > a) this.emit('tier', { tier: this.tier }); if (this.flow >= 100) { this.solo = this.soloLen || 9; this.stats.solos++; this.emit('solo'); }
  }
  lose(n) { const a = this.tier; if (this.solo > 0) { this.solo = 0; this.emit('soloEnd'); } this.flow = Math.max(0, this.flow - n); this.stats.chain = 0; if (this.tier < a) this.emit('drop', { tier: this.tier }); }
  step(dt) { const n = Math.max(1, Math.ceil(dt * 240)); for (let i = 0; i < n; i++) this.sub(dt / n); }
  sub(dt) {
    this.t += dt; const p = this.p, v = this.v;
    for (const l of this.lamps) if (l.bob) l.y = l.by + Math.sin(this.t * 1.3 + l.ph) * l.bob;
    if (this.state === 'over') return;
    if (this.solo > 0) { this.solo -= dt; if (this.solo <= 0) { this.solo = 0; this.flow = 66; this.emit('soloEnd'); } }
    else if (this.state === 'air' || (this.state === 'swing' && !this.hang)) { const a = this.tier; this.flow = Math.max(0, this.flow - (1.7 + a * .35) * dt); if (this.tier < a) this.emit('drop', { tier: this.tier }); }
    if (this.state === 'swing') {
      const want = Math.max(7, Math.min(9.4, this.L)); this.L += Math.max(-13 * dt, Math.min(13 * dt, want - this.L));
      this.w += -(G / this.L) * Math.sin(this.th) * dt; const sp = Math.abs(this.w * this.L);
      if (this.hang) { this.w *= 1 - .25 * dt; if (Math.abs(this.th) < .3 && sp < 20) this.w += Math.sign(this.w || 1) * 5 * dt; }
      else { if (this.w > 0 && this.th > -1.3 && this.th < 1.1 && sp < 35) this.w += 11 / this.L * dt; if (this.w < 0 && sp < 24) this.w -= 5 / this.L * dt; }
      const o = this.th; this.th += this.w * dt; this.turn += this.th - o;
      if (this.th > Math.PI) this.th -= 2 * Math.PI; if (this.th < -Math.PI) this.th += 2 * Math.PI;
      if (Math.abs(this.turn) > 6.6) { this.turn = 0; this.stats.loops++; this.gain(300, 12); this.emit('loop'); }
      this.place();
    } else if (this.state === 'air') {
      this.air += dt; v.y -= G * .82 * dt; v.y = Math.max(v.y, -34); v.x += (Math.max(v.x, 11) - v.x) * .5 * dt; p.x += v.x * dt; p.y += v.y * dt;
      if (this.held) { const t = this.target(); if (t && this.air > .12) { this.attach(t, 0); } }
      for (const c of this.cyms) if (v.y < 0 && Math.abs(c.x - p.x) < 4.2 && Math.abs(c.y - p.y + 1) < 1.1) { v.y = 29; v.x = Math.max(15, Math.min(v.x, 20)); c.hit = 1; this.air = 1; this.gain(30, 2); this.emit('cymbal', { c }); }
      for (const h of this.horns) if (Math.hypot(h.x - p.x, h.y - p.y) < 3.6 && v.y < 6) { this.state = 'horn'; this.horn = h; this.tm = .3; this.emit('hornIn', { h }); break; }
      if (p.y < 1.2 && this.state === 'air') this.fall();
    } else if (this.state === 'horn') {
      this.tm -= dt; p.x += (this.horn.x - p.x) * 14 * dt; p.y += (this.horn.y - p.y) * 14 * dt;
      if (this.tm <= 0) { this.state = 'air'; this.air = 1; v.x = 25; v.y = 34; p.y += 1; this.gain(150, 10); this.emit('hornOut', { h: this.horn }); }
    } else if (this.state === 'carry') {
      this.tm += dt / 1.5; const k = Math.min(1, this.tm), e = k * k * (3 - 2 * k), l = this.lamp; p.x = this.cx + (l.x - 7.2 - this.cx) * e; p.y = 1 + (l.y - 5.1 - 1) * e;
      if (k >= 1) { this.hangAt(l); this.held = false; this.emit('back'); }
    } else if (this.state === 'gate') {
      this.tm += dt / this.gateLen; const k = Math.min(1, this.tm), a = this.from, l = this.lamps[0], ex = l.x - 7.2, ey = l.y - 5.1, ox = p.x, oy = p.y;
      p.x = a.x + (ex - a.x) * k; p.y = a.y + (ey - a.y) * (k * k * (3 - 2 * k)) + Math.sin(Math.PI * k) * 34; v.x = (p.x - ox) / dt; v.y = (p.y - oy) / dt;
      if (k >= 1) { this.hangAt(l); this.w = 1.2; this.emit('arrive', { m: this.move }); }
    } else if (this.state === 'finale') { this.tm += dt; v.x = 20; v.y = 12 * Math.max(0, 1 - this.tm / 9) + Math.sin(this.tm * 1.2) * 2; p.x += v.x * dt; p.y += v.y * dt; if (this.tm > 9.5 && !this.done) { this.done = true; this.emit('win'); } }
    if (this.state === 'air' || this.state === 'swing') {
      const mag = this.solo > 0 ? 7 : 2.7;
      for (const n of this.notes) { if (n.got || Math.abs(n.x - p.x) > 9) continue; const d = Math.hypot(n.x - p.x, n.y - p.y); if (d < mag) { if (d > 1.6 && this.solo > 0) { n.x += (p.x - n.x) * 12 * dt; n.y += (p.y - n.y) * 12 * dt; } else { n.got = this.t; this.stats.notes++; this.gain(n.gold ? 20 : 10, .9); this.emit('note', { n, i: this.stats.notes }); } } }
      for (const s of this.sours) if (!s.hit && Math.hypot(s.x - p.x, s.y + Math.sin(this.t * 1.6 + s.ph) * 1.6 - p.y) < 2.1) { s.hit = this.t; if (this.solo > 0) { this.gain(100, 0); this.emit('smash', { s }); } else { if (this.state === 'swing') { this.state = 'air'; this.lastLamp = this.lamp; this.lamp = null; this.air = .5; this.held = false; } v.x = Math.max(9, v.x * .6); v.y = 15; this.lose(32); this.emit('sour', { s }); } }
      const g = this.gates[this.gates.length - 1]; if (p.x > g.x) this.passGate();
    }
  }
  fall() { this.lives--; this.lose(45); this.emit('fall'); if (this.lives <= 0) { this.state = 'over'; this.emit('over'); return; } this.state = 'carry'; this.tm = 0; this.cx = this.p.x; this.lamp = this.check || this.lamps[0]; this.held = false; }
  passGate() {
    this.lamp = null; this.held = false; this.score += 1000; this.lives = Math.min(3, this.lives + 1); this.tm = 0; this.from = { x: this.p.x, y: this.p.y };
    if (this.move === MOVES.length - 1) { this.state = 'finale'; this.solo = 0; this.emit('finale'); return; }
    this.move++; this.state = 'gate'; this.gateLen = 5.2; this.build(this.move, this.end + 170); this.lamps = this.lamps.filter(l => l.x >= this.x0); this.check = this.lamps[0]; if (this.solo > 0) this.solo += 5.2; this.emit('gate', { m: this.move });
  }
  // plays by itself behind the title screen and in tests
  bot(skill) {
    if (this.state === 'swing') { if (this.hang) { if (this.w > 0 && this.th > -.2) this.press(0); } else if (this.th > .74 && this.w > 0 || (this.w < 0 && this.th < -2)) this.release(); }
    else if (this.state === 'air') { if (this.held) this.release(); const t = this.target(); if (t && (this.v.y < (skill || 7) || t.x - this.p.x < 5)) this.press(this.botQ || 0); }
  }
}
if (typeof module !== 'undefined') module.exports = { Sim, MOVES };
