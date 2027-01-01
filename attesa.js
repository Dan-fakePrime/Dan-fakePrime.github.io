// Tre minigiochi a pixel da giocare mentre la città si carica: «Corri, Dario!», «Scrauso Drift» e «Acchiappa le papere».
// Girano su un filo a parte (Worker): costruire la città blocca la pagina, ma il disegno qui resta fluido.
// Questo stesso file fa le due parti: nella pagina apre la finestra, nel Worker fa girare il gioco.
const W = 192, H = 96;
function motore(x, dice) {
  const TERRA = 80;
  const PAL = { n: '#17110f', p: '#f0b98a', t: '#1c93a3', T: '#12626d', w: '#f4efe6', j: '#2b3f7a', J: '#1c2a55', s: '#f7f7f7', r: '#d9343f', R: '#8f1d2a', g: '#f2b84b', G: '#a96a1d', y: '#ffd84d', o: '#ff8a2b', v: '#3f8f57', V: '#245c38', a: '#a9b4c4', d: '#5c6675' };
  const SP = {
    d1: ['..nnnn..', '.nnnnnn.', '.nppnp..', '.ppppp..', '..ppp...', '.ttwtT..', 'tttwttT.', 'p.twt.p.', '..TTT...', '..jjj...', '.jj.jj..', 'jj...JJ.', 's.....s.'],
    d2: ['..nnnn..', '.nnnnnn.', '.nppnp..', '.ppppp..', '..ppp...', '.ttwtT..', '.ttwttT.', '.ptwtp..', '..TTT...', '..jjj...', '..jjJ...', '..jJ.J..', '..s..s..'],
    ds: ['..nnnn..', '.nnnnnn.', '.nppnp..', '.ppppp.p', 'p.ppp.t.', '.ttwtTt.', '..twtT..', '..twt...', '..TTT...', '..jjjj..', '.jj..JJ.', '.s....s.', '........'],
    idr: ['..rr..', '.rrrr.', '.rRRr.', 'rrrrrr', '.rrrr.', '.rRRr.', '.rrrr.', 'RRRRRR'],
    pap: ['...yy...', '..yynoo.', '..yyy...', 'y.yyyy..', 'yyyyyyy.', '.yyyyy..', '..o.o...'],
    cas: ['.vvvvvvvvv.', 'VVVVVVVVVVV', 'vvvvvvvvvvv', 'vVvvVvvVvvV', 'vVvvVvvVvvV', 'vVvvVvvVvvV', 'vvvvvvvvvvv', '.n.......n.'],
    pi1: ['a......a..', 'aa....aa..', '.aaaaaa.dd', '..aaaaaado', '...aaaa...'], pi2: ['..........', '..........', '.aaaaaa.dd', 'aaaaaaaado', 'a..aaaa..a'],
    au: ['...nnnnnnn.....','..naaaannaan...','.rrrrrrrrrrrrr.','rrrrrrrrrrrrrry','RrnnnrrrrrnnnrR','.nnannrrrnnann.','..nnn.....nnn..'],
    au2: ['....nnnnnnn....','...naannaaaan..','.jjjjjjjjjjjjj.','yjjjjjjjjjjjjjj','JjnnnjjjjjnnnjJ','.nnannjjjnnann.','..nnn.....nnn..'],
    cam: ['wwwwwwwwwww....','wwwwwwwwwwwvvv.','wwwwwwwwwwwvaan','wwwwwwwwwwwvaan','wwwwwwwwwwwvvvv','VVVVVVVVVVVVVVy','.nnn......nnn..','.nan......nan..','.nnn......nnn..'],
    cono: ['..o..','..o..','.www.','.ooo.','ooooo'],
    ces: ['g......g','GgGgGgGG','gGgGgGgg','.GgGgGg.'],
    pan: ['...gggg.', '.ggGgGgg', 'ggGgGggG', 'GGGGGGG.'],
  };
  const tela = (r, giu) => { const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(r[0].length, r.length) : document.createElement('canvas'); ((c.width = r[0].length), (c.height = r.length)); const q0 = c.getContext('2d'); r.forEach((q, j) => [...q].forEach((k, i) => { PAL[k] && ((q0.fillStyle = PAL[k]), q0.fillRect(giu ? r[0].length - 1 - i : i, j, 1, 1)); })); return c; };
  const I = Object.fromEntries(Object.entries(SP).map(([k, r]) => [k, tela(r)]));
  // la fila contraria: le stesse auto girate
  I.au2g = tela(SP.au2.map((r) => r)); I.camg = tela(SP.cam, 1);
  const suono = (f, d, t) => dice({ s: [f, d, t] });
  const cas = (a, b) => a + Math.random() * (b - a);
  let S = null, G = 'corri', rec = 0, dito = !1, solo = !1;
  const R = (c, a, d, w, h) => { ((x.fillStyle = c), x.fillRect(Math.round(a), Math.round(d), w, h)); };
  const T = (t, a, d, c, m = 8, al = 'left') => { ((x.font = '600 ' + m + 'px "Pixelify Sans",Archivo,monospace'), (x.textAlign = al), (x.textBaseline = 'top'), (x.fillStyle = '#160d28'), x.fillText(t, a + 1, d + 1), (x.fillStyle = c), x.fillText(t, a, d)); };
  const giro = (v, n) => ((v % n) + n) % n;
  function tramonto(m) {
    // si ripulisce tutto, sempre: se resta una striscia scoperta, lì si vedono i fotogrammi vecchi
    R('#2b1238', 0, 0, W, H);
    ['#2a1646', '#4a1d5a', '#7d2a63', '#b8405c', '#e8714c', '#f6a655'].forEach((c, i) => R(c, 0, i * 11, W, 12));
    for (let i = 0; i < 26; i++) { const w = Math.round(Math.sqrt(Math.max(0, 169 - (i - 13) ** 2))); (i > 10 && i % 4 === 3) || R(i < 12 ? '#ffe07a' : '#ffc35c', 140 - w, 26 + i, w * 2, 1); }
    for (let i = 0; i < 16; i++) { const a = giro(i * 17 - m * 0.12, 272) - 24, h = 14 + ((i * 37) % 17); R('#5a2468', a, 66 - h, 15, h); for (let j = 3; j < h - 3; j += 5) for (let k = 2; k < 13; k += 5) (i * 7 + j * 3 + k) % 4 && R('#f6c164', a + k, 66 - h + j, 2, 2); }
  }
  const palme = (m, y, v = 0.4) => { for (let i = 0; i < 6; i++) { const a = giro(i * 47 - m * v, 282) - 26, h = 22 + (i % 3) * 4; R('#2b1238', a, y - h, 2, h); for (const [p, q, w] of [[-8, 0, 8], [2, 0, 8], [-6, -3, 6], [2, -3, 6], [-9, 2, 3], [8, 2, 3]]) R('#2f6b4c', a + p, y - h + q, w, 2); } };
  const finito = (n) => { ((S.fase = 2), (S.fine = S.t), suono([200, 70], 0.3, 'sawtooth')); if (n > rec) ((rec = n), (S.nuovo = 1), dice({ rec: n, g: G })); };
  const GIOCHI = {
    corri: {
      nome: 'CORRI, DARIO!', come: 'Tocca per saltare. Prendi il pane!',
      nuova: () => ({ y: 0, vy: 0, m: 0, pani: 0, v: 62, q: [], p: [], dopo: 90, giri: 0 }),
      punti: () => Math.floor(S.m / 8) + S.pani * 10,
      tocca() { if (S.y <= 0.5) ((S.vy = 128), (S.y = 1), suono([240, 520], 0.13)); },
      passo(dt) {
        ((S.v = Math.min(128, 62 + S.m * 0.018)), (S.m += S.v * dt * (solo ? 0.0 : 1)), (S.sc = (S.sc || 0) + S.v * dt));
        // Dario salta da solo quando la pagina è occupata
        if (solo && S.y <= 0.5 && S.q.some((o) => o.k !== 'pi1' && o.x > 34 && o.x < 34 + S.v * 0.2)) S.vy = 150, S.y = 1;
        S.vy -= ((dito || solo) && S.vy > 0 ? 300 : 520) * dt; S.y = Math.max(0, S.y + S.vy * dt); S.y === 0 && (S.vy = 0);
        S.dopo -= S.v * dt;
        if (S.dopo < 0) {
          const r = Math.random(), k = S.m > 900 && r > 0.78 ? 'pi1' : r < 0.36 ? 'idr' : r < 0.7 ? 'pap' : 'cas';
          (S.q.push({ k, x: W + 4, y: k === 'pi1' ? 27 : 0 }), (S.dopo = S.v * cas(0.95, 1.85)));
          if (++S.giri % 3 !== 2) { const n = 1 + Math.floor(Math.random() * 3), h = k === 'pi1' ? 4 : cas(22, 32); for (let i = 0; i < n; i++) S.p.push({ x: W + 4 + S.dopo * 0.5 + i * 11, y: h }); }
        }
        for (const o of S.q) o.x -= S.v * dt * (o.k === 'pap' ? 1.08 : o.k === 'pi1' ? 1.2 : 1);
        for (const o of S.p) o.x -= S.v * dt;
        ((S.q = S.q.filter((o) => o.x > -16)), (S.p = S.p.filter((o) => o.x > -12 && !o.via)));
        for (const o of S.p) if (o.x < 36 && o.x > 18 && Math.abs(o.y + 2 - (S.y + 6)) < 9) ((o.via = 1), S.pani++, S.fx.push({ x: o.x, y: TERRA - o.y - 14, t: 0, s: '+10' }), suono([660, 990], 0.1, 'triangle'));
        if (!solo) for (const o of S.q) { const c = I[o.k]; if (o.x + 1.5 < 33 && o.x + c.width - 1.5 > 26 && S.y + 0.5 < o.y + c.height - 1.5 && S.y + 11 > o.y + 1) { finito(this.punti()); break; } }
      },
      disegna() {
        const m = S.sc || 0; (tramonto(m), palme(m, 70));
        (R('#8b8fa3', 0, 70, W, 13), R('#c9ccd8', 0, 70, W, 1), R('#5c6078', 0, 83, W, 2), R('#34344a', 0, 85, W, 11));
        for (let i = 0; i < 13; i++) R('#7b7f94', giro(i * 16 - m, 208) - 8, 71, 1, 12);
        for (let i = 0; i < 10; i++) R('#f3efe2', giro(i * 24 - m, 240) - 20, 90, 12, 1);
        for (const o of S.p) x.drawImage(I.pan, Math.round(o.x), Math.round(TERRA - o.y - 4 + Math.sin(S.t * 5 + o.x * 0.1)));
        for (const o of S.q) { const c = o.k === 'pi1' ? I[S.t % 0.36 < 0.18 ? 'pi1' : 'pi2'] : I[o.k]; x.drawImage(c, Math.round(o.x), Math.round(TERRA - o.y - c.height + (o.k === 'pap' && S.fase === 1 && S.t % 0.3 < 0.15 ? -1 : 0))); }
        x.drawImage(S.y > 0.5 || S.fase === 2 ? I.ds : S.fase === 1 && S.t % 0.24 < 0.12 ? I.d1 : I.d2, 26, Math.round(TERRA - 13 - S.y));
      },
    },
    auto: {
      nome: 'SCRAUSO DRIFT', come: 'Tocca sopra o sotto: cambi corsia',
      nuova: () => ({ c: 1, y: 1, m: 0, sc: 0, pani: 0, v: 70, q: [], p: [], dopo: 80 }),
      punti: () => Math.floor(S.m / 10) + S.pani * 10,
      tocca(px, py) { const c = Math.max(0, Math.min(3, S.c + (py < 0.5 ? -1 : 1))); c !== S.c && ((S.c = c), suono([180, 260], 0.08)); },
      passo(dt) {
        ((S.v = Math.min(165, 70 + S.m * 0.022)), (S.sc += S.v * dt), solo || (S.m += S.v * dt));
        S.y += (S.c - S.y) * Math.min(1, dt * 12);
        // se la pagina è occupata l'auto si sposta da sola nella corsia più libera
        if (solo) { const vic = (c) => S.q.reduce((d, o) => (o.c === c && o.x > 8 ? Math.min(d, o.x) : d), 999); if (vic(S.c) < 80) { let b = S.c; for (const c of [S.c - 1, S.c + 1]) if (c >= 0 && c < 4 && vic(c) > vic(b) + 6) b = c; S.c = b; } }
        S.dopo -= S.v * dt;
        if (S.dopo < 0) {
          const a = Math.floor(cas(0, 4)), n = S.m > 500 && Math.random() > 0.55 ? 2 : 1, L = [a, (a + 1 + Math.floor(cas(0, 3))) % 4].slice(0, n);
          for (const c of L) { const r = Math.random(); S.q.push({ c, x: W + 4 + cas(0, 10), k: r < 0.4 ? 'au2' : r < 0.7 ? 'cam' : 'cono' }); }
          const l = [0, 1, 2, 3].filter((c) => !L.includes(c)); if (Math.random() < 0.75) { const c = l[Math.floor(cas(0, l.length))]; for (let i = 0; i < 3; i++) S.p.push({ c, x: W + 6 + i * 12 }); }
          S.dopo = Math.max(62, S.v * cas(0.75, 1.15));
        }
        for (const o of S.q) o.x -= S.v * dt * (o.k === 'cono' ? 1 : 0.72);
        for (const o of S.p) o.x -= S.v * dt;
        ((S.q = S.q.filter((o) => o.x > -20)), (S.p = S.p.filter((o) => o.x > -12 && !o.via)));
        for (const o of S.p) if (o.x < 37 && o.x > 14 && Math.abs(o.c - S.y) < 0.6) ((o.via = 1), S.pani++, S.fx.push({ x: o.x, y: 38 + o.c * 13, t: 0, s: '+10' }), suono([660, 990], 0.1, 'triangle'));
        if (!solo) for (const o of S.q) if (o.x < 34 && o.x + I[o.k].width > 22 && Math.abs(o.c - S.y) < 0.62) { finito(this.punti()); break; }
      },
      disegna() {
        const m = S.sc; x.save(); x.translate(0, -28); (tramonto(m), palme(m, 72, 0.5)); x.restore();
        (R('#c9ccd8', 0, 42, W, 2), R('#3a3a50', 0, 44, W, 52));
        for (let c = 1; c < 4; c++) for (let i = 0; i < 10; i++) R('#e9e4d2', giro(i * 24 - m, 240) - 20, 43 + c * 13, 12, 1);
        const cor = (c) => 45 + c * 13;
        for (const o of S.p) x.drawImage(I.pan, Math.round(o.x), Math.round(cor(o.c) + 4));
        for (let c = 0; c < 4; c++) { for (const o of S.q) if (o.c === c) x.drawImage(I[o.k], Math.round(o.x), Math.round(cor(c) + 10 - I[o.k].height)); if (Math.round(S.y) === c) { const y = Math.round(cor(S.y) + 3 + (S.t % 0.2 < 0.1 ? 0 : 0.6)); (S.fase === 1 && (R('#f3b0a0', 15 - ((S.t * 60) % 6), y + 5, 3, 1), R('#ffd9a0', 11 - ((S.t * 90) % 7), y + 4, 2, 1)), x.drawImage(I.au, 20, y)); } }
      },
    },
    papere: {
      nome: 'PIOVONO PAPERE!', come: 'Trascina: papere sì, idranti no',
      nuova: () => ({ px: 96, vx: 96, n: 0, vite: 3, q: [], dopo: 0.6, sc: 0 }),
      punti: () => S.n * 10,
      tocca(px) { S.vx = px * W; }, muovi(px) { S.vx = px * W; },
      passo(dt) {
        S.sc += dt * 6;
        if (solo) { const t = S.q.filter((o) => o.k === 'pap').sort((a, b) => b.y - a.y)[0]; t && (S.vx = t.x + 4); }
        const d = S.vx - S.px; ((S.dir = d < -1 ? -1 : d > 1 ? 1 : 0), (S.px += Math.max(-190 * dt, Math.min(190 * dt, d)))); S.px = Math.max(8, Math.min(W - 8, S.px));
        if ((S.dopo -= dt) < 0) (S.q.push({ k: Math.random() < 0.74 ? 'pap' : 'idr', x: cas(8, W - 16), y: -8, v: cas(30, 42) + S.n * 0.9 }), (S.dopo = Math.max(0.34, 0.95 - S.n * 0.014)));
        for (const o of S.q) {
          o.y += o.v * dt;
          if (o.y > 58 && o.y < 70 && Math.abs(o.x + 4 - S.px) < 9) { o.via = 1; if (o.k === 'pap') (solo || S.n++, S.fx.push({ x: o.x, y: 52, t: 0, s: solo ? '' : '+10' }), suono([660, 990], 0.1, 'triangle')); else if (!solo) (S.vite--, suono([200, 90], 0.2, 'sawtooth')); }
          else if (o.y > 76) { o.via = 1; o.k === 'pap' && !solo && (S.vite--, suono([260, 160], 0.14)); }
        }
        S.q = S.q.filter((o) => !o.via); S.vite <= 0 && finito(this.punti());
      },
      disegna() {
        (tramonto(S.sc), palme(0, 72)); (R('#8b8fa3', 0, 80, W, 16), R('#c9ccd8', 0, 80, W, 1)); for (let i = 0; i < 13; i++) R('#7b7f94', i * 16, 81, 1, 15);
        for (const o of S.q) x.drawImage(I[o.k], Math.round(o.x), Math.round(o.y));
        const a = Math.round(S.px); (x.drawImage(S.dir && S.t % 0.24 < 0.12 ? I.d1 : I.d2, a - 4, 68), x.drawImage(I.ces, a - 4, 64));
        for (let i = 0; i < 3; i++) R(i < S.vite ? '#ff5a6e' : '#5a2468', W / 2 - 13 + i * 10, 5, 6, 5);
      },
    },
  };
  const nuova = () => (S = { fase: 0, t: 0, fx: [], ...GIOCHI[G].nuova() });
  nuova();
  return {
    gioco(g, r) { ((G = GIOCHI[g] ? g : 'corri'), (rec = r || 0), nuova()); },
    tocca(px, py) { if (S.fase === 2) { if (S.t - S.fine > 0.5) (nuova(), (S.fase = 1)); return; } S.fase = 1; ((dito = !0), GIOCHI[G].tocca(px, py)); },
    muovi(px, py) { S.fase === 1 && GIOCHI[G].muovi && GIOCHI[G].muovi(px, py); },
    su() { dito = !1; },
    giro(dt, occupata) {
      const g = GIOCHI[G]; ((solo = occupata), (S.t += dt)); S.fase === 1 && g.passo(dt);
      for (const f of S.fx) ((f.t += dt), (f.y -= 22 * dt)); S.fx = S.fx.filter((f) => f.t < 0.6);
      g.disegna(); for (const f of S.fx) f.s && T(f.s, f.x, f.y, '#ffe07a', 7);
      (T('PUNTI ' + g.punti(), 5, 3, '#fff'), T('RECORD ' + rec, W - 5, 3, '#ffe07a', 8, 'right'));
      if (S.fase !== 1) { ((x.globalAlpha = 0.72), R('#160d28', 0, 20, W, 39), (x.globalAlpha = 1)); const f = S.fase === 2; (T(f ? (S.nuovo ? 'NUOVO RECORD!' : 'AHIA!') : g.nome, W / 2, 24, '#ffe07a', 17, 'center'), T(f ? g.punti() + ' punti · tocca per riprovare' : g.come, W / 2, 45, '#fff', 7, 'center')); }
      else if (solo) T('costruisco la città: guido io!', W / 2, 13, '#bfe9ff', 7, 'center');
    },
  };
}
if (typeof document === 'undefined') {
  // nel Worker: la pagina manda un battito a ogni fotogramma; se manca, la città la sta tenendo occupata
  let m = null, batte = 0, prima = 0;
  const via = (t) => { const dt = Math.min(0.034, (t - prima) / 1000 || 0); ((prima = t), m.giro(dt, performance.now() - batte > 170)); (self.requestAnimationFrame || ((f) => setTimeout(() => f(performance.now()), 16)))(via); };
  self.onmessage = (e) => {
    const d = e.data;
    if (d.f) try { const f = new FontFace('Pixelify Sans', 'url(' + d.f + ')', { weight: '600' }); (self.fonts.add(f), f.load().catch(() => {})); } catch {}
    if (d.c) { const x = d.c.getContext('2d'); (x.setTransform(2, 0, 0, 2, 0, 0), (x.imageSmoothingEnabled = !1), (m = motore(x, (q) => postMessage(q))), (batte = performance.now()), postMessage({ pronto: 1 }), m.gioco(d.g, d.r), via(performance.now())); }
    else if (d.b) batte = performance.now();
    else if (d.g) m.gioco(d.g, d.r);
    else if (d.t) m[d.t](d.x, d.y);
  };
} else (() => {
  const L = document.getElementById('loader'), LO = document.getElementById('ldLogo');
  if (!L || !LO) return;
  const K = { corri: 'gts-attesa', auto: 'gts-attesa-auto', papere: 'gts-attesa-papere' }, NOMI = { corri: '🏃 Corri', auto: '🏎️ Auto', papere: '🦆 Papere' }, st = document.createElement('style');
  st.textContent = `#ldGioco{align-self:flex-start;min-height:46px;padding:8px 16px;border:2px solid #111;border-radius:12px;background:#f2c14e;color:#1b1030;font:800 15px/1.2 Archivo,Arial,sans-serif;cursor:pointer;touch-action:manipulation}#ldGioco:focus-visible,#ldAtt button:focus-visible{outline:3px solid #7fd6ff;outline-offset:2px}
@media (orientation:portrait){#ldGioco{align-self:center}}
#ldAtt{position:fixed;inset:0;z-index:62;background:#160d28;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));touch-action:none;user-select:none;-webkit-user-select:none;font:700 14px/1.3 Archivo,Arial,sans-serif}
#ldAtt canvas{image-rendering:pixelated;width:min(100%,calc((100dvh - 84px)*2));aspect-ratio:2/1;border:3px solid #f2c14e;border-radius:6px;background:#2a1646}
#ldAtt .r{display:flex;align-items:center;gap:12px;width:min(100%,calc((100dvh - 84px)*2));min-height:46px}#ldAtt .r span{flex:1;min-width:0}#ldAtt .r i{display:block;height:6px;margin-top:4px;background:rgba(255,255,255,.18)}#ldAtt .r i b{display:block;height:6px;width:0;background:#f2c14e}
#ldAtt button{min-height:46px;padding:8px 16px;border:0;border-radius:11px;background:#33264f;color:#fff;font:800 14px Archivo,Arial,sans-serif;cursor:pointer}#ldAtt button.ok{background:#ff6b3d;color:#1b0d06}#ldAtt .g{display:flex;gap:6px}#ldAtt .g button{padding:8px 11px}#ldAtt .g [aria-pressed=true]{background:#f2c14e;color:#1b1030}`;
  document.head.appendChild(st);
  const b = document.createElement('button');
  ((b.id = 'ldGioco'), (b.type = 'button'), (b.textContent = '🕹️ Minigiochi'), LO.appendChild(b));
  let box = null, w = null, m = null, giro = 0, ultimo = 0, ac = null, pronto = !1, g = 'corri';
  const leggi = (k) => { try { return Math.max(0, parseInt(localStorage.getItem(k), 10) || 0); } catch { return 0; } }, scrivi = (k, v) => { try { localStorage.setItem(k, String(v)); } catch {} };
  const suono = (f, d, t = 'square') => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), q = ac.createGain(), n = ac.currentTime; ((o.type = t), o.frequency.setValueAtTime(f[0], n), o.frequency.linearRampToValueAtTime(f[1], n + d), q.gain.setValueAtTime(0.035, n), q.gain.linearRampToValueAtTime(0, n + d), o.connect(q).connect(ac.destination), o.start(), o.stop(n + d)); } catch {} };
  const sente = (d) => { d.s && box && suono(...d.s); d.rec && d.rec > leggi(K[d.g]) && scrivi(K[d.g], d.rec); };
  const manda = (t, x, y) => (m ? m[t](x, y) : w && w.postMessage({ t, x, y }));
  function scegli(k) { g = k; scrivi('gts-attesa-g', Object.keys(K).indexOf(k)); const r = leggi(K[k]); m ? m.gioco(k, r) : w && w.postMessage({ g: k, r }); for (const q of box.querySelectorAll('[data-g]')) q.setAttribute('aria-pressed', q.dataset.g === k); }
  // senza Worker (browser vecchi) il gioco gira nella pagina, come prima
  function qui(c) { const x = c.getContext('2d'); (x.setTransform(2, 0, 0, 2, 0, 0), (x.imageSmoothingEnabled = !1), (m = motore(x, sente)), m.gioco(g, leggi(K[g]))); }
  function nuovaTela() { const c = document.createElement('canvas'); ((c.width = W * 2), (c.height = H * 2)); const v = box.querySelector('canvas'); (v ? v.replaceWith(c) : box.prepend(c)); return c; }
  // il filo a parte si prende dal file; se il telefono non glielo lascia aprire, dal testo già letto dalla pagina; se no si gioca qui
  function accendi(dove = import.meta.url, prove = 1) {
    const c = nuovaTela();
    try {
      if (!c.transferControlToOffscreen) throw 0;
      const q = new Worker(dove, { type: 'module' }), o = c.transferControlToOffscreen(); let vivo = !1;
      const rotto = () => {
        if (vivo || w !== q || !box) return;
        (q.terminate(), (w = null));
        if (!prove) return qui(nuovaTela());
        fetch(import.meta.url).then((r) => (r.ok ? r.blob() : Promise.reject())).then((t) => box && !w && !m && accendi(URL.createObjectURL(new Blob([t], { type: 'text/javascript' })), 0)).catch(() => box && !w && !m && qui(nuovaTela()));
      };
      ((w = q), (q.onmessage = (e) => { e.data.pronto && (vivo = !0); sente(e.data); }), (q.onerror = rotto), q.postMessage({ c: o, g, r: leggi(K[g]), f: new URL('./fonts/pixelify-600.woff2', import.meta.url).href }, [o]));
    } catch { (w && (w.terminate(), (w = null)), qui(nuovaTela())); }
  }
  function ciclo(t) {
    if (!box) return;
    giro = requestAnimationFrame(ciclo);
    const dt = Math.min(0.034, (t - ultimo) / 1000 || 0); ultimo = t;
    m ? m.giro(dt, !1) : w && w.postMessage({ b: 1 });
    const p = document.getElementById('ldPct'), n = p ? p.textContent : '100%', e = box.querySelector('i b'); (e.style.width !== n || !box._n) && ((e.style.width = n), (box._n = n), (box.querySelector('em').textContent = 'Carico la città… ' + n)); pronto && box._n !== 'ok' && ((box._n = 'ok'), (e.style.width = n), (box.querySelector('em').textContent = 'La città è pronta: entra quando vuoi'));
  }
  function apri() {
    if (box) return;
    g = Object.keys(K)[(leggi('gts-attesa-g') + 1) % 3];
    box = document.createElement('div'); ((box.id = 'ldAtt'), box.setAttribute('role', 'dialog'), box.setAttribute('aria-label', 'Minigiochi'));
    box.innerHTML = '<div class="r"><div class="g">' + Object.entries(NOMI).map(([k, n]) => `<button type="button" data-g="${k}">${n}</button>`).join('') + '</div><span><em style="font-style:normal"></em><i><b></b></i></span><button type="button" class="ch">Chiudi</button></div>';
    const dove = (e) => { const q = box.querySelector('canvas').getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - q.left) / q.width)), Math.max(0, Math.min(1, (e.clientY - q.top) / q.height))]; };
    const giu = (e) => { if (e.target.closest('button')) return; (e.preventDefault(), e.stopPropagation(), manda('tocca', ...dove(e))); };
    (box.addEventListener('pointerdown', giu), box.addEventListener('pointermove', (e) => { (e.buttons || e.pointerType === 'touch') && manda('muovi', ...dove(e)); }));
    for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, (e) => { (e.stopPropagation(), manda('su')); });
    for (const k of ['touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'click']) box.addEventListener(k, (e) => e.stopPropagation(), { passive: !0 });
    for (const q of box.querySelectorAll('[data-g]')) q.addEventListener('click', () => scegli(q.dataset.g));
    box.querySelector('.ch').addEventListener('click', chiudi);
    (addEventListener('keydown', tasto, !0), addEventListener('keyup', tasto, !0), document.body.appendChild(box), (A.su = !0), accendi(), scegli(g), (ultimo = performance.now()), (giro = requestAnimationFrame(ciclo)));
    pronto && segnaPronto();
  }
  function tasto(e) {
    if (e.key === 'Tab' || (e.target.closest && e.target.closest('#ldAtt button') && (e.key === 'Enter' || e.key === ' '))) return;
    (e.stopImmediatePropagation(), e.preventDefault());
    if (e.key === 'Escape') return void (e.type === 'keydown' && chiudi());
    if (e.type === 'keyup') return manda('su');
    const k = { ' ': [0.5, 0], ArrowUp: [0.5, 0], w: [0.5, 0], Enter: [0.5, 0], ArrowDown: [0.5, 1], s: [0.5, 1], ArrowLeft: [0.06, 0.5], a: [0.06, 0.5], ArrowRight: [0.94, 0.5], d: [0.94, 0.5] }[e.key]; k && !e.repeat && manda('tocca', ...k);
  }
  function segnaPronto() { const bt = box && box.querySelector('.ch'); bt && ((bt.textContent = 'Entra nel gioco'), bt.classList.add('ok')); }
  function chiudi() {
    if (!box) return;
    (cancelAnimationFrame(giro), removeEventListener('keydown', tasto, !0), removeEventListener('keyup', tasto, !0), w && w.terminate(), (w = m = null), box.remove(), (box = null), (A.su = !1));
    ac && (ac.close().catch(() => {}), (ac = null)); const f = A.fine; ((A.fine = null), f && f());
  }
  // A.su = si sta giocando · A.fine = cosa fare quando si chiude, se la città è già pronta
  const A = (window.__attesa = { su: !1, fine: null, pronta(f) { ((pronto = !0), (A.fine = f), segnaPronto()); }, apri });
  for (const k of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown']) b.addEventListener(k, (e) => e.stopPropagation(), { passive: !0 });
  b.addEventListener('click', (e) => { (e.stopPropagation(), apri()); });
})();
