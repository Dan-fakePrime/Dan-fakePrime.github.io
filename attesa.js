// «Corri, Dario!»: un minigioco a pixel da giocare mentre la città si carica. Un tasto solo: salta.
(() => {
  const L = document.getElementById('loader'), LO = document.getElementById('ldLogo');
  if (!L || !LO) return;
  const W = 192, H = 96, TERRA = 80, K = 'gts-attesa', st = document.createElement('style');
  st.textContent = `#ldGioco{align-self:flex-start;min-height:46px;padding:8px 16px;border:2px solid #111;border-radius:12px;background:#f2c14e;color:#1b1030;font:800 15px/1.2 Archivo,Arial,sans-serif;cursor:pointer;touch-action:manipulation}#ldGioco:focus-visible,#ldAtt button:focus-visible{outline:3px solid #7fd6ff;outline-offset:2px}
@media (orientation:portrait){#ldGioco{align-self:center}}
#ldAtt{position:fixed;inset:0;z-index:62;background:#160d28;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));touch-action:none;user-select:none;-webkit-user-select:none;font:700 14px/1.3 Archivo,Arial,sans-serif}
#ldAtt canvas{image-rendering:pixelated;width:min(100%,calc((100dvh - 84px)*2));aspect-ratio:2/1;border:3px solid #f2c14e;border-radius:6px;background:#2a1646}
#ldAtt .r{display:flex;align-items:center;gap:12px;width:min(100%,calc((100dvh - 84px)*2));min-height:46px}#ldAtt .r span{flex:1;min-width:0}#ldAtt .r i{display:block;height:6px;margin-top:4px;background:rgba(255,255,255,.18)}#ldAtt .r i b{display:block;height:6px;width:0;background:#f2c14e}
#ldAtt button{min-height:46px;padding:8px 16px;border:0;border-radius:11px;background:#33264f;color:#fff;font:800 14px Archivo,Arial,sans-serif;cursor:pointer}#ldAtt button.ok{background:#ff6b3d;color:#1b0d06}`;
  document.head.appendChild(st);
  const b = document.createElement('button');
  ((b.id = 'ldGioco'), (b.type = 'button'), (b.textContent = '🕹️ Minigioco'), LO.appendChild(b));
  // disegni a pixel: una lettera, un colore
  const PAL = { n: '#17110f', p: '#f0b98a', t: '#1c93a3', T: '#12626d', w: '#f4efe6', j: '#2b3f7a', J: '#1c2a55', s: '#f7f7f7', r: '#d9343f', R: '#8f1d2a', g: '#f2b84b', G: '#a96a1d', y: '#ffd84d', o: '#ff8a2b', v: '#3f8f57', V: '#245c38', a: '#a9b4c4', d: '#5c6675' };
  const SP = {
    d1: ['..nnnn..', '.nnnnnn.', '.nppnp..', '.ppppp..', '..ppp...', '.ttwtT..', 'tttwttT.', 'p.twt.p.', '..TTT...', '..jjj...', '.jj.jj..', 'jj...JJ.', 's.....s.'],
    d2: ['..nnnn..', '.nnnnnn.', '.nppnp..', '.ppppp..', '..ppp...', '.ttwtT..', '.ttwttT.', '.ptwtp..', '..TTT...', '..jjj...', '..jjJ...', '..jJ.J..', '..s..s..'],
    ds: ['..nnnn..', '.nnnnnn.', '.nppnp..', '.ppppp.p', 'p.ppp.t.', '.ttwtTt.', '..twtT..', '..twt...', '..TTT...', '..jjjj..', '.jj..JJ.', '.s....s.', '........'],
    idr: ['..rr..', '.rrrr.', '.rRRr.', 'rrrrrr', '.rrrr.', '.rRRr.', '.rrrr.', 'RRRRRR'],
    pap: ['...yy...', '..yynoo.', '..yyy...', 'y.yyyy..', 'yyyyyyy.', '.yyyyy..', '..o.o...'],
    cas: ['.vvvvvvvvv.', 'VVVVVVVVVVV', 'vvvvvvvvvvv', 'vVvvVvvVvvV', 'vVvvVvvVvvV', 'vVvvVvvVvvV', 'vvvvvvvvvvv', '.n.......n.'],
    pi1: ['a......a..', 'aa....aa..', '.aaaaaa.dd', '..aaaaaado', '...aaaa...'], pi2: ['..........', '..........', '.aaaaaa.dd', 'aaaaaaaado', 'a..aaaa..a'],
    pan: ['...gggg.', '.ggGgGgg', 'ggGgGggG', 'GGGGGGG.'],
  };
  const tela = (r) => { const c = document.createElement('canvas'), x = c.getContext('2d'); ((c.width = r[0].length), (c.height = r.length)); r.forEach((q, j) => [...q].forEach((k, i) => { PAL[k] && ((x.fillStyle = PAL[k]), x.fillRect(i, j, 1, 1)); })); return c; };
  let I = null, box = null, x = null, S = null, ultimo = 0, giro = 0, ac = null, pronto = !1, dito = !1, rec = 0;
  try { rec = Math.max(0, parseInt(localStorage.getItem(K), 10) || 0); } catch {}
  const suono = (f, d, t = 'square') => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime; ((o.type = t), o.frequency.setValueAtTime(f[0], n), o.frequency.linearRampToValueAtTime(f[1], n + d), g.gain.setValueAtTime(0.035, n), g.gain.linearRampToValueAtTime(0, n + d), o.connect(g).connect(ac.destination), o.start(), o.stop(n + d)); } catch {} };
  const nuova = () => (S = { fase: 0, y: 0, vy: 0, t: 0, m: 0, pani: 0, v: 62, q: [], p: [], dopo: 90, giri: 0, fx: [] });
  const punti = () => Math.floor(S.m / 8) + S.pani * 10;
  function salta() {
    if (!S) return;
    if (S.fase === 0) S.fase = 1;
    if (S.fase === 2) { if (S.t - S.fine > 0.5) (nuova(), (S.fase = 1)); return; }
    if (S.y <= 0.5) ((S.vy = 128), (S.y = 1), suono([240, 520], 0.13));
  }
  function passo(dt) {
    S.t += dt;
    if (S.fase !== 1) return;
    ((S.v = Math.min(128, 62 + S.m * 0.018)), (S.m += S.v * dt));
    // tenendo premuto si salta più in alto
    S.vy -= (dito && S.vy > 0 ? 300 : 520) * dt; S.y = Math.max(0, S.y + S.vy * dt); S.y === 0 && (S.vy = 0);
    S.dopo -= S.v * dt;
    if (S.dopo < 0) {
      const r = Math.random(), k = S.m > 900 && r > 0.78 ? 'pi1' : r < 0.36 ? 'idr' : r < 0.7 ? 'pap' : 'cas';
      (S.q.push({ k, x: W + 4, y: k === 'pi1' ? 27 : 0 }), (S.dopo = S.v * (0.95 + Math.random() * 0.9)));
      if (++S.giri % 3 !== 2) { const n = 1 + Math.floor(Math.random() * 3), h = k === 'pi1' ? 4 : 22 + Math.random() * 10; for (let i = 0; i < n; i++) S.p.push({ x: W + 4 + S.dopo * 0.5 + i * 11, y: h }); }
    }
    for (const o of S.q) o.x -= S.v * dt * (o.k === 'pap' ? 1.08 : o.k === 'pi1' ? 1.2 : 1);
    for (const o of S.p) o.x -= S.v * dt;
    ((S.q = S.q.filter((o) => o.x > -16)), (S.p = S.p.filter((o) => o.x > -12 && !o.via)));
    for (const o of S.p) if (o.x < 36 && o.x > 18 && Math.abs(o.y + 2 - (S.y + 6)) < 9) ((o.via = 1), S.pani++, S.fx.push({ x: o.x, y: o.y, t: 0 }), suono([660, 990], 0.1, 'triangle'));
    for (const o of S.q) { const c = I[o.k]; if (o.x + 1.5 < 33 && o.x + c.width - 1.5 > 26 && S.y + 0.5 < o.y + c.height - 1.5 && S.y + 11 > o.y + 1) { ((S.fase = 2), (S.fine = S.t), suono([200, 70], 0.3, 'sawtooth')); const n = punti(); if (n > rec) { ((rec = n), (S.nuovo = 1)); try { localStorage.setItem(K, String(rec)); } catch {} } break; } }
    for (const f of S.fx) ((f.t += dt), (f.y += 22 * dt)); S.fx = S.fx.filter((f) => f.t < 0.6);
  }
  const R = (c, a, d, w, h) => { ((x.fillStyle = c), x.fillRect(Math.round(a), Math.round(d), w, h)); };
  function testo(t, a, d, c, m = 8, al = 'left') { ((x.font = '700 ' + m + 'px "Pixelify Sans",Archivo,monospace'), (x.textAlign = al), (x.textBaseline = 'top'), (x.fillStyle = '#160d28'), x.fillText(t, a + 1, d + 1), (x.fillStyle = c), x.fillText(t, a, d)); }
  function disegna() {
    // si ripulisce tutto, sempre: se resta una striscia scoperta, lì si vedono i fotogrammi vecchi
    R('#2b1238', 0, 0, W, H);
    // tramonto a fasce, sole a strisce, palazzi e palme
    ['#2a1646', '#4a1d5a', '#7d2a63', '#b8405c', '#e8714c', '#f6a655'].forEach((c, i) => R(c, 0, i * 11, W, 12));
    for (let i = 0; i < 26; i++) { const w = Math.round(Math.sqrt(Math.max(0, 169 - (i - 13) ** 2))); (i > 10 && i % 4 === 3) || R(i < 12 ? '#ffe07a' : '#ffc35c', 140 - w, 26 + i, w * 2, 1); }
    const m = S.m;
    for (let i = 0; i < 16; i++) { const a = ((i * 17 - m * 0.12) % 272 + 272) % 272 - 24, h = 14 + ((i * 37) % 17); R('#5a2468', a, 66 - h, 15, h); for (let j = 3; j < h - 3; j += 5) for (let k = 2; k < 13; k += 5) (i * 7 + j * 3 + k) % 4 && R('#f6c164', a + k, 66 - h + j, 2, 2); }
    for (let i = 0; i < 6; i++) { const a = ((i * 47 - m * 0.4) % 282 + 282) % 282 - 26, h = 22 + (i % 3) * 4; R('#2b1238', a, 70 - h, 2, h); for (const [p, q, w] of [[-8, 0, 8], [2, 0, 8], [-6, -3, 6], [2, -3, 6], [-9, 2, 3], [8, 2, 3]]) R('#2f6b4c', a + p, 70 - h + q, w, 2); }
    (R('#8b8fa3', 0, 70, W, 13), R('#c9ccd8', 0, 70, W, 1), R('#5c6078', 0, 83, W, 2), R('#34344a', 0, 85, W, 11));
    for (let i = 0; i < 13; i++) R('#7b7f94', ((i * 16 - m) % 208 + 208) % 208 - 8, 71, 1, 12);
    for (let i = 0; i < 10; i++) R('#f3efe2', ((i * 24 - m) % 240 + 240) % 240 - 20, 90, 12, 1);
    for (const o of S.p) x.drawImage(I.pan, Math.round(o.x), Math.round(TERRA - o.y - 4 + Math.sin(S.t * 5 + o.x * 0.1)));
    for (const o of S.q) { const c = o.k === 'pi1' ? I[S.t % 0.36 < 0.18 ? 'pi1' : 'pi2'] : I[o.k]; x.drawImage(c, Math.round(o.x), Math.round(TERRA - o.y - c.height + (o.k === 'pap' && S.fase === 1 && S.t % 0.3 < 0.15 ? -1 : 0))); }
    const d = S.y > 0.5 || S.fase === 2 ? I.ds : S.fase === 1 && S.t % 0.24 < 0.12 ? I.d1 : I.d2; x.drawImage(d, 26, Math.round(TERRA - 13 - S.y));
    for (const f of S.fx) testo('+10', f.x, TERRA - f.y - 14, '#ffe07a', 7);
    (testo('PUNTI ' + punti(), 5, 3, '#fff'), testo('RECORD ' + rec, W - 5, 3, '#ffe07a', 8, 'right'));
    if (S.fase !== 1) ((x.globalAlpha = 0.72), R('#160d28', 0, 20, W, 39), (x.globalAlpha = 1));
    if (S.fase === 0) (testo('CORRI, DARIO!', W / 2, 24, '#ffe07a', 17, 'center'), testo('Tocca per saltare. Prendi il pane!', W / 2, 45, '#fff', 8, 'center'));
    if (S.fase === 2) (testo(S.nuovo ? 'NUOVO RECORD!' : 'AHIA!', W / 2, 24, '#ffe07a', 17, 'center'), testo(punti() + ' punti · tocca per riprovare', W / 2, 45, '#fff', 8, 'center'));
  }
  function ciclo(t) {
    if (!box) return;
    giro = requestAnimationFrame(ciclo);
    // mentre la città si carica qualche fotogramma salta: il gioco si ferma con lui, non ti fa perdere
    const dt = Math.min(0.034, (t - ultimo) / 1000 || 0); ultimo = t;
    (passo(dt), disegna());
    const p = document.getElementById('ldPct'), n = p ? p.textContent : '100%', e = box.querySelector('i b'); (e.style.width !== n && (e.style.width = n), (box.querySelector('em').textContent = pronto ? 'La città è pronta: entra quando vuoi' : 'Carico la città… ' + n));
  }
  function apri() {
    if (box) return;
    I = I || Object.fromEntries(Object.entries(SP).map(([k, r]) => [k, tela(r)]));
    box = document.createElement('div'); ((box.id = 'ldAtt'), box.setAttribute('role', 'dialog'), box.setAttribute('aria-label', 'Minigioco: Corri, Dario!'));
    box.innerHTML = '<canvas width="' + W * 2 + '" height="' + H * 2 + '"></canvas><div class="r"><span><em style="font-style:normal"></em><i><b></b></i></span><button type="button">Chiudi</button></div>';
    x = box.querySelector('canvas').getContext('2d'); (x.setTransform(2, 0, 0, 2, 0, 0), (x.imageSmoothingEnabled = !1));
    const bt = box.querySelector('button');
    const giu = (e) => { if (e.target.closest('button')) return; (e.preventDefault(), e.stopPropagation(), (dito = !0), salta()); }, su = (e) => { (e.stopPropagation(), (dito = !1)); };
    (box.addEventListener('pointerdown', giu), box.addEventListener('pointerup', su), box.addEventListener('pointercancel', su));
    for (const k of ['touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'click']) box.addEventListener(k, (e) => e.stopPropagation(), { passive: !0 });
    bt.addEventListener('click', chiudi);
    (addEventListener('keydown', tasto, !0), addEventListener('keyup', tasto, !0), document.body.appendChild(box), (A.su = !0), nuova(), (ultimo = performance.now()), (giro = requestAnimationFrame(ciclo)));
    pronto && segnaPronto();
  }
  function tasto(e) { if (e.key === 'Tab' || (e.target.closest && e.target.closest('#ldAtt button') && e.key === 'Enter')) return; (e.stopImmediatePropagation(), e.preventDefault()); if (e.key === 'Escape') return void (e.type === 'keydown' && chiudi()); if (e.type === 'keyup') dito = !1; else if (!e.repeat && [' ', 'ArrowUp', 'w', 'W', 'Enter'].includes(e.key)) ((dito = !0), salta()); }
  function segnaPronto() { const bt = box && box.querySelector('button'); bt && ((bt.textContent = 'Entra nel gioco'), (bt.className = 'ok')); }
  function chiudi() {
    if (!box) return;
    (cancelAnimationFrame(giro), removeEventListener('keydown', tasto, !0), removeEventListener('keyup', tasto, !0), box.remove(), (box = null), (A.su = !1), (dito = !1));
    ac && (ac.close().catch(() => {}), (ac = null)); const f = A.fine; ((A.fine = null), f && f());
  }
  // A.su = si sta giocando · A.fine = cosa fare quando si chiude, se la città è già pronta
  const A = (window.__attesa = { su: !1, fine: null, pronta(f) { ((pronto = !0), (A.fine = f), segnaPronto()); }, apri });
  for (const k of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown']) b.addEventListener(k, (e) => e.stopPropagation(), { passive: !0 });
  b.addEventListener('click', (e) => { (e.stopPropagation(), apri()); });
})();
