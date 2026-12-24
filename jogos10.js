/* ==========================================================================
   Capítulo X · os jogos de pensar (a luta da Escada é batalha10.js)
   - O RONCO (b02): por turnos, 5 × 4. O bicho ouve o peso; o cheiro vem com o
     vento. Chamado de longe, corre e sobe na areia rasa, e ali não afunda.
   - MEDO SEM DONO (g04): por turnos, oito lados. O som vem do lado contrário
     da pedra; cheirar confirma; o medo do bando é o tempo que falta.
   Os textos ficam em capitulo10.js (L.chiado.t e L.medo.t).
   Os dois devolvem { ..., pontos }.
   ========================================================================== */
(() => {
'use strict';
const L = window.LIVRO;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), BOT = () => !!window.__JOGO_BOT, sorte = (l) => l[Math.floor(Math.random() * l.length)];
const dist = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])), ig = (a, b) => a[0] === b[0] && a[1] === b[1];

// ==================================================================== JOGO 1 · O RONCO
// Fato do mundo: o Ronco ouve peso; perto da pedra da Ikk a areia é rasa. Ele só sobe na rasa se vier correndo de longe, e na rasa não consegue afundar.
function modeloRonco(o) {
  const M = { K: [1, 3], B: [3, 2], T: null, F: null, raso: [[4, 0], [3, 0], [4, 1]], pedras: o.pedras, dentes: 0, vento: 1, volta: 1, turnos: 0, falhas: 0, corre: false, preso: false };
  const dentro = (c) => c[0] >= 0 && c[0] < 5 && c[1] >= 0 && c[1] < 4; M.ehRaso = (c) => M.raso.some((r) => ig(r, c));
  const viz = (c) => { const l = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && dentro([c[0] + a, c[1] + b])) l.push([c[0] + a, c[1] + b]); return l; };
  M.viz = viz;
  const passo = (alvo, raso) => { let l = viz(M.B).filter((c) => !ig(c, M.K) && (raso || !M.ehRaso(c))); if (!l.length) return; if (alvo) { const m = Math.min(...l.map((c) => dist(c, alvo))); if (m >= dist(M.B, alvo)) return; l = l.filter((c) => dist(c, alvo) === m); } M.B = sorte(l); };
  const longeDe = (n) => { const l = []; for (let q = 0; q < 5; q++) for (let r = 0; r < 4; r++) { const c = [q, r]; if (!M.ehRaso(c) && dist(c, M.K) >= n) l.push(c); } return l; };
  // a resposta do bicho depois que o Kronk age; devolve o nome do que aconteceu
  M.age = (acao, c) => {
    M.turnos++; let ev = acao;
    if (acao === 'andar') M.K = c;
    if (M.F) {   // a areia já estava afundando: quem saiu escapa, quem ficou leva o dente
      const F = M.F; M.F = null;
      if (ig(F, M.K)) { M.dentes++; M.B = sorte(longeDe(2)); M.T = null; return 'morde'; }
      M.B = F; if (M.ehRaso(F)) { M.preso = true; return 'preso'; }
      M.T = null; M.B = sorte(longeDe(2).filter((x) => dist(x, F) <= 2).concat(longeDe(2).slice(0, 1))); return 'fundo';
    }
    if (acao === 'cheirar') { M.fio = [M.B[0] + M.vento, M.B[1]]; if (M.T && !ig(M.B, M.T)) passo(M.T); else { M.T = null; if (Math.random() < .5) passo(); } return dentro(M.fio) ? 'cheiro' : 'some'; }
    if (acao === 'pedra') { M.pedras--; if (dist(c, M.B) > 2) { passo(); return 'pedraNada'; } M.T = c; passo(c); return 'pedraOuviu'; }
    if (acao === 'bater') {
      M.T = null;
      if (dist(M.B, M.K) >= 3) { for (let i = 0; i < 6 && dist(M.B, M.K) > 1; i++) passo(M.K, true); M.F = M.K.slice(); return 'vem'; }
      if (M.ehRaso(M.K) && dist(M.B, M.K) === 1) { M.dentes++; const l = longeDe(2).filter((x) => dist(x, M.K) === 2); M.B = sorte(l.length ? l : longeDe(2)); return 'colado'; }
      if (dist(M.B, M.K) > 1) passo(M.K);
      if (!M.ehRaso(M.K)) { if (dist(M.B, M.K) === 1) { M.F = M.K.slice(); return 'afunda'; } return 'lento'; }
      M.falhas++; return 'lento';
    }
    // andar: de perto ele ouve o pé; de longe, passeia
    M.T = null; M.ouviu = dist(M.B, M.K) <= 2; if (M.ouviu) { if (dist(M.B, M.K) > 1) passo(M.K); if (dist(M.B, M.K) === 1 && !M.ehRaso(M.K)) { M.F = M.K.slice(); return 'afunda'; } } else passo();
    return ev;
  };
  M.solta = () => { M.raso = M.raso.filter((r) => !ig(r, M.B)); M.preso = false; M.volta = 2; M.vento = -1; M.pedras = Math.max(M.pedras, 1); M.B = sorte(longeDe(2)); M.T = null; M.F = null; };
  return M;
}
function ronco(root, c) { return new Promise((resolve) => {
  const { A, st } = c, t = (k) => c.sub(c.tr(L.chiado.t[k])), emb = st.f.chiado === 'emboscada'; let quedas = 0, dentesT = 0, turnosT = 0, M, modo = null, tut = st.jogos.chiado ? 0 : 1, veu = false, fim = false;
  root.innerHTML = `<div class="n10"><div class="n10-leg" aria-live="polite"></div><div class="r10" style="background-image:url('${(window.AQV_LEVE || ((x) => x))(L.chiado.img)}')"><div class="r10-g"></div><div class="r10-ikk" style="background-image:url('assets/images/rostos/ikk.jpg')"></div><div class="r10-k" style="background-image:url('assets/images/rostos/kronk-jogo.jpg')"></div><div class="r10-v"></div></div><div class="n10-bar"><button class="n10-b" data-a="cheirar"></button><button class="n10-b" data-a="bater"></button><button class="n10-b" data-a="pedra"></button></div><div class="n10-st"></div></div>`;
  const $ = (s) => root.querySelector(s), leg = $('.n10-leg'), g = $('.r10-g'), k = $('.r10-k'), B = {}; root.querySelectorAll('.n10-b').forEach((b) => { B[b.dataset.a] = b; });
  const cels = []; for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) { const d = document.createElement('div'); d.className = 'r10-c'; d.dataset.q = q; d.dataset.r = r; g.appendChild(d); cels.push(d); }
  const cel = (x) => cels[x[1] * 5 + x[0]], diz = (x) => { leg.textContent = x; }, som = (n, v, f) => { if (A.ctx && A.on) A.sfx(n, v, f); };
  const poe = (x, cls) => { const i = document.createElement('i'); i.className = cls; cel(x).appendChild(i); return i; };
  function desenha() {
    k.style.left = (M.K[0] + .5) * 20 + '%'; k.style.top = (M.K[1] + .5) * 25 + '%';
    cels.forEach((d) => { const x = [+d.dataset.q, +d.dataset.r], v = dist(x, M.K); d.className = 'r10-c' + (M.ehRaso(x) ? ' raso' : '') + (modo === 'pedra' ? (v && v <= 3 ? ' alvo' : '') : v === 1 && !M.preso ? ' viz' : ''); d.querySelectorAll('.r10-fun,.r10-ron').forEach((e) => e.remove()); });
    if (M.F) poe(M.F, 'r10-fun'); if (M.preso) poe(M.B, 'ron r10-ron sobe');
    B.cheirar.innerHTML = `${c.esc(t('cheirar'))}<small>${c.esc(t('cheirarS'))}</small>`; B.bater.innerHTML = `${c.esc(t('bater'))}<small>${c.esc(t('baterS'))}</small>`; B.pedra.innerHTML = `${c.esc(t('pedra'))}<small>${'●'.repeat(M.pedras) || '—'}</small>`;
    B.pedra.classList.toggle('on', modo === 'pedra'); B.cheirar.disabled = tut === 1 || M.preso; B.bater.disabled = (tut && tut < 3) || M.preso; B.pedra.disabled = !M.pedras || (tut && tut < 3) || M.preso; B.cheirar.classList.toggle('pede', tut === 2);
    $('.r10-v').textContent = t('vento') + ' ' + (M.vento > 0 ? '→' : '←'); $('.n10-st').textContent = `${t('st')} ${'●'.repeat(M.dentes)}${'○'.repeat(Math.max(0, 3 - M.dentes))}`;
  }
  function cartao(linhas, bt, fn) { veu = true; const v = document.createElement('div'); v.className = 'jx-veu'; v.innerHTML = linhas.map((x) => `<p>${c.esc(x)}</p>`).join('') + `<button class="jx-b">${c.esc(bt)}</button>`; root.firstChild.appendChild(v); v.querySelector('button').onclick = () => { v.remove(); veu = false; fn && fn(); }; if (BOT()) setTimeout(() => v.querySelector('button').click(), 20); }
  function novo() { M = modeloRonco({ pedras: (emb ? 1 : 2) + Math.min(2, quedas) }); modo = null; desenha(); diz(tut ? t('t1') : t('regra3')); }
  // a regra se mostra na primeira vez que ela acontece: o bicho ouviu o pé, o chão aqui é firme
  let ouviuJa = !tut, firmeJa = !tut;
  const ouviu1 = () => { if (ouviuJa) return ''; ouviuJa = true; poe(M.K, 'r10-som'); return t('ouviu') + ' '; };
  const firme1 = () => { if (firmeJa) return ''; firmeJa = true; som('casca-quebra', .25); return t('firme') + ' '; };
  function faz(a, x) {
    if (fim || veu || M.preso) return; modo = null; cels.forEach((d) => d.querySelectorAll('.r10-fio,.r10-som').forEach((e) => e.remove()));
    const ev = M.age(a, x);
    if (a === 'andar') som('pisar', .35, () => A.tone(50, .2, 'sine', .15)); if (a === 'bater') { som('pisar', .9, () => A.tone(50, .3, 'sine', .3)); poe(M.K, 'r10-som'); } if (a === 'pedra') { som('maca-areia', .6, () => A.hiss(.3, 400, .6, .15)); poe(x, 'r10-som'); } if (a === 'cheirar' && A.ctx && A.on) A.fareja();
    if (ev === 'cheiro') { poe(M.fio, 'r10-fio'); diz(t('cheiro')); if (tut === 2) { tut = 3; diz(t('t3')); } }
    else if (ev === 'some') { diz(t('some')); if (tut === 2) tut = 3; }
    else if (ev === 'vem') { diz(t('vem') + ' ' + t('sair')); som('funil', .8, () => A.hiss(1.2, 300, .6, .12)); tut = 0; }
    else if (ev === 'afunda') { diz((a === 'andar' ? ouviu1() : '') + t('sair')); som('funil', .7, () => A.hiss(1.2, 300, .6, .1)); }
    else if (ev === 'lento') diz(M.falhas >= 2 ? t('lentoIkk') : t('lento'));
    else if (ev === 'fundo') { diz(t('fundo')); som('ronco-afunda', .7); }
    else if (ev === 'pedraOuviu') { diz(t('pedraOuviu')); if (!M.pedras) setTimeout(() => diz(t('semPedra')), 1500); } else if (ev === 'pedraNada') diz(t('pedraNada'));
    else if (ev === 'morde' || ev === 'colado') { diz(t(ev === 'morde' ? 'morde' : 'colado')); dentesT++; som('mordida', .8, () => A.tone(90, .3, 'sawtooth', .1)); if (navigator.vibrate) navigator.vibrate(90); if (M.dentes >= 3) { quedas++; turnosT += M.turnos; c.registrar('chiado_queda', String(quedas)); desenha(); return cartao([t('cai'), t('lev')], t('levB'), novo); } }
    else if (ev === 'preso') { som('ronco-sobe', .9); desenha(); som('flecha-couro', .7); return setTimeout(() => (M.volta === 1 ? cartao([t('preso1'), t('volta'), t('vento2')], t('seguir'), () => { M.solta(); som('ronco-afunda', .8); desenha(); diz(t('regra3')); }) : cartao([t('preso2')], t('pegar'), termina)), BOT() ? 10 : 1500); }
    else if (a === 'andar') { const p = M.ehRaso(M.K) ? firme1() : M.ouviu ? ouviu1() : ''; if (tut === 1 && M.ehRaso(M.K)) { tut = 2; diz(p + t('t2')); } else diz(p + (tut === 1 ? t('t1') : '')); }
    if (tut === 1 && M.ehRaso(M.K)) tut = 2;
    desenha();
  }
  function termina() { fim = true; turnosT += M.turnos; c.registrar('chiado_mordidas', String(dentesT)); resolve({ mordidas: dentesT, derrotas: quedas, turnos: turnosT, pedras: M.pedras, pontos: Math.max(800, 5000 - 450 * dentesT - 500 * quedas - 90 * Math.max(0, turnosT - 14) + 300 * M.pedras) }); }
  g.addEventListener('click', (e) => { const d = e.target.closest('.r10-c'); if (!d || veu || fim) return; const x = [+d.dataset.q, +d.dataset.r], v = dist(x, M.K); if (modo === 'pedra') { if (v && v <= 3) faz('pedra', x); return; } if (v === 1) faz('andar', x); });
  B.cheirar.onclick = () => faz('cheirar'); B.bater.onclick = () => faz('bater'); B.pedra.onclick = () => { if (M.preso) return; modo = modo ? null : 'pedra'; desenha(); if (modo) diz(t('pedraOnde')); };
  root.__M = () => M; novo(); if (tut) cartao([t('regra1'), t('regra2'), t('regra3')], t('seguir'));
  if (BOT()) setTimeout(termina, 150);
}); }

