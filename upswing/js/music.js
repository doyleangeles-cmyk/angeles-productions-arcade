// Upswing: the band. Five recorded stems per tune, mixed live by how well you swing.
var STEMS = ['rhythm', 'reeds', 'brass', 'strings', 'lead'];
class Band {
  constructor(score) {
    this.score = score; this.raw = {}; this.buf = {}; this.key = 'blue'; this.playing = null;
    this.t0 = performance.now() / 1000; this.muted = false; this.levels = [0, 0, 0, 0, 0]; this.want = [1, 0, 0, 0, 0];
    this.got = 0; this.total = 1; this.runI = 0;
  }
  async fetchFile(name) {
    if (!this.raw[name]) this.raw[name] = fetch('audio/' + name + '.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => { this.got++; return b; });
    return this.raw[name];
  }
  // OfflineAudioContext can decode before the first tap, so the first tune is ready when you are.
  async decode(name) {
    if (this.buf[name]) return this.buf[name];
    const b = await this.fetchFile(name);
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const c = this.ctx || new O(2, 44100, 44100);
    const out = await new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); });
    delete this.raw[name];
    return this.buf[name] = out;
  }
  load(key) {
    return Promise.all(STEMS.map(s => this.decode(key + '_' + s)));
  }
  free(key) { for (const s of STEMS) delete this.buf[key + '_' + s]; }
  boot() {
    if (this.ctx) { this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A({ latencyHint: 'interactive' });
    this.master = c.createGain(); this.master.gain.value = this.muted ? 0 : .9;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -9; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .16;
    this.master.connect(comp); comp.connect(c.destination);
    this.tone = c.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.frequency.value = 20000; this.tone.connect(this.master);
    this.fx = c.createGain(); this.fx.gain.value = .75; this.fx.connect(this.master);
    const d = c.createDelay(1), f = c.createGain(), l = c.createBiquadFilter(); d.delayTime.value = .21; f.gain.value = .28; l.type = 'lowpass'; l.frequency.value = 3200;
    this.fx.connect(d); d.connect(l); l.connect(f); f.connect(d); f.connect(this.master);
    c.resume();
  }
  get now() { return this.ctx && this.playing ? this.ctx.currentTime : performance.now() / 1000; }
  play(key, when) {
    const c = this.ctx, S = this.score[key]; this.key = key;
    if (!c || !this.buf[key + '_rhythm']) { this.playing = null; this.t0 = performance.now() / 1000; return; }
    when = when || c.currentTime + .12;
    const old = this.playing;
    if (old) for (const v of old.v) { v.g.gain.cancelScheduledValues(when - .02); v.g.gain.setTargetAtTime(0, when - .02, .05); v.s.stop(when + .5); }
    const v = STEMS.map((s, i) => {
      const src = c.createBufferSource(), g = c.createGain(), an = c.createAnalyser(); an.fftSize = 512;
      src.buffer = this.buf[key + '_' + s]; src.loop = true; src.loopStart = S.pad; src.loopEnd = S.pad + S.len;
      g.gain.value = 0; g.gain.setValueAtTime(i ? 0 : 1, when); src.connect(g); g.connect(an); g.connect(this.tone); src.start(when, S.pad);
      return { s: src, g, an, d: new Float32Array(512) };
    });
    this.playing = { key, v }; this.t0 = when; this.mixNow = null;
  }
  // which sections are on: [rhythm, reeds, brass, strings, lead]
  mix(w) {
    const k = w.join(); this.want = w; if (!this.playing || k === this.mixNow || this.ctx.currentTime < this.t0) return; this.mixNow = k;
    this.playing.v.forEach((v, i) => v.g.gain.setTargetAtTime(w[i], this.ctx.currentTime, w[i] ? .09 : .35));
  }
  stop(when, fade) { if (this.playing) for (const v of this.playing.v) { v.g.gain.cancelScheduledValues(when); v.g.gain.setTargetAtTime(0, when, fade || .03); v.s.stop(when + (fade || .03) * 8); } this.playing = null; }
  meter() {
    if (!this.playing) { const b = Math.pow(1 - (this.beat() % 1), 2); return this.levels = this.want.map(w => w * b * .6); }
    this.playing.v.forEach((v, i) => { v.an.getFloatTimeDomainData(v.d); let s = 0; for (const x of v.d) s += x * x; const r = Math.min(1, Math.sqrt(s / 512) * 5); this.levels[i] += (r - this.levels[i]) * (r > this.levels[i] ? .6 : .14); });
    return this.levels;
  }
  // position in swung time: whole beats are exact
  beat() {
    const lat = this.ctx && this.playing ? Math.min(.25, (this.ctx.outputLatency || this.ctx.baseLatency || 0)) : 0;
    return Math.max(0, (this.now - lat - this.t0) * this.score[this.key].bpm / 60);
  }
  get spb() { return 60 / this.score[this.key].bpm; }
  offBeat() { const b = this.beat(); return Math.abs(b - Math.round(b)) * this.spb; }  // seconds from the nearest beat
  nextBar(min) { const n = this.score[this.key].beats * this.spb, t = this.now + (min || 0); return this.t0 + Math.ceil((t - this.t0) / n) * n; }
  chord(at) {
    const S = this.score[this.key], L = S.bars * S.beats, b = (((at || this.now) - this.t0) / this.spb % L + L) % L;
    let c = S.chords[0]; for (const x of S.chords) if (x[0] <= b + .02) c = x; else break; return c;
  }
  slot() { // time of the next swung eighth
    const S = this.score[this.key], b = (this.now + .012 - this.t0) / this.spb, i = Math.floor(b), f = b - i;
    return this.t0 + (f <= .02 ? i : f <= S.swing ? i + S.swing : i + 1) * this.spb;
  }
  fit(p, scale) { const at = this.ctx ? this.slot() : 0, c = this.chord(at), pcs = c[scale ? 3 : 2]; for (let d = 0; d < 7; d++) { if (pcs.includes((p + d) % 12)) return p + d; if (pcs.includes((p - d + 120) % 12)) return p - d; } return p; }
  shot(name, midi, when, vol) {
    const c = this.ctx, B = this.buf.shots; if (!c || !B || c.state !== 'running') return;
    let best; for (const s of this.score.shots) if (s[0] === name && (!best || Math.abs(s[1] - midi) < Math.abs(best[1] - midi))) best = s;
    if (!best) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = B; const r = s.playbackRate.value = midi ? Math.pow(2, (midi - best[1]) / 12) : 1;
    g.gain.value = vol == null ? .6 : vol; s.connect(g); g.connect(this.fx); s.start(Math.max(c.currentTime, when || 0), best[2], best[3]);
  }
  grab(h, good) { const at = this.slot(), p = this.fit(60 + Math.round(h * 22)); this.shot(good ? 'tp' : 'sax', p, at, good ? .62 : .42); if (good > 1) this.shot('tp', this.fit(p + 5), at, .4); this.last = p; }
  sweet() { const at = this.slot(), p = this.fit((this.last || 66) + 4); this.shot('sax', p, at, .5); this.shot('sax', this.fit(p + 4), at + this.spb * .5, .45); }
  collect(n) { this.shot('vib', this.fit(69 + (n % 8) * 2 + (n % 16 > 7 ? 3 : 0), true), 0, .34); }
  set mute(m) { this.muted = m; if (this.master) this.master.gain.setTargetAtTime(m ? 0 : .9, this.ctx.currentTime, .03); }
}
