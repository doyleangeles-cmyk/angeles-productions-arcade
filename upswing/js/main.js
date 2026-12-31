// Upswing: ties the band, the flying and the city together.
{
  const $ = i => document.getElementById(i), store = { get(k, d) { try { return JSON.parse(localStorage.getItem('upswing.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('upswing.' + k, JSON.stringify(v)); } catch (e) {} } };
  const PLAYER = (() => { try { return (localStorage.getItem('angeles_player') || '').trim(); } catch (e) { return ''; } })();
  const pk = k => PLAYER ? 'p.' + PLAYER + '.' + k : k;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, band = new Band(SCORE);
  let world, sim = new Sim(0, 7), mode = 'title', start = 0, last = 0, shown = 0, endAt = 0, endHits = [], musicOk = true, slow = [], waiting = null, best = store.get(pk('best'), 0), open = store.get(pk('open'), 0), hints = 0;
  try { world = new World($('c')); } catch (e) { console.error(e); $('title').querySelector('p').textContent = 'Upswing needs 3D graphics, and this browser has WebGL turned off. Turn on hardware acceleration, then reload.'; }

  // who you are tonight: a random guard every show, unless you pick one
  let guard = null, choice = store.get(pk('guard'), ''); if (!CREW.some(c => c.id === choice)) choice = '';
  const cast = g => { guard = g; world?.setGuard(g); $('gname').textContent = g.name; $('gline').textContent = g.q; };
  const roll = () => { const o = CREW.filter(c => c !== guard); cast(choice ? CREW.find(c => c.id === choice) : o[Math.floor(Math.random() * o.length)]); };
  $('pick').innerHTML = '<option value="">Random every show</option>' + CREW.map(c => `<option value="${c.id}">${c.name}</option>`).join(''); $('pick').value = choice;
  $('pick').onchange = e => { choice = e.target.value; store.set(pk('guard'), choice); roll(); }; $('roll').onclick = () => { choice = ''; $('pick').value = ''; store.set(pk('guard'), ''); roll(); }; roll();

  const tunes = () => { $('tunes').innerHTML = MOVES.map((m, i) => `<button data-i="${i}" ${i > open ? 'disabled' : ''} aria-pressed="${i === start}"><span>${m.name}</span><small>${i > open ? 'Reach it to unlock' : m.tempo}</small></button>`).join(''); $('best').hidden = !best; $('best').textContent = 'Best score ' + best.toLocaleString(); };
  $('tunes').onclick = e => { const b = e.target.closest('button'); if (!b) return; start = +b.dataset.i; tunes(); sim = new Sim(start, 7); ready(); };
  tunes();

  // house opening: ANGELES PRODUCTIONS card, then the phone/computer chooser (shown once, kept in the save)
  const setDevice = d => { store.set('device', d); document.body.dataset.device = d; $('howto').textContent = d === 'phone' ? 'Hold the screen to throw your ribbon at a lamp. Let go on the way up. Swing in time and the band joins you, one section at a time.' : 'Hold space or the mouse to throw your ribbon at a lamp. Let go on the way up. Swing in time and the band joins you, one section at a time.'; };
  const closeGates = () => { if ($('presents').hidden) return; $('presents').hidden = true; if (!store.get('device', '')) $('chooser').hidden = false; };
  if (store.get('device', '')) setDevice(store.get('device', ''));
  $('presents').addEventListener('click', closeGates);
  setTimeout(closeGates, 2600);
  const choose = d => { setDevice(d); $('chooser').hidden = true; };
  $('devPhone').onclick = () => choose('phone'); $('devComp').onclick = () => choose('computer');
  $('devSwap').onclick = () => { $('chooser').hidden = false; };

  // top-10 high scores with initials: one shared table for the whole arcade
  const drawHs = () => { $('hslist').innerHTML = store.get('scores', []).map(r => `<li>${r.n}<b>${Number(r.s).toLocaleString()}</b></li>`).join(''); };
  $('hssave').onclick = () => { const n = ($('hsname').value || 'ACE').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'ACE'; const sc = store.get('scores', []); sc.push({ n, s: lastScore }); sc.sort((a, b) => b.s - a.s); store.set('scores', sc.slice(0, 10)); $('hsentry').hidden = true; drawHs(); };
  $('hsname').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') $('hssave').click(); });
  let lastScore = 0;

  // the button fills while the first tune loads
  async function ready() {
    const b = $('go'), key = MOVES[start].key, mine = start; b.disabled = true; b.firstChild.textContent = 'Tuning up';
    const jobs = [...STEMS.map(s => band.decode(key + '_' + s)), band.decode('shots')]; let n = 0; jobs.forEach(j => j.then(() => { if (mine === start) b.lastChild.style.width = ++n / jobs.length * 100 + '%'; }, () => {}));
    try { await Promise.all(jobs); musicOk = true; } catch (e) { console.error('music', e); musicOk = false; }
    if (mine !== start || !world) return; b.disabled = false; b.lastChild.style.width = 0; b.firstChild.textContent = musicOk ? 'Start the show' : 'Play without music';
  }
  ready();

  function begin(m) {
    band.boot(); sim = new Sim(m, 1 + Math.floor(Math.random() * 999)); mode = 'play'; shown = 0; endAt = 0; hints = m ? 9 : 0; waiting = null;
    for (const i of ['title', 'end', 'paused']) $(i).hidden = true; $('hud').hidden = false; world.rise = [1, 0, 0, 0]; world.init = 0; document.activeElement?.blur();
    const k = MOVES[m].key; band.key = k; if (band.tone) { band.tone.frequency.cancelScheduledValues(0); band.tone.frequency.value = 20000; }
    band.load(k).then(() => { if (mode === 'play') { band.play(k); bars(); band.shot('crash', 0, band.t0, .4); } }).catch(() => band.play(k)); next(m); card(MOVES[m]);
  }
  const next = m => { if (MOVES[m + 1]) band.load(MOVES[m + 1].key).catch(() => {}); else band.decode('ending').catch(() => {}); };
  const bars = () => { const b = SCORE[band.key].beats * band.spb; sim.soloLen = Math.round(9 / b) * b; };
  const card = m => { const c = $('card'); c.children[0].textContent = m.name; c.children[1].textContent = m.tempo + ', with ' + guard.name; c.className = 'on'; clearTimeout(card.t); card.t = setTimeout(() => c.className = '', 3200); };
  const call = (t, ms) => { const c = $('call'); c.textContent = t; c.className = 'on'; clearTimeout(call.t); call.t = setTimeout(() => c.className = '', ms || 1700); };
  const pop = (t, hot) => { if (document.querySelectorAll('.pop').length > 2) return; const s = world.screen(sim.p.x, sim.p.y + 3.4), d = document.createElement('div'); d.className = 'pop' + (hot ? ' hot' : ''); d.textContent = t; d.style.left = Math.max(14, Math.min(86, s[0] * 100)) + '%'; d.style.top = Math.max(16, Math.min(74, s[1] * 100)) + '%'; $('hud').append(d); setTimeout(() => d.remove(), 850); };
  const muffle = (f, t) => { if (band.tone) band.tone.frequency.setTargetAtTime(f, band.ctx.currentTime, t); };

  const on = {
    grab(e) { band.grab(e.h, e.q); world.burst(e.lamp.x, e.lamp.y, e.q ? 26 : 10, e.q ? 13 : 8, e.q ? [1.4, .8, .25] : [.9, .7, .5]); if (e.q) { pop(e.q > 1 ? 'In the pocket' : 'On the beat', e.q > 1); world.keyU.uHit.value = 1; world.keyU.uHx.value = e.lamp.x; } hints++; },
    release(e) { if (e.sweet) { band.sweet(); world.burst(e.x, e.y, 12, 8, [1, .95, .8], 4); } },
    note(e) { band.collect(e.i); world.burst(e.n.x, e.n.y, 5, 6, [1.3, .75, .2], 6); },
    cymbal(e) { band.shot('splash', 0, 0, .7); band.shot('timp', band.fit(43), 0, .5); world.burst(e.c.x, e.c.y, 30, 16, [1.4, .9, .35]); world.kick = 1; pop('Crash'); },
    hornIn() { band.shot('timp', 43, 0, .4); }, hornOut(e) { const a = band.slot(); for (const d of [0, 4, 7, 12]) band.shot('tp', band.fit(64 + d), a, .42); band.shot('crash', 0, a, .4); world.burst(e.h.x, e.h.y, 70, 24, [1.5, .8, .2]); world.kick = 1.6; pop('Blown away', 1); },
    loop() { pop('Full circle', 1); band.shot('gliss', 60, 0, .5); world.burst(sim.lamp.x, sim.lamp.y, 60, 20, [1.5, .9, .3], 3); },
    tier(e) { call(['', 'The saxophones are in', 'The brass is in', 'The strings are in'][e.tier]); band.shot(e.tier > 2 ? 'gliss' : 'splash', 60, 0, .45); world.kick = .7; },
    drop() {}, solo() { call('Your solo', 2600); band.shot('crash', 0, 0, .6); band.shot('gliss', 60, 0, .5); world.kick = 1.4; world.cU.uFade.value = calm ? 0 : .35; world.burst(sim.p.x, sim.p.y, 110, 26, [1.6, .8, .2], 4); },
    soloEnd() { band.shot('choke', 0, 0, .3); },
    sour(e) { band.shot('fall', 60, 0, .8); world.burst(e.s.x, e.s.y, 50, 16, [1.6, .08, .05]); world.kick = 2; pop('Sour note'); }, smash(e) { band.shot('choke', 0, 0, .6); world.burst(e.s.x, e.s.y, 60, 22, [1.6, .6, .2]); world.kick = 1; pop('Smashed', 1); },
    fall() { band.shot('fall', 57, 0, .9); band.shot('timp', 38, 0, .8); muffle(420, .08); world.burst(sim.p.x, 2, 80, 20, [.9, .8, .7], 16); if (sim.lives > 0) call(sim.lives === 1 ? 'Last chance' : 'The band is waiting for you'); }, back() { muffle(20000, .25); call(guard.q, 3200); },
    gate(e) { const m = MOVES[e.m], when = Math.max(band.nextBar(.9), band.now + .9); open = Math.max(open, e.m); store.set(pk('open'), open); band.shot('gliss', 60, when - 1.3, .7); world.kick = 1.5; world.burst(sim.p.x, sim.p.y, 160, 34, [1.6, .9, .35], 3);
      const old = band.key, go = w => { band.play(m.key, w); band.shot('crash', 0, w, .75); band.shot('timp', 41, w, .7); bars(); card(m); setTimeout(() => band.free(old), 3000); next(e.m); }; if (!band.ctx || band.buf[m.key + '_rhythm'] && band.buf[m.key + '_lead']) go(when); else { waiting = m.key; band.load(m.key).then(() => { if (waiting === m.key && mode !== 'title') go(band.nextBar(.2)); }).catch(() => {}); } },
    arrive() { sim.flow = Math.max(sim.flow, 45); },
    finale() { const w = band.nextBar(.25); band.shot('gliss', 60, w - .9, .7); world.kick = 2; world.burst(sim.p.x, sim.p.y, 200, 40, [1.7, 1, .4], 3); band.decode('ending').then(b => { if (!band.ctx) return; const t = Math.max(w, band.ctx.currentTime + .05); band.stop(t); const s = band.endSrc = band.ctx.createBufferSource(); s.buffer = b; s.connect(band.tone); s.start(t); }).catch(() => {}); endAt = w; endHits = [0, 2.75, 4, 4.5, 5.2, 5.9, 6.6, 7.3, 8.2];  },
    win() { finish(true); }, over() { muffle(700, .3); band.mix([.5, 0, 0, 0, 0]); setTimeout(() => finish(false), 700); }
  };
  function finish(won) {
    if (mode !== 'play') return; mode = 'end'; const s = sim.stats, rec = sim.score > best; if (rec) { best = sim.score; store.set(pk('best'), best); }
    $('hud').hidden = true; const E = $('end'); E.hidden = false; E.querySelector('h2').textContent = won ? 'You swung the sun up' : 'The lights went down'; E.querySelector('.big').textContent = sim.score.toLocaleString(); E.querySelector('q').textContent = guard.name + ': ' + guard.q;
    lastScore = sim.score; const sc = store.get('scores', []), qual = sim.score > 0 && (sc.length < 10 || sim.score > sc[sc.length - 1].s); $('hsentry').hidden = !qual; if (qual) $('hsname').value = ''; drawHs();
    const rows = [[rec ? 'New best score' : 'Best score', best.toLocaleString()], ['Grabs on the beat', `${s.beat} of ${s.grabs}`], ['Longest run on the beat', s.best], ['Sweet releases', s.sweet], ['Notes picked up', s.notes], ['Solos', s.solos]]; E.querySelector('dl').innerHTML = rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');
    start = won ? 0 : sim.move; $('again').textContent = won ? 'Play again' : 'Try ' + MOVES[start].name + ' again'; setTimeout(() => $('again').focus({ preventScroll: true }), 350);
  }
  const hush = () => { if (band.ctx) { band.ctx.resume(); if (band.endSrc) { try { band.endSrc.stop(); } catch (e) {} band.endSrc = null; } band.stop(band.ctx.currentTime, .1); muffle(20000, .1); } };
  const home = () => { hush(); mode = 'title'; $('hud').hidden = true; $('end').hidden = $('paused').hidden = true; $('title').hidden = false; start = Math.min(start, open); roll(); sim = new Sim(start, 7); world.init = 0; tunes(); ready(); };
  const pause = () => { if (mode === 'play') { mode = 'paused'; sim.release(); band.ctx?.suspend(); $('paused').hidden = false; $('resume').focus({ preventScroll: true }); } else if (mode === 'paused') { mode = 'play'; band.ctx?.resume(); $('paused').hidden = true; document.activeElement?.blur(); } };
  const mute = () => { band.mute = !band.muted; $('waves').style.display = band.muted ? 'none' : ''; $('mute').setAttribute('aria-label', band.muted ? 'Unmute' : 'Mute'); };
  $('go').onclick = () => begin(start); $('again').onclick = () => { hush(); roll(); begin(start); }; $('home').onclick = $('quit').onclick = home; $('pause').onclick = $('resume').onclick = pause; $('mute').onclick = mute;

  const down = () => { if (mode !== 'play') return; const o = band.offBeat(), s = band.spb; sim.press(o < Math.min(.055, s * .16) ? 2 : o < Math.min(.115, s * .28) ? 1 : 0); }, up = () => { if (mode === 'play') sim.release(); };
  $('c').addEventListener('pointerdown', e => { e.preventDefault(); try { $('c').setPointerCapture(e.pointerId); } catch (x) {} down(); }); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, up); $('c').addEventListener('contextmenu', e => e.preventDefault());
  const keys = new Set(['Space', 'ArrowUp', 'KeyW', 'KeyZ', 'KeyX']); addEventListener('keydown', e => { if (e.repeat) { if (mode === 'play' && keys.has(e.code)) e.preventDefault(); return; } if (e.code === 'KeyP' || e.code === 'Escape') pause(); else if (e.code === 'KeyM') mute(); else if (keys.has(e.code) && mode === 'play') { e.preventDefault(); down(); } }); addEventListener('keyup', e => { if (keys.has(e.code)) up(); });
  addEventListener('blur', () => { if (mode === 'play') sim.release(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); }); addEventListener('resize', () => world?.resize());

  function hint() { if (hints > 4 || mode !== 'play') return ''; if (sim.state === 'swing' && sim.hang) return 'Press and hold, then let go as you swing up'; if (sim.state === 'swing') return sim.th > .35 && sim.w > 0 ? 'Let go' : 'Hold on'; if (sim.state === 'air' && sim.target()) return 'Hold to grab the ringed lamp'; return ''; }
  function frame(ms) {
    requestAnimationFrame(frame); const raw = Math.min(.2, (ms - last) / 1000 || .016), dt = Math.min(.05, raw); last = ms; if (!world) return;
    slow.push(raw); if (slow.length > 70) { slow.sort((a, b) => a - b); if (slow[35] > .024 && world.q > .5 && !document.hidden) { world.q *= .8; world.resize(); } slow = []; }
    if (mode === 'paused') return;
    if (mode === 'title') { sim.bot(4); sim.step(dt); if (sim.state === 'gate' || sim.state === 'finale' || sim.state === 'over') sim = new Sim(start, 7); sim.ev = []; }
    else { sim.step(dt); const ev = sim.ev; sim.ev = []; for (const e of ev) on[e.type]?.(e); }
    if (endAt) { while (endHits.length && band.now > endAt + endHits[0]) { const big = endHits.shift() > 4.4; for (let i = 0; i < (big ? 4 : 2); i++) world.burst(sim.p.x + 10 + Math.random() * 60, sim.p.y - 6 + Math.random() * 30, 60, 26, [[1.7, .9, .25], [1.6, .15, .1], [.3, 1.1, 1]][Math.floor(Math.random() * 3)], 9, -Math.random() * 40); world.kick = 1; if (big && !calm) world.cU.uFade.value = Math.max(world.cU.uFade.value, .12); } }
    const big = sim.state === 'gate' || sim.state === 'finale', tier = mode === 'title' || big ? 3 : Math.min(3, sim.tier), solo = sim.solo > 0 && !big && mode === 'play';
    if (mode === 'play' && sim.state !== 'over') band.mix(solo ? [1, .3, .9, .9, 1] : [1, tier > 0 ? 1.1 : 0, tier > 1 ? 1 : 0, tier > 2 ? 1 : 0, 0]); else if (mode === 'title') band.want = [1, 1, 1, 1, 0];
    world.draw(sim, dt, { beat: band.beat(), levels: band.meter(), tier, solo, title: mode !== 'play', target: sim.state === 'air' ? sim.target() : null, calm });
    if (mode === 'play') {
      shown += (sim.score - shown) * Math.min(1, dt * 12); $('score').textContent = Math.round(shown).toLocaleString(); $('mult').textContent = sim.mult > 1 ? '×' + sim.mult : ''; [...$('lives').children].forEach((l, i) => l.className = i < sim.lives ? '' : 'out');
      $('flow').style.width = (solo ? sim.solo / sim.soloLen * 100 : sim.flow) + '%'; $('meter').className = solo ? 'solo' : ''; document.querySelectorAll('#meter span').forEach((s, i) => s.className = i <= (solo ? 4 : tier) ? 'on' : ''); const h = hint(); if (h || hint.was) { if (h !== hint.was) { if (h) { clearTimeout(call.t); $('call').textContent = h; } $('call').className = h ? 'on' : ''; } hint.was = h; }
    }
  }
  requestAnimationFrame(frame);
  window.upswing = { get sim() { return sim; }, set sim(s) { sim = s; }, band, get world() { return world; }, begin, get mode() { return mode; } };
}