// ==================================================================== JOGO 3 · MEDO SEM DONO
// Fato do mundo: a pedra joga o som pro lado contrário do dela, e o medo do bando é a comida dela. O som mente, mas a mentira tem lado.
// São quatro Verthane (g06): na terceira rodada há duas pedras, o velho esvazia uma e a outra foge; é ela que volta na última.
const CARA = (n) => (window.AQV_LEVE || ((x) => x))('assets/images/possuido-' + n + '.jpg');
const LEV = [{ som: 'assobio', n: 1, anda: 0 }, { som: 'mae', n: 1, anda: 1 }, { som: 'compasso', n: 2, anda: 0, velho: 1, uma: 1 }, { som: 'gup', n: 1, anda: 1, gup: 1 }];
function modeloMedo(lv, medo0, ajuda) {
  const m = (x) => ((x % 8) + 8) % 8, M = { medo: medo0, P: [], fora: [], gup: null, velho: !!lv.velho, sons: [], marca: {}, turnos: 0, lv };
  const s0 = Math.floor(Math.random() * 8); for (let i = 0; i < lv.n; i++) M.P.push({ s: m(s0 + i * 3), d: Math.random() < .5 ? 1 : -1, anel: 0 }); if (lv.gup) M.gup = m(s0 + (Math.random() < .5 ? 2 : -2));
  M.vivos = () => M.P.filter((p) => !p.vazio); M.longe = (a, b) => Math.min(m(a - b), m(b - a));
  M.soa = () => { if (!M.vivos().length) return (M.sons = M.gup != null ? [M.gup] : []);   // sem pedra, o choro é mesmo do Gup
    M.sons = M.vivos().map((p) => m(p.s + 4 + sorte([-1, 0, 0, 1]))); return M.sons; };
  // cada ação é um turno: o medo sobe, a cria corre pro som, a pedra que anda anda
  M.fecha = (extra) => { M.turnos++; let ev = null; M.medo = clamp(M.medo + (extra || 0) + (ajuda > 1 ? 4.5 : ajuda ? 5 : 6) + 4 * M.fora.length + (M.gup != null ? 2 : 0), 0, 100);
    if (M.medo >= 45 && M.fora.length < 2 && M.sons.length && Math.random() < .5) { M.fora.push(M.sons[0]); ev = 'saiu'; }
    if (lv.anda) M.vivos().forEach((p) => { p.s = m(p.s + p.d); }); return ev; };
  M.cheira = (s) => { const ds = M.vivos().map((p) => M.longe(p.s, s)), p = M.vivos().find((q) => q.s === s), r = p ? 'pedra' : s === M.gup ? 'gup' : ds.some((d) => d === 1) ? 'perto' : 'nada'; return { r, d: p && lv.anda ? p.d : 0 }; };
  return M;
}
function medo(root, c) { return new Promise((resolve) => {
  const { A, st } = c, t = (k) => c.sub(c.tr(L.medo.t[k])), nomeSom = (k) => c.sub(c.tr(L.medo.t[k])); let leva = 0, M, sel = null, quedas = 0, errou = 0, fugiu = false, turnos = 0, medoMax = 0, veu = false, fim = false, segura = false;
  const quemAchou = st.escolhas.casca, luta = st.jogos.escada || {}, ferido = Math.min(24, 4 * (luta.golpesRecebidos || 0));
  root.innerHTML = `<div class="n10"><div class="n10-leg" aria-live="polite"></div><div class="m10" style="background-image:url('${(window.AQV_LEVE || ((x) => x))(L.medo.img)}')"><div class="m10-esc"></div><div class="m10-c"><i style="background-image:url('assets/images/rostos/kronk-jogo.jpg')"></i></div></div><div class="n10-st"></div><div class="n10-bar"></div></div>`;
  const $ = (s) => root.querySelector(s), leg = $('.n10-leg'), pal = $('.m10'), bar = $('.n10-bar'), diz = (x) => { leg.textContent = x; }, pos = (s, r) => [50 + Math.sin(s * Math.PI / 4) * r, 50 - Math.cos(s * Math.PI / 4) * r];
  const lados = [...Array(8)].map((_, s) => { const b = document.createElement('button'), [x, y] = pos(s, 37); b.className = 'm10-l'; b.dataset.s = s; b.style.left = x + '%'; b.style.top = y + '%'; b.onclick = () => { if (veu || segura || fim) return; sel = s; desenha(); }; pal.appendChild(b); return b; });
  function botoes() { bar.innerHTML = ['cheirar', 'agarrar', 'juntar'].map((a) => `<button class="n10-b" data-a="${a}" ${a !== 'juntar' && sel == null ? 'disabled' : ''}>${c.esc(t(a))}</button>`).join(''); bar.querySelectorAll('button').forEach((b) => { b.onclick = () => acao(b.dataset.a); }); if (M.velho || (M.medo > 50 && (M.j || 0) < 3)) bar.querySelector('[data-a=juntar]').classList.add('pede'); }
  function desenha() {
    medoMax = Math.max(medoMax, M.medo);
    lados.forEach((b, s) => { const k = M.marca[s]; b.className = 'm10-l' + (sel === s ? ' sel' : '') + (M.sons.includes(s) ? ' som' : '') + (k ? ' ' + (k.r === 'gup' ? 'perto' : k.r) : ''); b.textContent = k ? (k.r === 'pedra' ? t('pedra') + (k.d ? (k.d > 0 ? ' ↻' : ' ↺') : '') : k.r === 'gup' ? t('gupC') : t(k.r)) : M.sons.includes(s) ? nomeSom(M.lv.som) : ''; });
    pal.querySelectorAll('.m10-cr,.m10-gira').forEach((e) => e.remove()); if (M.dica && M.dica.s != null) lados[M.dica.s].classList.add('ajuda'); if (M.dica && M.dica.gira) { const g = document.createElement('div'); g.className = 'm10-gira'; g.textContent = M.dica.gira > 0 ? '↻' : '↺'; pal.appendChild(g); } M.fora.forEach((s) => { const e = document.createElement('i'), [x, y] = pos(s, 22); e.className = 'm10-cr'; e.style.left = x + '%'; e.style.top = y + '%'; pal.appendChild(e); });
    pal.style.setProperty('--luz', (66 - .54 * M.medo).toFixed(1) + '%'); $('.n10-st').textContent = `${t('medo')} · ${leva + 1}/${LEV.length}`; if (!segura) botoes();
    if (A.ctx && A.on && A.setZone) A.setZone(M.medo >= 55 ? 'medoAlto' : 'medo');
  }
  function toca() { M.soa(); if (!A.ctx || !A.on) return; const N = { assobio: 'assobio-lamina', mae: 'mae-chama', compasso: 'compasso-falso', gup: 'choro-gup' }; M.sons.forEach((s, i) => A.buf('assets/audio/sfx/' + N[M.lv.som] + '.mp3').then((bf) => { if (!bf || fim) return; const n = A.ctx.createBufferSource(), g = A.ctx.createGain(); n.buffer = bf; g.gain.value = .75; if (A.ctx.createStereoPanner) { const p = A.ctx.createStereoPanner(); p.pan.value = Math.sin(s * Math.PI / 4); n.connect(p); p.connect(g); } else n.connect(g); g.connect(A.fx); n.start(A.ctx.currentTime + i * .7); })); }
  function cartao(l, bt, fn, quem) { veu = true; const v = document.createElement('div'); v.className = 'jx-veu' + (quem ? ' fala' : ''); v.innerHTML = (quem ? `<div class="quem"><i style="background-image:url('assets/images/rostos/aheryn-jogo.jpg')"></i>${c.esc(c.sub('{AH}'))}</div>` : '') + l.map((x) => `<p>${c.esc(x)}</p>`).join('') + `<button class="jx-b">${c.esc(bt)}</button>`; root.firstChild.appendChild(v); v.querySelector('button').onclick = () => { v.remove(); veu = false; fn && fn(); }; if (BOT()) setTimeout(() => v.querySelector('button').click(), 20); }
  function comeca() {
    M = modeloMedo(LEV[leva], quedas ? 0 : ferido, quedas); sel = null; M.dica = null;
    // quem achou o bicho de casca (f02) ajuda aqui, cada um do seu jeito
    if (quemAchou === 'gup' && (leva === 1 || leva === 2)) { const x = M.vivos()[0]; M.dica = { s: x.s, quem: 'gup' }; }
    if (quemAchou === 'ikk' && leva === 1) M.dica = { gira: M.vivos()[0].d, quem: 'ikk' };
    toca(); desenha();
    diz(leva === 0 ? (ferido >= 12 && !quedas ? t('sangue') : t('escolhe')) : t(leva === 1 ? 'anda' : leva === 2 ? 'duas' : 'gupF') + (M.dica ? ' ' + t(M.dica.quem === 'gup' ? 'gupVe' : 'ikkVe') : ''));
  }
  function passa(extra, manter) {
    turnos++; const ev = M.fecha(extra); if (M.dica && M.dica.s != null) M.dica = null; if (!manter) M.marca = {}; if (ev === 'saiu') { if (A.ctx && A.on) A.sfx('crianca-som', .4); setTimeout(() => !veu && !segura && diz(t('saiu')), 1300); }
    if (M.medo >= 100) { quedas++; c.registrar('medo_cheio', String(leva)); desenha(); return cartao([t('cheio')], c.sub(c.tr(L.medo.t.juntar)), comeca); }
    toca(); desenha();
  }
  function acao(a) {
    if (veu || segura || fim) return;
    if (a === 'juntar') { M.fora = []; M.medo = clamp(M.medo - [28, 18, 8][Math.min(2, M.j || 0)] - (quemAchou === 'kronk' ? 10 : 0), 0, 100); M.j = (M.j || 0) + 1; if (M.velho) { M.velho = false; diz(c.sub(c.tr(L.medo.t.bronze))); c.narrate && c.narrate('C-bronze'); } else diz(t('junta')); return passa(0, !M.lv.anda); }
    if (sel == null) return; const s = sel;
    if (a === 'cheirar') { if (A.ctx && A.on) A.fareja(); const x = M.cheira(s); diz(t(x.r === 'pedra' ? (x.d ? 'achouAnda' : 'achou') : x.r === 'gup' ? 'gupL' : x.r === 'perto' ? 'pertoL' : M.sons.includes(s) ? 'somMente' : 'nadaL')); if (M.lv.anda) M.marca = {}; M.marca[s] = x; return passa(0, true); }
    M.fora = M.fora.filter((x) => x !== s);
    if (s === M.gup) { M.gup = null; M.medo = clamp(M.medo - 15, 0, 100); diz(c.sub(c.tr(L.medo.t.aqui))); c.narrate && c.narrate('C-aqui'); if (A.ctx && A.on) A.sfx('crianca-som', .6); return M.vivos().length ? passa(0) : proxima(); }
    const p = M.vivos().find((q) => q.s === s); if (!p) { errou++; diz(t(M.sons.includes(s) ? 'somMente' : 'vazio')); return passa(24, !M.lv.anda); }
    if (M.velho) { diz(t('velho')); return passa(6, true); }
    seguraP(p);
  }
  function seguraP(p) {
    segura = true; diz(t('segura')); if (A.ctx && A.on) { A.sfx('segurar-pedra', .7); A.sfx('possuido-sussurro', .55); }
    const cara = document.createElement('div'); cara.className = 'm10-cara'; cara.innerHTML = `<i style="background-image:url('${CARA(leva + 1)}')"></i><p>${c.esc(t('segura'))}</p><button class="n10-b pede" style="position:relative;overflow:hidden"><b style="position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(255,211,122,.45)"></b><span style="position:relative">${c.lang === 'en' ? 'Hold' : 'Segurar'}</span></button>`; root.firstChild.appendChild(cara);
    const foto = cara.querySelector('i'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; bar.innerHTML = '';
    const b = cara.querySelector('button'), enche = b.querySelector('b'); let on = false, usou = false, tS = 0, last = performance.now();
    const dn = (e) => { e.preventDefault(); on = usou = true; try { b.setPointerCapture(e.pointerId); } catch (_) {} }, up = () => { if (on) tS = performance.now(); on = false; }, kd = (e) => { if (e.code === 'Space') { e.preventDefault(); on = usou = true; } }, ku = (e) => { if (e.code === 'Space') up(); };
    b.addEventListener('pointerdown', dn); b.addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', kd); addEventListener('keyup', ku);
    const sai = () => { segura = false; cara.remove(); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
    const f = (now) => { if (fim) return sai(); const dt = Math.min(.05, (now - last) / 1000); last = now; if (on) p.anel = Math.min(1, p.anel + dt / ((quemAchou === 'kronk' ? .6 : 1) * (2 + M.medo / 60))); enche.style.width = p.anel * 100 + '%';
      { const r = 1 - p.anel, tr = calmo ? 0 : r * (on ? 5 : 2.4); foto.style.transform = `translate(${(Math.sin(now / 23) * tr).toFixed(1)}px,${(Math.cos(now / 19) * tr).toFixed(1)}px) scale(${(1.03 + .09 * (on ? p.anel : 0)).toFixed(3)})`; foto.style.filter = `brightness(${(1 - .25 * p.anel).toFixed(2)}) saturate(${(1.2 - .9 * p.anel).toFixed(2)})`; }
      if (p.anel >= 1) { sai(); p.vazio = true; M.medo = clamp(M.medo - 25, 0, 100); if (A.ctx && A.on) A.sfx('expulsao', .8); c.registrar('medo_esvaziou', String(leva)); diz(t('esvazia')); M.marca = {}; sel = null; if (M.lv.uma && M.vivos().length) { M.P = []; fugiu = true; return proxima(); } if (M.vivos().length || M.gup != null) return passa(0); return proxima(); }
      if (usou && !on && now - tS > 550) { sai(); p.anel /= 2; diz(t('escapou')); return passa(6); } requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  function proxima() { M.sons = []; M.marca = {}; desenha(); const vai = () => { leva++; if (leva >= LEV.length) return termina(); comeca(); }; if (leva === 0) return cartao([c.sub(c.tr(L.medo.t.expl1)), c.sub(c.tr(L.medo.t.expl2))], c.sub(c.tr(L.medo.t.seguir)), vai, 'ah'); veu = true; if (fugiu) { fugiu = false; diz(t('esvazia') + ' ' + t('foge')); if (A.ctx && A.on) A.sfx('grakh-correm', .3); return setTimeout(() => { veu = false; vai(); }, BOT() ? 10 : 2600); } setTimeout(() => { veu = false; vai(); }, BOT() ? 10 : 1200); }
  function termina() { if (fim) return; fim = true; resolve({ derrotas: quedas, vazios: errou, turnos, medoMax: Math.round(medoMax), pontos: Math.max(1000, 5200 - 450 * quedas - 150 * errou - 60 * Math.max(0, turnos - 16) + (medoMax < 60 ? 400 : 0)) }); }
  [1, 2, 3, 4].forEach((n) => { new Image().src = CARA(n); });   // os rostos já prontos antes de o Kronk agarrar
  root.__M = () => M; comeca(); if (!st.jogos.medo) cartao([t('r1'), t('r2'), t('r3')], c.sub(c.tr(L.medo.t.comecar)));
  if (BOT()) setTimeout(termina, 200);
}); }

window.JOGOS10 = { chiado: ronco, medo };
window.MODELOS10 = { modeloRonco, modeloMedo, LEV };   // para os robôs
})();
