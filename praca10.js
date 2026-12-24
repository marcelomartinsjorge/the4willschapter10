// Cap. X · o jogo da praça (d04) · "Pisar onde Kronk pisar"
// Fatos do mundo: o Tacet só reage a magia. O velho atravessa na frente, com a luz apagada; barulho o assusta, a luz acende, e os bronzes viram para a luz.
// Os bronzes marcham em três passos e um silêncio. Cada toque é um passo do Kronk, e o Pakk repete cada um, um passo depois.
// Não há derrota nem recomeço. Usa o palco das cenas vivas; para tirar: apagar este arquivo, a linha no index.html e o `cenaPortao` da d04.
(() => {
'use strict';
const V = window.CENA_VIVA10; if (!V) return;
const S = 'assets/sprites/', I = 'assets/images/', SFX = 'assets/audio/sfx/', H = 720, CHAO = 640, W1 = 1680, PASSOS = 18, LARG = 97;
const F = {   // folha, colunas, quadros por passo, quadro de apoio (os dois pés no chão), altura do corpo na folha, do topo ao pé, altura na tela
  kronk: { u: S + 'kronk/andar.webp', c: 6, l: 5, n: 26, passo: 13, apoio: 4, ref: 270, pe: 275, h: 330 },
  pakk: { u: S + 'pakk/andar.webp', c: 5, l: 5, n: 24, passo: 12, apoio: 6, ref: 288, pe: 293, h: 172 },
  tacet: { u: S + 'tacet/andar.webp', c: 5, l: 5, n: 24, passo: 24, apoio: 10, ref: 271, pe: 286, h: 268 },
};
const OLHOS = [[334, 372], [487, 374], [552, 374], [697, 376], [744, 374], [793, 374], [967, 376], [1025, 372], [1158, 375], [1201, 372], [1251, 375], [1440, 374], [1506, 373], [1695, 374]];   // cabeças ao fundo, em 1916 × 821
V._.PRECISA.praca = () => V._.pega('praca', [I + 'cena/praca-larga.webp', F.kronk.u, F.pakk.u, F.tacet.u, I + 'rostos/aheryn-jogo.jpg', I + 'rostos/aheryn-aceso.jpg']);
V.praca = V._.abre('praca', praca);
V._.sons.praca = ['tacet-passo', 'pisar', 'passo-pakk', 'luz'];

function praca(im, k, resolve) {
  const p = V._.palco('praca', k, resolve), { A, U, el, cx, parado } = p, [fundo, iK, iP, iT, rosto, aceso] = im, t = (n) => k.sub(k.tr(k.L.praca.t[n])), toque = matchMedia('(pointer: coarse)').matches;
  let fase = 'cartao', c0 = 0, P = .52, SIL = .64, ult = -1, n = 0, nP = 0, sustos = 0, seguidos = 0, soPakk = 0, luz = 0, tSusto = 0, travado = 0, fila = [], cam = 0, olhou = 0, viuPar = false, fimT = 0, marcas = [], ciclos = 0, recua = false;
  const K = { x: 330, de: 330, t0: -9, q: F.kronk.apoio }, B = { x: 205, de: 205, t0: -9, q: F.pakk.apoio }, Tz = [{ x: 1150, q: 0 }, { x: 1330, q: 0 }, { x: 2350, q: 0 }, { x: 2540, q: 0 }];
  let som = 0; const toca = (s, v) => { if (A.ctx && A.on) A.sfx(s, v); };
  // ---- o cartão: como jogar, e o jogo só começa no toque
  const cart = document.createElement('div'); cart.className = 'cv-cartao'; cart.innerHTML = `<p>${t('r1')}</p><p>${t(toque ? 'r2' : 'r2pc')}</p><button type="button" class="cv-ini">${t('comecar')}</button>`; el.appendChild(cart);
  const inicia = () => { if (fase !== 'cartao') return; cart.remove(); fase = 'anda'; c0 = p.T + .5; };
  cart.querySelector('button').onclick = (e) => { e.stopPropagation(); inicia(); };
  // ---- um passo
  const ciclo = () => 3 * P + SIL, fc = () => p.T - c0, naQuieta = (f) => f > 2 * P + .24 && f < ciclo() - .13;
  const DUR = .3, anda = (e) => { e.volta = 0; e.de = e.x; e.x += LARG; e.t0 = p.T; };
  const pisa = () => {
    if (fase !== 'anda' || p.T < travado || p.T - K.t0 < .24 || n >= PASSOS) return; if (fc() < 0) return;
    anda(K); n++; toca('pisar', .5); marca('k');
    const parou = olhou === 1; fila.push({ t: p.T + (parou ? 1.45 : P), corre: parou });
    if (naQuieta(fc())) susto('k');
  };
  const marca = (q) => { const f = fc(); marcas.push({ q, f: Math.max(0, f), c: ciclos }); };
  const susto = (q) => { if (p.T < travado) return; sustos++; seguidos++; if (q === 'p') { soPakk++; viuPar = true; } tSusto = p.T; travado = p.T + 2.6; recua = true; if (marcas.length) marcas[marcas.length - 1].mau = true; toca('luz', .35);
    p.linha(q === 'k' ? t('ruidoK') : soPakk === 1 ? t('ruidoP') : t('ruidoP2')); };
  p.ouve(el, 'pointerdown', (e) => { if (e.target.closest('button')) return; e.preventDefault(); if (e.isPrimary) pisa(); });
  p.ouve(window, 'keydown', (e) => { const bt = document.activeElement && document.activeElement.closest && document.activeElement.closest('#cenaViva button');
    if ([' ', 'Enter'].includes(e.key) && bt) { e.stopPropagation(); return; }
    if ([' ', 'ArrowRight', 'Enter', 'Escape'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (e.repeat) return; if (e.key === 'Escape') return p.termina(false, 500); fase === 'cartao' ? inicia() : pisa(); } }, true);
  p.aoSair = (viu) => { if (viu) k.st.jogos.praca = { sustos, passos: n }; };

  const quadro = (e, f) => { const r = p.T - e.t0; if (e.volta) { if (r >= .8) { e.volta = 0; return e.q; } return e.q + e.volta * f.passo * (1 - suave(r / .8)); } if (r >= DUR) return e.q; const s = Math.min(1, r / DUR), v = 1 - (1 - s) * (1 - s); return e.q - f.passo + v * f.passo; };
  const posX = (e) => { if (e.volta) return e.de + (e.x - e.de) * suave((p.T - e.t0) / .8); const r = clamp((p.T - e.t0) / DUR, 0, 1); return e.de + (e.x - e.de) * (1 - (1 - r) * (1 - r)); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const E = { s: 1, y: 0, vw: 1 };
  const folha = (i, f, fr, x, dir, esc = 1, dy = 0) => { fr = ((Math.floor(fr) % f.n) + f.n) % f.n; const fw = i.naturalWidth / f.c, fh = i.naturalHeight / f.l, z = f.h * esc / f.ref; cx.save(); cx.translate(x - cam, CHAO + dy); cx.scale(dir, 1); cx.drawImage(i, (fr % f.c) * fw, Math.floor(fr / f.c) * fh, fw, fh, -fw * z / 2, -f.pe * z, fw * z, fh * z); cx.restore(); };
  const sombra = (x, w, dy = 0) => { cx.save(); cx.translate(x - cam, CHAO + dy); cx.scale(1, .16); const g = cx.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, 'rgba(14,9,5,.55)'); g.addColorStop(1, 'rgba(14,9,5,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, w, 0, 6.3); cx.fill(); cx.restore(); };

  p.roda((dt) => {
    const T = p.T, W = p.W, Hh = p.H;
    // ---- a marcha do bronze
    if (fase === 'anda' || fase === 'fim') {
      let f = fc();
      if (T < travado) { c0 = Math.max(c0, travado + .35); ult = -1; f = -1; }   // depois do susto a marcha recomeça do primeiro passo
      else if (fase === 'anda' && f >= ciclo()) {
        c0 += ciclo(); ciclos++; f = fc(); ult = -1; marcas = marcas.filter((m) => m.c >= ciclos);
        if (n >= 8) { P = .45; SIL = .57; }                                        // no meio da praça a marcha aperta
        if (n >= 11 && !olhou && !fila.length) { olhou = 1; p.linha(t('para')); } else if (olhou === 1) { olhou = 2; p.linha(''); }
        else if (T - tSusto > 4) p.linha('');
        if (n >= PASSOS && !fila.length && nP >= n) { fase = 'fim'; fimT = T; p.linha(''); }
      }
      if (f >= 0 && T >= travado) { const b = f < 3 * P ? Math.floor(f / P) : 3; if (b !== ult) { ult = b; if (b < 3) { toca('tacet-passo', b === 2 ? .8 : .6); if (fase === 'anda' || b < 3) Tz.forEach((z) => { z.de = z.x; z.x -= 62; z.t0 = T; if (z.x < cam - 260) { z.x += 2400; z.de = z.x; } }); } else if (fase === 'fim') { toca('compasso-quatro', .9); fase = 'preto'; fimT = T; } } }
    }
    // ---- o susto custa: os dois voltam dois passos para junto do muro (quem martela não passa na frente de quem escuta)
    if (recua && T > tSusto + .7) { recua = false; fila = []; if (olhou === 1) olhou = 2; const v = Math.min(sustos <= 3 ? 2 : sustos <= 6 ? 1 : 0, n), dn = nP - (n - v); n -= v; nP = n; K.de = posX(K); K.x -= v * LARG; K.t0 = T; K.volta = v; B.de = posX(B); B.x = K.x - 125; B.t0 = T; B.volta = Math.max(0, dn); }
    // ---- o pé do Pakk
    if (T >= travado) while (fila.length && T >= fila[0].t) { const q = fila.shift(); anda(B); nP++; toca('passo-pakk', q.corre ? .9 : .7); marca('p'); if (fase === 'anda' && naQuieta(fc())) susto('p'); if (q.corre && fila.length) fila[0].t = Math.min(fila[0].t, T + .22); }
    else fila.forEach((q) => { q.t = Math.max(q.t, travado + .35 + .02); });
    luz = T < travado - .5 && tSusto ? Math.min(1, luz + dt * 7) : Math.max(0, luz - dt * 1.6);

    // ---- a tela: em pé, uma faixa; deitado, a tela toda
    if (p.pe) { const alt = Math.min(Hh * .56, W * 1.5); E.s = alt / H; E.y = Hh * .13; } else { E.s = Hh / H; E.y = 0; }
    E.vw = W / E.s; const alvo = clamp(posX(K) - E.vw * (p.pe ? .5 : .34), 0, W1 * 2 - E.vw); cam += (alvo - cam) * Math.min(1, dt * 5); if (T < .1) cam = alvo;
    cx.fillStyle = '#080706'; cx.fillRect(0, 0, W, Hh);
    cx.save(); cx.beginPath(); cx.rect(0, E.y, W, H * E.s); cx.clip(); cx.translate(0, E.y); cx.scale(E.s, E.s);
    for (let i = 0; i < 2; i++) { const x = i * W1 - cam; if (x > E.vw || x + W1 < 0) continue; cx.save(); if (i) { cx.translate(x + W1, 0); cx.scale(-1, 1); cx.drawImage(fundo, 0, 0, W1, H); } else cx.drawImage(fundo, x, 0, W1, H); cx.restore(); }
    // os olhos ao fundo acendem para a luz do velho
    if (luz > .02) { cx.globalCompositeOperation = 'lighter'; const z = W1 / 1916; for (let i = 0; i < 2; i++) OLHOS.forEach(([ox, oy], j) => { const x = (i ? 2 * W1 - ox * z : ox * z) - cam; if (x < -20 || x > E.vw + 20) return; const a = luz * (.7 + .3 * Math.sin(T * 9 + j)); [-3.2, 3.2].forEach((d) => p.luz(x + d + 2, oy * H / 821, 9, '255,196,96', a)); }); cx.globalCompositeOperation = 'source-over'; }
    // a patrulha, do lado do muro
    Tz.forEach((z) => { const r = clamp((T - (z.t0 || -9)) / .34, 0, 1), v = 1 - (1 - r) * (1 - r), x = z.de == null ? z.x : z.de + (z.x - z.de) * v; if (x < cam - 150 || x > cam + E.vw + 150) return; const vira = luz > .25; sombra(x, 62, -26); cx.filter = 'brightness(.78)'; folha(iT, F.tacet, F.tacet.apoio + (r < 1 ? v * 24 : 0), x, vira ? 1 : -1, .86, -26); cx.filter = 'none'; if (vira) { cx.globalCompositeOperation = 'lighter'; p.luz(x - cam + 13, CHAO - 26 - 212, 26, '255,190,90', luz * .9); cx.globalCompositeOperation = 'source-over'; } });
    const bx = posX(B), kx = posX(K); sombra(bx, 60, 6); folha(iP, F.pakk, quadro(Object.assign(B, { q: F.pakk.apoio + nP * F.pakk.passo }), F.pakk), bx, 1, 1, 6);
    sombra(kx, 110, 14); folha(iK, F.kronk, quadro(Object.assign(K, { q: F.kronk.apoio + n * F.kronk.passo }), F.kronk), kx, 1, 1, 14);
    if (luz > .02) { const g = cx.createLinearGradient(E.vw, 0, E.vw * .35, 0); g.addColorStop(0, `rgba(255,190,96,${(.34 * luz).toFixed(3)})`); g.addColorStop(1, 'rgba(255,190,96,0)'); cx.fillStyle = g; cx.fillRect(0, 0, E.vw, H); }
    if (p.pe) { const a = cx.createLinearGradient(0, H - 90, 0, H); a.addColorStop(0, 'rgba(8,7,6,0)'); a.addColorStop(1, '#080706'); cx.fillStyle = a; cx.fillRect(0, H - 90, E.vw, 92); const c = cx.createLinearGradient(0, 0, 0, 70); c.addColorStop(0, '#080706'); c.addColorStop(1, 'rgba(8,7,6,0)'); cx.fillStyle = c; cx.fillRect(0, 0, E.vw, 72); }
    else { const a = cx.createLinearGradient(0, H - 190, 0, H); a.addColorStop(0, 'rgba(8,7,6,0)'); a.addColorStop(1, 'rgba(8,7,6,.86)'); cx.fillStyle = a; cx.fillRect(0, H - 190, E.vw, 190); }
    cx.restore();
    if (fase !== 'cartao') { velho(W, Hh); partitura(W, Hh); }
    if (fase === 'preto') { cx.globalAlpha = clamp((T - fimT) / .12, 0, 1); cx.fillStyle = '#000'; cx.fillRect(0, 0, W, Hh); cx.globalAlpha = 1; if (T - fimT > 1.5) p.termina(true, 700); }
  });
  // o velho, cem passos à frente: fora do quadro, um rosto na borda direita
  function velho(W, Hh) { const R = p.pe ? clamp(W * .085, 28, 42) : clamp(Hh * .07, 26, 46), x = W - R - 14, y = p.pe ? E.y + R + 26 : Hh * .3; if (luz > .02) p.luz(x, y, R * 3.4, '255,190,96', .75 * luz);
    cx.save(); cx.beginPath(); cx.arc(x, y, R, 0, 6.3); cx.clip(); cx.drawImage(rosto, x - R, y - R, R * 2, R * 2); if (luz > .02) { cx.globalAlpha = luz; cx.drawImage(aceso, x - R, y - R, R * 2, R * 2); } cx.restore(); cx.lineWidth = 2; cx.strokeStyle = luz > .3 ? '#ffd98c' : 'rgba(239,230,214,.55)'; cx.beginPath(); cx.arc(x, y, R, 0, 6.3); cx.stroke(); cx.fillStyle = cx.strokeStyle; cx.beginPath(); cx.moveTo(x + R + 5, y - 5); cx.lineTo(x + R + 11, y); cx.lineTo(x + R + 5, y + 5); cx.fill(); }
  // a marcha em pontos; as linhas do Kronk e do Pakk só aparecem depois que o jogador descobre de quem é o pé
  function partitura(W, Hh) {
    const lar = Math.min(W * .62, 300), x0 = (W - lar) / 2 + (viuPar ? 22 : 0), y0 = p.pe ? Hh * .045 + 8 : 26, C = ciclo(), f = p.T < travado ? -1 : fc(), X = (s) => x0 + clamp(s / C, 0, 1) * lar;
    if (!p.pe) { cx.fillStyle = 'rgba(8,7,6,.55)'; cx.beginPath(); cx.roundRect(x0 - (viuPar ? 86 : 22), 8, lar + (viuPar ? 108 : 44), viuPar ? 84 : 38, 12); cx.fill(); }
    cx.fillStyle = 'rgba(232,184,109,.13)'; cx.beginPath(); cx.roundRect(X(2 * P + .24), y0 - 13, X(C - .13) - X(2 * P + .24), viuPar ? 70 : 26, 8); cx.fill();
    for (let i = 0; i < 3; i++) { const on = f >= i * P && f < i * P + .24; cx.fillStyle = on ? '#ffcf7a' : 'rgba(214,160,84,.62)'; cx.beginPath(); cx.arc(X(i * P + .06), y0, on ? 10 : 7, 0, 6.3); cx.fill(); }
    if (f >= 0) { cx.strokeStyle = 'rgba(255,240,210,.8)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(X(f), y0 - 14); cx.lineTo(X(f), y0 + (viuPar ? 58 : 14)); cx.stroke(); }
    if (!viuPar) return; cx.font = '14px Spectral, serif'; cx.textAlign = 'right'; cx.textBaseline = 'middle'; cx.fillStyle = 'rgba(241,230,210,.85)'; cx.fillText('Kronk', x0 - 14, y0 + 23); cx.fillText('Pakk', x0 - 14, y0 + 46);
    marcas.forEach((m) => { if (m.c < ciclos) return; cx.fillStyle = m.mau ? '#e0523c' : m.q === 'k' ? '#f0e8d7' : '#a9cbe0'; cx.beginPath(); cx.arc(X(m.f + .06), y0 + (m.q === 'k' ? 23 : 46), m.q === 'k' ? 8 : 6, 0, 6.3); cx.fill(); });
  }
  if (window.__CENA_DEBUG) window.__cv = () => ({ T: p.T, fase, f: fc(), P, SIL, n, nP, sustos, soPakk, olhou, luz, trav: p.T < travado, linha: el.querySelector('.cv-linha').textContent });
}
})();
