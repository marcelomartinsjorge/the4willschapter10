/* ==========================================================================
   Capítulo X · os minijogos sem sprite
   - O RONCO (b02): caça por dedução, por turnos, numa grade de 5 × 4 em
     cima da duna. O bicho ouve o peso do Kronk; o cheiro mostra onde ele
     ESTAVA (o vento leva uma casa para a direita); a Ikk, na pedra, vê as
     três casas perto dela. O funil avisa o bote um turno antes.
   - MEDO SEM DONO (g04): oito lados no escuro em volta do bando. Os sons
     mentem; o nariz (segurar) mostra a verdade. Segurar o possuído até o
     velho esvaziar; o medo do bando decide a velocidade.
   Os dois devolvem { ..., pontos }. Nada aqui tem relógio de decisão.
   A Escada (e02) é batalha10.js.
   ========================================================================== */
(() => {
'use strict';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BOT = () => !!window.__JOGO_BOT;
const css = `
.jx-root{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#0d0a08;color:#efe6d6;font-family:Spectral,serif;user-select:none;-webkit-user-select:none;touch-action:none}
.jx-leg{position:absolute;top:12px;left:50%;transform:translateX(-50%);max-width:92%;text-align:center;font-size:clamp(15px,2.2vw,22px);text-shadow:0 2px 6px #000;min-height:1.4em;z-index:5}
.jx-leg.k{font-family:Jost,sans-serif;letter-spacing:.04em}
.jx-stage{position:relative;width:min(96vw,calc((100vh - 150px)*16/9));aspect-ratio:16/9;background:#3a2c1e center/cover no-repeat;border-radius:10px;overflow:hidden;box-shadow:0 10px 40px #000}
.jx-grid{position:absolute;left:8%;top:22%;width:74%;height:72%;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(4,1fr)}
.jx-cel{position:relative;border:1px solid rgba(255,235,200,.12);cursor:pointer}
.jx-cel.viz{background:rgba(255,226,173,.08)}
.jx-cel.ikkv{box-shadow:inset 0 0 0 2px rgba(150,200,255,.25)}
.jx-cel.pisca{animation:jxp .5s 3}
@keyframes jxp{50%{background:rgba(255,220,120,.45)}}
.jx-cel .funil{position:absolute;inset:8%;border-radius:50%;background:radial-gradient(circle,rgba(20,10,4,.9),rgba(60,40,20,.5) 45%,rgba(0,0,0,0) 72%);animation:jxf 1.2s ease-in-out infinite}
@keyframes jxf{50%{transform:scale(.86) rotate(40deg)}}
.jx-cel .fio{position:absolute;left:30%;bottom:20%;width:40%;height:70%;background:radial-gradient(ellipse at 50% 80%,rgba(170,190,120,.75),rgba(170,190,120,0) 70%);filter:blur(4px);animation:jxfio 2.2s ease-out forwards}
@keyframes jxfio{0%{opacity:0;transform:translateY(20%)}25%{opacity:1}100%{opacity:0;transform:translateY(-40%)}}
.jx-cel .bicho{position:absolute;inset:6%;border-radius:40% 40% 30% 30%;background:radial-gradient(ellipse at 50% 40%,#c9a46a,#7a5a34 60%,rgba(0,0,0,0) 72%);animation:jxb .4s ease-out}
@keyframes jxb{0%{transform:translateY(40%) scale(.6);opacity:0}}
.jx-cel .ron{position:absolute;left:50%;bottom:18%;width:240%;aspect-ratio:480/416;transform:translateX(-50%);background-repeat:no-repeat;pointer-events:none;z-index:4;filter:drop-shadow(0 10px 8px rgba(0,0,0,.55))}
.jx-cel .ron.sobe{background-image:url('assets/sprites/ronco/sobe.webp');background-size:2400% 100%;animation:ronS 1.5s steps(23) forwards}
.jx-cel .ron.parado{background-image:url('assets/sprites/ronco/sobe.webp');background-size:2400% 100%;background-position:100% 0;animation:ronP 2.2s ease-in-out infinite}
.jx-cel .ron.afunda{background-image:url('assets/sprites/ronco/afunda.webp');background-size:3200% 100%;animation:ronA 1.9s steps(31) forwards}
@keyframes ronS{from{background-position:0 0}to{background-position:100% 0}}@keyframes ronA{from{background-position:0 0}to{background-position:100% 0}}
@keyframes ronP{50%{transform:translateX(-50%) scale(1.03,.97)}}
.jx-k{position:absolute;width:8%;aspect-ratio:1;margin:-4% 0 0 -4%;border-radius:50%;background:#5b5650 center/cover;border:3px solid #e8d8b8;box-shadow:0 4px 14px #000;transition:left .35s,top .35s;display:flex;align-items:center;justify-content:center;font:600 13px Jost,sans-serif;color:#f4e9d4;z-index:3;pointer-events:none}
.jx-k.segura{box-shadow:0 0 0 6px rgba(170,190,120,.5),0 4px 14px #000}
.jx-ikk{position:absolute;right:3%;top:4%;width:12%;aspect-ratio:1;border-radius:50%;background:#444 center/cover;border:3px solid #9fc3e8;box-shadow:0 4px 14px #000}
.jx-ikk b{position:absolute;bottom:-1.6em;left:50%;transform:translateX(-50%);font:600 13px Jost,sans-serif;white-space:nowrap}
.jx-onda{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 0 rgba(230,200,140,0);transition:box-shadow .3s}
.jx-bar{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;justify-content:center}
.jx-b{font:600 15px Jost,sans-serif;padding:12px 18px;border-radius:999px;border:2px solid rgba(239,230,214,.5);background:rgba(30,22,16,.85);color:#efe6d6;min-width:96px}
.jx-b.on{background:#efe6d6;color:#1a120c}
.jx-b:disabled{opacity:.35}
.jx-st{font:500 13px Jost,sans-serif;opacity:.75;margin-top:6px}
.jx-hold{width:120px;height:120px;border-radius:50%;border:3px solid #efe6d6;background:rgba(30,22,16,.85);color:#efe6d6;font:600 15px Jost,sans-serif;position:relative}
.jx-hold svg{position:absolute;inset:-6px;width:calc(100% + 12px);height:calc(100% + 12px);transform:rotate(-90deg)}
.jx-hold circle{fill:none;stroke:#e8c874;stroke-width:6;stroke-dasharray:289;stroke-dashoffset:289}
.jx-shake{animation:jxs .25s}
@keyframes jxs{25%{transform:translate(-6px,3px)}75%{transform:translate(5px,-3px)}}
.jx-veu{position:absolute;inset:0;background:rgba(10,8,6,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;z-index:9;padding:24px;text-align:center}
.jx-veu p{max-width:640px;font-size:clamp(16px,2.3vw,22px);line-height:1.45}
.jx-veu .quem{display:flex;align-items:center;gap:12px;font:600 14px Jost,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#e8c874}
.jx-veu .quem i{width:72px;height:72px;border-radius:50%;background:center/cover;border:2px solid #e8c874;box-shadow:0 0 18px rgba(232,200,116,.35)}
.jx-veu.fala p{text-align:left}
.jx-hold.pede{animation:jxPede 1s ease-in-out infinite}@keyframes jxPede{50%{transform:scale(1.07);box-shadow:0 0 0 8px rgba(232,200,116,.25)}}
.jx-hold{touch-action:none;user-select:none;-webkit-user-select:none}
/* medo sem dono */
.jm-stage{position:relative;width:min(94vw,calc(100vh - 170px));aspect-ratio:1;border-radius:50%;background:#050404 center/cover no-repeat;box-shadow:0 0 80px #000 inset,0 10px 40px #000;overflow:hidden}
.jm-set{position:absolute;left:50%;top:50%;width:50%;height:50%;transform-origin:0 0;clip-path:polygon(0 0,100% 0,70.7% 70.7%);cursor:pointer}
.jm-onda{position:absolute;width:22%;aspect-ratio:1;margin:-11% 0 0 -11%;border-radius:50%;border:3px solid rgba(230,220,255,.8);animation:jmo 1.4s ease-out forwards;pointer-events:none}
@keyframes jmo{0%{transform:scale(.3);opacity:1}100%{transform:scale(2.2);opacity:0}}
.jm-cap{position:absolute;transform:translate(-50%,-50%);font:600 14px Jost,sans-serif;color:#e8e0ff;text-shadow:0 2px 6px #000;white-space:nowrap;pointer-events:none;animation:jmc 2s forwards}
@keyframes jmc{0%{opacity:0}15%{opacity:1}80%{opacity:1}100%{opacity:0}}
.jm-fio{position:absolute;width:12%;aspect-ratio:.6;margin:-12% 0 0 -6%;border-radius:50%;filter:blur(6px);pointer-events:none;transition:opacity .4s}
.jm-fio.pedra{background:radial-gradient(ellipse at 50% 80%,rgba(150,175,205,.9),rgba(150,175,205,0) 70%)}
.jm-fio.cria{background:radial-gradient(ellipse at 50% 80%,rgba(240,232,215,.9),rgba(240,232,215,0) 70%)}
.jm-rot{position:absolute;transform:translate(-50%,-50%);font:600 13px Jost,sans-serif;white-space:nowrap;color:#e6eef8;text-shadow:0 2px 6px #000;pointer-events:none;z-index:5}
.jm-k{position:absolute;width:11%;aspect-ratio:1;margin:-5.5% 0 0 -5.5%;border-radius:50%;background:#5b5650 center/cover;box-shadow:0 4px 14px #000;border:3px solid #e8d8b8;transition:left .5s,top .5s;z-index:4;pointer-events:none;display:flex;align-items:center;justify-content:center;font:600 12px Jost,sans-serif}
.jm-centro{position:absolute;left:50%;top:50%;width:26%;aspect-ratio:1;margin:-13% 0 0 -13%;border-radius:50%;background:radial-gradient(circle,rgba(255,150,60,.55),rgba(120,50,10,.25) 40%,rgba(0,0,0,0) 70%);cursor:pointer;z-index:2}
.jm-velho{position:absolute;left:50%;top:50%;width:4%;aspect-ratio:1;margin:-2% 0 0 -2%;border-radius:50%;background:#ffd98a;box-shadow:0 0 30px 10px rgba(255,210,120,.6);z-index:3;pointer-events:none;transition:left .6s,top .6s}
.jm-velho.medo{animation:jmv .12s infinite;background:#fff3c4;box-shadow:0 0 60px 26px rgba(255,220,140,.9)}
@keyframes jmv{50%{transform:translate(2px,-1px)}}
.jm-cria{position:absolute;width:3.2%;aspect-ratio:1;margin:-1.6% 0 0 -1.6%;border-radius:50%;background:#f0e4cc;box-shadow:0 0 12px 4px rgba(255,200,150,.5);pointer-events:none;transition:left 1.2s linear,top 1.2s linear}
.jm-cria.gup{width:4.2%;margin:-2.1% 0 0 -2.1%;background:#ffe9b0}
.jm-pluma{position:absolute;left:50%;top:50%;width:30%;aspect-ratio:1;margin:-15% 0 0 -15%;border-radius:50%;background:radial-gradient(circle,rgba(170,200,230,.0),rgba(170,200,230,.35) 60%,rgba(0,0,0,0) 72%);pointer-events:none;transition:opacity .6s;z-index:1}
.jm-flash{position:absolute;inset:0;background:#000 center/cover no-repeat;z-index:8;pointer-events:none;opacity:0}
.jm-flash.on{animation:jmf .45s}
@keyframes jmf{0%{opacity:1}100%{opacity:0}}
.jm-linha{position:absolute;left:50%;top:50%;height:4px;transform-origin:0 50%;background:linear-gradient(90deg,rgba(255,220,140,.9),rgba(255,220,140,.2));pointer-events:none;z-index:3}
`;
const poeCSS = () => { if (document.getElementById('jx-css')) return; const s = document.createElement('style'); s.id = 'jx-css'; s.textContent = css; document.head.appendChild(s); };

window.JOGOS10 = {};

// ======================================================================== O RONCO
window.JOGOS10.chiado = (root, c) => new Promise((resolve) => {
  poeCSS();
  const { A, st, tr, L } = c, cfg = L.chiado, t = (k) => c.sub(tr(cfg.t[k]));
  const COLS = 5, ROWS = 4, IKK = [[4, 0], [3, 0], [4, 1]];
  const emb = st.f.chiado === 'emboscada';
  let derrotas = 0, fim = false;
  root.innerHTML = `<div class="jx-root"><div class="jx-leg"></div>
    <div class="jx-stage" style="background-image:url('${cfg.img}')"><div class="jx-onda"></div><div class="jx-grid"></div>
      <div class="jx-ikk" style="background-image:url('${cfg.ikkImg || 'assets/images/rostos/ikk.jpg'}');background-size:${cfg.ikkImg ? '330%' : 'cover'};background-position:${cfg.ikkImg ? '44% 26%' : 'center'}"><b></b></div><div class="jx-k" title="Kronk" style="background-image:url('assets/images/rostos/kronk-jogo.jpg')"></div></div>
    <div class="jx-bar"><button class="jx-b" data-a="farejar"></button><button class="jx-b" data-a="pisar"></button><button class="jx-b" data-a="maca"></button><button class="jx-b" data-a="ikk"></button></div>
    <div class="jx-st"></div></div>`;
  const $ = (s) => root.querySelector(s), leg = $('.jx-leg'), grid = $('.jx-grid'), kEl = $('.jx-k'), stage = $('.jx-stage'), onda = $('.jx-onda');
  const bts = {}; root.querySelectorAll('.jx-b').forEach((b) => { bts[b.dataset.a] = b; b.textContent = t(b.dataset.a); });
  const cels = []; for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) { const d = document.createElement('div'); d.className = 'jx-cel'; d.dataset.c = q; d.dataset.r = r; grid.appendChild(d); cels.push(d); }
  IKK.forEach(([q, r]) => cel(q, r).classList.add('ikkv'));
  function cel(q, r) { return cels[r * COLS + q]; }
  const dist = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
  const dentro = (q, r) => q >= 0 && q < COLS && r >= 0 && r < ROWS;
  const say = (txt, ms = 2600) => { leg.textContent = txt; leg.classList.toggle('k', /^[A-ZÀ-Ú !.]+$/.test(txt)); clearTimeout(say.t); if (ms) say.t = setTimeout(() => { if (leg.textContent === txt) leg.textContent = ''; }, ms); };
  // ---------- estado
  let K, B, hp, mordidas, maxMord, flechas, funil, subiu, turnos, contras, modo, tut, ikkViu, rSub = false, rPos = null;
  function novo() {
    K = [1, 3]; B = [3, 1]; hp = 5; mordidas = emb ? 1 : 0; maxMord = 3 + Math.min(3, derrotas); flechas = (emb ? 2 : 4) + Math.min(3, derrotas);
    funil = null; subiu = false; rSub = false; rPos = null; turnos = 0; contras = 0; modo = null; ikkViu = false;
    tut = derrotas === 0 && !st.jogos.chiado ? 1 : 0;
    desenha(); say(tut ? t('tut1') : '', 0);
  }
  function desenha() {
    kEl.style.left = (8 + (K[0] + .5) * 74 / COLS) + '%'; kEl.style.top = (22 + (K[1] + .5) * 72 / ROWS) + '%';
    cels.forEach((d) => { d.classList.remove('viz'); d.querySelectorAll('.funil,.bicho,.ron:not(.afunda)').forEach((x) => x.remove()); });
    for (let dq = -1; dq <= 1; dq++) for (let dr = -1; dr <= 1; dr++) { if (!dq && !dr) continue; const q = K[0] + dq, r = K[1] + dr; if (dentro(q, r)) cel(q, r).classList.add('viz'); }
    if (funil) { const f = document.createElement('i'); f.className = 'funil'; cel(funil[0], funil[1]).appendChild(f); }
    // o Ronco de verdade: sobe (uma vez), fica de pé enquanto à mostra, e afunda onde estava
    const aq = B[0] + ',' + B[1];
    if (subiu) {
      const b = document.createElement('i'); b.className = 'ron ' + (rSub && rPos === aq ? 'parado' : 'sobe'); cel(B[0], B[1]).appendChild(b);
      if (!(rSub && rPos === aq) && A.ctx && A.on) A.sfx('ronco-sobe', .8);
    } else if (rSub && rPos) {
      const [q0, r0] = rPos.split(',').map(Number), af = document.createElement('i'); af.className = 'ron afunda'; cel(q0, r0).appendChild(af); setTimeout(() => af.remove(), 2000);
      if (A.ctx && A.on) A.sfx('ronco-afunda', .75);
    }
    rSub = subiu; rPos = aq;
    $('.jx-st').textContent = `${'●'.repeat(Math.max(0, maxMord - mordidas))}${'○'.repeat(Math.min(maxMord, mordidas))} · ${cfg.t.ikk ? tr(cfg.t.ikk) : 'Ikk'}: ${'↟'.repeat(flechas)}`;
    root.querySelector('.jx-ikk b').textContent = '↟'.repeat(flechas);
    bts.ikk.disabled = flechas <= 0 || (tut && tut < 4); bts.pisar.disabled = tut > 0; bts.maca.disabled = tut > 0 && tut < 3;
    Object.values(bts).forEach((b) => b.classList.toggle('on', b.dataset.a === modo));
    // o chiado: mais perto, mais alto (e a borda da tela ondula)
    const d = dist(K, B), k = clamp(1 - (d - 1) / 3, 0, 1);
    onda.style.boxShadow = `inset 0 0 ${20 + 60 * k}px ${4 + 18 * k}px rgba(230,200,140,${(.12 + .5 * k).toFixed(2)})`;
    chiadoSom(k);
  }
  let somT = 0; function chiadoSom(k) { if (!A.ctx || !A.on) return; if (performance.now() - somT < 600) return; somT = performance.now(); A.hiss(.9, 900 - 400 * k, .7, .02 + .09 * k); }
  // o bicho anda: na direção do Kronk (n casas), ou a esmo
  function anda(n, aEsmo) {
    for (let i = 0; i < n; i++) {
      let op = [];
      for (let dq = -1; dq <= 1; dq++) for (let dr = -1; dr <= 1; dr++) { const q = B[0] + dq, r = B[1] + dr; if ((dq || dr) && dentro(q, r) && !(q === K[0] && r === K[1])) op.push([q, r]); }
      if (!aEsmo) { const m = Math.min(...op.map((o) => dist(o, K))); op = op.filter((o) => dist(o, K) === m); }
      B = op[Math.floor(Math.random() * op.length)] || B;
    }
  }
  function fugir(n) { for (let i = 0; i < n; i++) { let op = []; for (let dq = -1; dq <= 1; dq++) for (let dr = -1; dr <= 1; dr++) { const q = B[0] + dq, r = B[1] + dr; if ((dq || dr) && dentro(q, r)) op.push([q, r]); } const m = Math.max(...op.map((o) => dist(o, K))); op = op.filter((o) => dist(o, K) === m); B = op[Math.floor(Math.random() * op.length)] || B; } }
  // o fim do turno: o bicho arma, ou morde, ou só anda; a Ikk vê perto da pedra
  function depoisDoTurno(acao) {
    turnos++;
    if (funil) {
      const pertoF = dist(K, funil) <= 1;
      if (acao === 'contra') { /* já resolvido */ }
      else if (!pertoF) { say(t('escapa')); funil = null; fugir(2); }
      else { morde(); return; }
      funil = null;
    } else if (!subiu && dist(K, B) === 1 && acao !== 'farejar') {
      funil = B.slice(); say(t('funil')); if (A.ctx && A.on) A.sfx('funil', .7, () => A.hiss(1.2, 300, .6, .1)); if (tut === 2) { tut = 3; setTimeout(() => say(t('tut3'), 0), 1400); }
    }
    if (!funil && !subiu && IKK.some((x) => x[0] === B[0] && x[1] === B[1])) {
      say(t('ali')); cel(B[0], B[1]).classList.add('pisca'); setTimeout(() => cel(B[0], B[1]).classList.remove('pisca'), 1600);
      if (!ikkViu) { ikkViu = true; setTimeout(() => say(t('ikkVe')), 1700); }
    }
    desenha();
  }
  function morde() {
    funil = null; mordidas++; stage.classList.remove('jx-shake'); void stage.offsetWidth; stage.classList.add('jx-shake');
    if (A.ctx && A.on) A.sfx('mordida', .8, () => { A.tone(90, .3, 'sawtooth', .1, 0, .6); A.hiss(.3, 700, .6, .15); });
    say(t('mordida')); fugir(1);
    if (mordidas >= maxMord) return cai();
    desenha();
  }
  function cai() {
    derrotas++; c.registrar('chiado_queda', String(derrotas));
    const v = document.createElement('div'); v.className = 'jx-veu'; v.innerHTML = `<p>${c.esc(t('cai'))}</p><p>${c.esc(t('levanta'))}</p><button class="jx-b">${c.esc(t('levantaB'))}</button>`;
    stage.appendChild(v); v.querySelector('button').onclick = () => { v.remove(); novo(); };
    if (BOT()) setTimeout(() => v.querySelector('button').click(), 30);
  }
  function acerta(n) { hp -= n; if (A.ctx && A.on) A.sfx('maca-couro', .85, () => { A.tone(70, .25, 'sine', .25, 0, .6); A.hiss(.2, 700, .6, .2); }); if (hp <= 0) return segura(); subiu = true; desenha(); }
  // ---------- ações
  function farejar() {
    if (A.ctx && A.on) A.fareja();
    const q = B[0] + 1;
    if (q >= COLS) say(t('foiVento')); else { const f = document.createElement('i'); f.className = 'fio'; cel(q, B[1]).appendChild(f); setTimeout(() => f.remove(), 2400); say(t('vento')); }
    if (tut === 1) { tut = 2; B = [K[0] + 2, K[1] - 1]; setTimeout(() => say(t('tut2'), 0), 1800); desenha(); turnos++; return; }
    if (subiu) { subiu = false; fugir(2); }
    anda(1, true); depoisDoTurno('farejar');
  }
  function andar(q, r) {
    if (tut === 1) return;
    if (subiu) { subiu = false; say(t('afunda')); fugir(2); }
    K = [q, r];
    if (tut === 2) { B = [K[0] + 1, K[1]]; if (!dentro(B[0], B[1])) B = [K[0] - 1, K[1]]; }
    else anda(1);
    depoisDoTurno('andar');
  }
  function pisar() { if (A.ctx && A.on) A.sfx('pisar', .8, () => { A.tone(50, .3, 'sine', .25); A.tone(50, .3, 'sine', .25, .35); }); if (subiu) { subiu = false; fugir(2); } anda(2); if (!st.f.pisou) { st.f.pisou = 1; say(t('pisarDica')); } depoisDoTurno('pisar'); }
  function maca(q, r) {
    if (funil && q === funil[0] && r === funil[1]) {
      contras++; funil = null; say(t('contra')); B = [q, r]; acerta(2); if (hp > 0) { if (tut === 3) { tut = 4; setTimeout(() => say(t('tut4'), 0), 1200); } turnos++; desenha(); }
      return;
    }
    if (subiu && q === B[0] && r === B[1]) { acerta(1); if (hp > 0) { subiu = false; say(t('afunda')); fugir(2); depoisDoTurno('maca'); } return; }
    if (A.ctx && A.on) A.sfx('maca-areia', .7, () => A.hiss(.3, 400, .6, .15));
    say(t('erra')); if (subiu) { subiu = false; fugir(2); } else anda(1); depoisDoTurno('maca');
  }
  function ikk(q, r) {
    if (flechas <= 0) { say(t('semFlecha')); return; }
    flechas--; if (A.ctx && A.on) A.sfx('flecha-couro', .7, () => A.hiss(.4, 3200, .6, .1));
    if (q === B[0] && r === B[1]) { say(t('flecha')); acerta(1); if (hp > 0) { if (tut === 4) { tut = 0; say('', 1); } subiu = true; desenha(); turnos++; } return; }
    say(t('flechaErra')); depoisDoTurno('ikk');
  }
  // ---------- o fim: segurar até parar (o "olhar até parar" do Cap. VI, com o braço no pescoço)
  function segura() {
    fim = true; subiu = true; funil = null; desenha(); Object.values(bts).forEach((b) => { b.disabled = true; });
    const v = document.createElement('div'); v.className = 'jx-veu';
    v.innerHTML = `<button class="jx-hold"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg>${c.esc(t('segure'))}</button>`;
    stage.appendChild(v); const b = v.querySelector('.jx-hold'), anel = v.querySelector('circle');
    let seg = false, tt = 0, batidas = 0, prox = .6, last = performance.now(); const gaps = [.6, 1, 1.4, 1.9, 2.5], total = gaps.reduce((a, x) => a + x, 0);
    const dn = (e) => { if (e) e.preventDefault(); seg = true; }, up = () => { seg = false; };
    b.addEventListener('pointerdown', dn); addEventListener('pointerup', up); addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); seg = true; } }); addEventListener('keyup', (e) => { if (e.code === 'Space') seg = false; });
    const loop = (now) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (seg || BOT()) tt += dt * (BOT() ? 8 : 1);
      while (batidas < gaps.length && tt >= prox) { batidas++; prox += gaps[batidas] || 9; stage.classList.remove('jx-shake'); void stage.offsetWidth; stage.classList.add('jx-shake'); if (A.ctx && A.on) { A.sfx('ronco-debate', .5, () => A.tone(55, .3, 'sine', .2)); if (batidas % 2) A.sfx('flecha-couro', .6); } }
      anel.style.strokeDashoffset = (289 * (1 - clamp(tt / total, 0, 1))).toFixed(1);
      if (tt >= total) { removeEventListener('pointerup', up); if (A.ctx && A.on) A.ultimoAr && A.ultimoAr(); v.remove(); return termina(); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  function termina() {
    const pontos = Math.max(800, 4000 - 600 * (mordidas + derrotas * 2) - 150 * Math.max(0, turnos - 10) + 800 * contras + 300 * flechas);
    c.registrar('chiado_mordidas', String(mordidas));
    setTimeout(() => resolve({ mordidas, derrotas, turnos, contras, flechas, pontos }), 300);
  }
  // ---------- entrada
  kEl.addEventListener('contextmenu', (e) => e.preventDefault());
  let holdT = null;
  stage.addEventListener('pointerdown', (e) => {
    if (fim) return;
    const r = kEl.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) { kEl.classList.add('segura'); holdT = setTimeout(() => { holdT = null; kEl.classList.remove('segura'); farejar(); }, 650); }
  });
  addEventListener('pointerup', () => { if (holdT) { clearTimeout(holdT); holdT = null; kEl.classList.remove('segura'); } });
  grid.addEventListener('click', (e) => {
    if (fim) return; const d = e.target.closest('.jx-cel'); if (!d) return; const q = +d.dataset.c, r = +d.dataset.r;
    if (q === K[0] && r === K[1]) return;
    if (modo === 'ikk') { modo = null; return ikk(q, r); }
    if (modo === 'maca') { if (dist([q, r], K) !== 1) return; modo = null; return maca(q, r); }
    if (dist([q, r], K) === 1) andar(q, r);
  });
  Object.values(bts).forEach((b) => b.addEventListener('click', () => {
    if (fim) return; const a = b.dataset.a;
    if (a === 'farejar') return farejar();
    if (a === 'pisar') return pisar();
    modo = modo === a ? null : a; desenha();
  }));
  novo();
  c.gesto(root, 'nariz', 'chiado');
  if (BOT()) setTimeout(() => { hp = 0; segura(); }, 100);
});

// ======================================================================== MEDO SEM DONO
window.JOGOS10.medo = (root, c) => new Promise((resolve) => {
  poeCSS();
  const { A, st, tr, L } = c, cfg = L.medo, t = (k) => c.sub(tr(cfg.t[k]));
  const N = 8, R = 0.42;   // oito lados; o anel dos sons
  const pos = (s, d) => { const ang = -Math.PI / 2 + s * (2 * Math.PI / N); return [50 + Math.cos(ang) * d * 50, 50 + Math.sin(ang) * d * 50]; };
  root.innerHTML = `<div class="jx-root"><div class="jx-leg"></div><div class="jm-stage" style="background-image:url('${cfg.img}')"><div class="jm-pluma"></div><div class="jm-centro"></div><div class="jm-velho"></div><div class="jm-k" title="Kronk" style="background-image:url('assets/images/rostos/kronk-jogo.jpg')"></div><div class="jm-flash"></div></div><div class="jx-bar"></div><div class="jx-st"></div></div>`;
  const $ = (s) => root.querySelector(s), stage = $('.jm-stage'), leg = $('.jx-leg'), kEl = $('.jm-k'), velhoEl = $('.jm-velho'), bar = $('.jx-bar'), pluma = $('.jm-pluma');
  const say = (txt, ms = 2600) => { leg.textContent = txt; leg.classList.toggle('k', /^[A-ZÀ-Ú !.]+$/.test(txt)); clearTimeout(say.t); if (ms) say.t = setTimeout(() => { if (leg.textContent === txt) leg.textContent = ''; }, ms); };
  for (let s = 0; s < N; s++) { const d = document.createElement('div'); d.className = 'jm-set'; d.dataset.s = s; d.style.transform = `rotate(${-90 - 22.5 + s * 45}deg)`; stage.appendChild(d); }
  // ---------- estado
  const assobioKronk = st.escolhas.promessa === 'melhor';
  let leva = 0, medo = 0, medoMax = 0, derrotas = 0, crias = 0, vazios = 0, kS = 'c', ocupado = false, segurando = null, fim = false, explicou = false, cheirando = false, pausa = false;
  let zonaMedo = 'medo';
  let poss = [], criasSoltas = [], velhoMedo = false, gupSolto = null, ensinouCentro = false;
  const LEVAS = [
    { som: 'assobio', poss: [{ s: 2, d: 1, forca: 1 }], cria: { s: 5, para: 'longe' } },
    { som: 'mae', poss: [{ s: 6, d: 1, forca: 1 }], cria: { s: 7, para: 'som' } },
    { som: 'compasso', poss: [{ s: 1, d: 1, forca: 1 }, { s: 4, d: 1, forca: 1.1 }], velho: true },
    { som: 'gup', poss: [{ s: 3, d: 1.1, forca: 1.5, novo: true }], gup: 6 },
  ];
  const SONS = { assobio: 'assobio-lamina', mae: 'mae-chama', compasso: 'compasso-falso', gup: 'choro-gup' };
  function poeK() { const [x, y] = kS === 'c' ? [50, 50] : pos(kS, .62); kEl.style.left = x + '%'; kEl.style.top = y + '%'; }
  function desenhaEstado() {
    medoMax = Math.max(medoMax, medo);
    pluma.style.opacity = (medo / 100).toFixed(2); pluma.style.transform = `scale(${1 + medo / 60})`;
    $('.jx-st').textContent = `${leva + 1} / ${LEVAS.length}`;
    velhoEl.classList.toggle('medo', velhoMedo);
    // com muito medo, o escuro muda: o loop alto (coração e respiração mais rápidos) entra no lugar do baixo
    if (A.ctx && A.on && A.setZone) { const z = medo >= 55 ? 'medoAlto' : 'medo'; if (z !== zonaMedo) { zonaMedo = z; A.setZone(z); } }
  }
  function mudaMedo(d) { medo = clamp(medo + d, 0, 100); desenhaEstado(); if (medo >= 100) cheio(); }
  function comeca() {
    const lv = LEVAS[leva]; poss = lv.poss.map((p) => Object.assign({ anel: 0 }, p)); criasSoltas = []; velhoMedo = false; gupSolto = null; medo = 0; kS = 'c'; poeK(); limpaEls(); desenhaEstado();
    if (leva === 0 && !comeca.viu) { comeca.viu = true; veu([t('tut1'), t('tut2')], () => say(t('tut1'), 0), null, t('comecar')); }
    else if (leva === 0) say(t('tut1'), 0);
    if (leva === 3 && assobioKronk) setTimeout(() => { somEm(3 + 4, 'assobio'); setTimeout(() => say(t('kronkSuor')), 900); }, 1200);
    if (leva === 3) { gupSolto = { s: lv.gup, d: 0 }; setTimeout(() => { if (gupSolto) { somEm(lv.gup, 'gup'); andaCria(gupSolto, .8, true); } }, 1600); }
  }
  // ---------- os sons: uma onda no lado, a legenda, e o som posicionado
  function somEm(s, tipo) {
    const [x, y] = pos(s % N, R * 1.9), o = document.createElement('i'); o.className = 'jm-onda'; o.style.left = x + '%'; o.style.top = y + '%'; stage.appendChild(o); setTimeout(() => o.remove(), 1500);
    const cp = document.createElement('i'); cp.className = 'jm-cap'; cp.textContent = t(tipo); cp.style.left = x + '%'; cp.style.top = y + '%'; stage.appendChild(cp); setTimeout(() => cp.remove(), 2100);
    if (A.ctx && A.on) {
      // o som vem do lado: esquerda e direita pelo ângulo do setor (com fone, o ouvido acha; sem fone, a onda na tela acha)
      const lado = Math.sin(s * (2 * Math.PI / N));
      const reserva = () => { if (tipo === 'assobio') A.hiss(.5, 4200, 2, .1); else if (tipo === 'compasso') { A.tone(90, .12, 'square', .05); A.tone(90, .12, 'square', .05, .45); A.tone(70, .12, 'square', .05, .9); } else A.tone(tipo === 'gup' ? 520 : 180, .7, 'triangle', .05, 0, tipo === 'gup' ? .8 : 1.2); };
      A.buf('assets/audio/sfx/' + SONS[tipo] + '.mp3').then((bf) => {
        if (!bf) return reserva();
        const src = A.ctx.createBufferSource(); src.buffer = bf; const g = A.ctx.createGain(); g.gain.value = .75;
        if (A.ctx.createStereoPanner) { const pn = A.ctx.createStereoPanner(); pn.pan.value = clamp(lado, -1, 1); src.connect(pn); pn.connect(g); } else src.connect(g);
        g.connect(A.fx); src.start();
      });
    }
  }
  // ---------- as crias soltas
  function andaCria(cr, dAlvo, gup) {
    if (!cr.el) { cr.el = document.createElement('i'); cr.el.className = 'jm-cria' + (gup ? ' gup' : ''); stage.appendChild(cr.el); const [x0, y0] = pos(cr.s, .12); cr.el.style.left = x0 + '%'; cr.el.style.top = y0 + '%'; }
    cr.d = dAlvo; requestAnimationFrame(() => { const [x, y] = pos(cr.s, dAlvo); cr.el.style.left = x + '%'; cr.el.style.top = y + '%'; });
  }
  function limpaEls() { stage.querySelectorAll('.jm-cria,.jm-fio,.jm-rot,.jm-linha').forEach((e) => e.remove()); }
  // ---------- o pulso: a cada 2,5 s, um som; os possuídos chegam mais perto; as crias reagem
  let pulsoT = 0;
  function pulso() {
    if (fim || pausa || ocupado === 'veu') return;
    const lv = LEVAS[leva]; const alvo = poss.find((p) => !p.vazio);
    if (!alvo) return;
    // o som sai de um lado onde NÃO há possuído (no começo, sempre longe dele)
    let s = (alvo.s + 4) % N; if (lv.som === 'mae' && lv.cria) s = lv.cria.s; if (lv.som === 'gup' && gupSolto) s = gupSolto.s;
    if (Math.random() < .35) s = (s + (Math.random() < .5 ? 1 : 7)) % N;
    somEm(s, lv.som); mudaMedo(3);
    if (lv.velho && !velhoMedo && Math.random() < .5) { velhoMedo = true; say(t('velhoMedo'), 3000); mudaMedo(8); desenhaEstado(); }
    if (velhoMedo) mudaMedo(4);
    // uma cria sai do bando
    if (lv.cria && criasSoltas.length < 2 && Math.random() < (leva === 0 ? .5 : .45)) {
      const cr = { s: lv.cria.para === 'som' ? s : lv.cria.s, d: 0 }; criasSoltas.push(cr); andaCria(cr, .78); say(t('criaSom'));
    }
    criasSoltas.forEach(() => mudaMedo(2));
    if (gupSolto) mudaMedo(3);
    // os possuídos andam (mais rápido com medo); quem chega no bando assusta e volta
    poss.forEach((p) => {
      if (p.vazio || p === segurando) return;
      p.d -= (.07 + medo / 900) * (leva === 0 && !explicou ? .6 : 1);
      // perto do bando, o sussurro (uma vez por chegada): o possuído não faz som de passo, só isso
      if (p.d < .45 && !p.sus) { p.sus = true; if (A.ctx && A.on) A.sfx('possuido-sussurro', .45); }
      if (p.d <= .2) { mudaMedo(15); p.d = .75; p.sus = false; const fl = $('.jm-flash'); fl.style.backgroundImage = `url('assets/images/possuido-${Math.min(4, poss.indexOf(p) + 1 + (p.novo ? 3 : 0))}.jpg')`; fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); }
    });
    if (kS === 'c') { mudaMedo(-6); if (!ensinouCentro && medo > 45) { ensinouCentro = true; say(t('encosta')); } }
    else if (!ensinouCentro && medo >= 50) { ensinouCentro = true; say(t('encosta')); }
    desenhaEstado();
  }
  // ---------- cheirar: segurar o dedo (o som apaga, o cheiro fica)
  function rot(x, y, txt) { const r = document.createElement('i'); r.className = 'jm-rot'; r.style.left = x + '%'; r.style.top = y + '%'; r.textContent = txt; stage.appendChild(r); }
  function mostraFios(on) {
    stage.querySelectorAll('.jm-fio,.jm-rot').forEach((e) => e.remove());
    stage.querySelectorAll('.jm-onda,.jm-cap').forEach((e) => { e.style.opacity = on ? '.15' : ''; });
    if (!on) return;
    poss.filter((p) => !p.vazio).forEach((p) => { const [x, y] = pos(p.s, Math.max(.3, p.d * .9)), f = document.createElement('i'); f.className = 'jm-fio pedra'; f.style.left = x + '%'; f.style.top = y + '%'; stage.appendChild(f); rot(x, y - 14, t('possuido')); });
    criasSoltas.concat(gupSolto ? [gupSolto] : []).forEach((cr) => { const [x, y] = pos(cr.s, cr.d), f = document.createElement('i'); f.className = 'jm-fio cria'; f.style.left = x + '%'; f.style.top = y + '%'; stage.appendChild(f); rot(x, y - 14, t('cria')); });
    if (A.ctx && A.on) A.fareja();
    if (gupSolto && !mostraFios.gup) { mostraFios.gup = true; c.cheiro('kronk-pequeno'); }
  }
  // ---------- ir a um lado
  function ir(s) {
    if (ocupado || fim) return;
    const d0 = kS === 'c' ? 1 : Math.min(Math.abs(kS - s), N - Math.abs(kS - s));
    ocupado = true; kS = s; poeK();
    setTimeout(() => { ocupado = false; chega(s); }, BOT() ? 10 : 350 + 150 * d0);
  }
  function chega(s) {
    if (gupSolto && gupSolto.s === s) { gupSolto.el && gupSolto.el.remove(); gupSolto = null; crias++; mudaMedo(-10); say(t('aqui'), 2600); c.narrate && c.narrate('C-aqui'); if (A.ctx && A.on) A.sfx('crianca-som', .6); return; }
    const cr = criasSoltas.find((x) => x.s === s);
    if (cr) { criasSoltas = criasSoltas.filter((x) => x !== cr); cr.el && cr.el.remove(); crias++; mudaMedo(-8); if (A.ctx && A.on) A.sfx('crianca-som', .5); return; }
    const p = poss.find((x) => !x.vazio && x.s === s && x.d < 1.05);
    if (p) return segurar(p);
    vazios++; mudaMedo(3); say(t('nada'));
  }
  function centro() {
    if (ocupado || fim) return;
    ocupado = true; kS = 'c'; poeK();
    setTimeout(() => { ocupado = false; if (velhoMedo) { velhoMedo = false; say(t('bronze'), 3000); c.narrate && c.narrate('C-bronze'); mudaMedo(-12); desenhaEstado(); } else mudaMedo(-4); }, BOT() ? 10 : 450);
  }
  // ---------- segurar o possuído: o velho vem e esvazia; soltar deixa escapar
  function segurar(p) {
    segurando = p; ocupado = 'segura';
    const fl = $('.jm-flash'); fl.style.backgroundImage = `url('assets/images/possuido-${p.novo ? 4 : Math.min(3, poss.indexOf(p) + 1 + (leva > 1 ? 1 : 0))}.jpg')`; fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
    if (A.ctx && A.on) A.sfx('segurar-pedra', .7, () => A.hiss(.6, 300, .8, .12));
    if (leva === 0 && !explicou) say(t('tut2'), 0);
    bar.innerHTML = `<button class="jx-hold"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg>${c.esc(c.lang === 'en' ? 'Hold' : 'Segurar')}</button>`;
    const b = bar.querySelector('.jx-hold'), anel = bar.querySelector('circle');
    const linha = document.createElement('i'); linha.className = 'jm-linha'; stage.appendChild(linha);
    const [px, py] = pos(p.s, .62); const dx = px - 50, dy = py - 50; linha.style.width = '0%'; linha.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    let seg = BOT(), comecou = false, soltouT = 0, last = performance.now(), primeira = leva === 0 && !explicou;
    b.classList.add('pede');
    const pega = () => { seg = true; comecou = true; b.classList.remove('pede'); };
    const up = () => { if (seg) soltouT = performance.now(); seg = false; }, dn = (e) => { if (e) e.preventDefault(); pega(); try { b.setPointerCapture(e.pointerId); } catch (_) {} };
    b.addEventListener('pointerdown', dn); addEventListener('pointerup', up); addEventListener('pointercancel', up); b.addEventListener('contextmenu', (e) => e.preventDefault());
    const kd = (e) => { if (e.code === 'Space') { e.preventDefault(); if (!seg) pega(); } }, ku = (e) => { if (e.code === 'Space') up(); };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    const solta = () => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', kd); removeEventListener('keyup', ku); bar.innerHTML = ''; linha.remove(); velhoEl.style.left = '50%'; velhoEl.style.top = '50%'; segurando = null; ocupado = false; };
    const vel = () => (1 / (3 + medo / 25)) / (p.forca || 1) * (1 + .15 * Math.min(3, derrotas));
    const loop = (now) => {
      if (fim) return;
      // o medo encheu (ou outra tela abriu) no meio da contenção: a contenção acaba aqui, sem esvaziar ninguém
      if (pausa) { const oc = ocupado; solta(); ocupado = oc; return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (BOT()) seg = true;
      if (seg) {
        if (!velhoMedo) { p.anel = clamp(p.anel + dt * vel() * (BOT() ? 20 : 1), 0, 1); velhoEl.style.left = (50 + dx * p.anel * .8) + '%'; velhoEl.style.top = (50 + dy * p.anel * .8) + '%'; }
        anel.style.strokeDashoffset = (289 * (1 - p.anel)).toFixed(1); linha.style.width = (Math.hypot(dx, dy) * p.anel) + '%';
        if (p.anel >= 1) { solta(); return esvazia(p); }
      } else if (comecou && !primeira && now - soltouT > 550) {
        // soltou e não voltou a segurar: a pedra escapa (meio segundo de folga para o dedo)
        p.anel = p.anel / 2; p.d = Math.min(1, p.d + .3); say(t('escapou')); solta(); return;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  function esvazia(p) {
    p.vazio = true; mudaMedo(-20); say('', 1);
    if (A.ctx && A.on) A.sfx('expulsao', .8, () => { A.hiss(1.6, 500, .5, .12); A.tone(220, 1.2, 'sine', .05, 0, .5); });
    c.registrar('medo_esvaziou', String(leva));
    if (!explicou) { explicou = true; return veu([t('expl1'), t('expl2')], proxima, 'aheryn'); }
    proxima();
  }
  function proxima() {
    if (poss.some((x) => !x.vazio)) return;
    leva++;
    if (leva >= LEVAS.length) return termina();
    setTimeout(comeca, 900);
  }
  function veu(linhas, depois, quem, botao) {
    pausa = true; ocupado = 'veu';
    const v = document.createElement('div'); v.className = 'jx-veu' + (quem ? ' fala' : '');
    const cab = quem === 'aheryn' ? `<div class="quem"><i style="background-image:url('assets/images/rostos/aheryn-jogo.jpg')"></i>${c.esc(c.sub('{AH}'))}</div>` : '';
    v.innerHTML = cab + linhas.map((l) => `<p>${c.esc(l)}</p>`).join('') + `<button class="jx-b">${c.esc(botao || t('seguir'))}</button>`;
    stage.appendChild(v); v.querySelector('button').onclick = () => { v.remove(); pausa = false; ocupado = false; depois && depois(); };
    if (BOT()) setTimeout(() => v.querySelector('button').click(), 20);
  }
  function cheio() {
    if (pausa) return; derrotas++; c.registrar('medo_cheio', String(leva));
    say(''); veu([t('cheio')], () => { comeca(); });
    stage.querySelector('.jx-veu .jx-b').textContent = t('juntar');
  }
  function termina() {
    fim = true;
    const pontos = Math.max(1000, 5000 - 300 * derrotas + 200 * crias - 100 * vazios + (medoMax < 50 ? 400 : 0));
    setTimeout(() => resolve({ derrotas, crias, vazios, medoMax: Math.round(medoMax), pontos }), 600);
  }
  // ---------- entrada: tocar um lado vai; segurar em qualquer lugar cheira; tocar no centro volta pro bando
  let dnT = 0, dnS = null, holdTm = null;
  stage.addEventListener('pointerdown', (e) => {
    if (fim || ocupado) return; dnT = performance.now();
    const s = e.target.closest('.jm-set'), ce = e.target.closest('.jm-centro'); dnS = ce ? 'c' : s ? +s.dataset.s : null;
    holdTm = setTimeout(() => { holdTm = null; cheirando = true; mostraFios(true); if (leva === 0) say(t('tut2'), 0); }, 320);
  });
  addEventListener('pointerup', () => {
    if (holdTm) { clearTimeout(holdTm); holdTm = null; if (dnS === 'c') centro(); else if (dnS != null) ir(dnS); }
    if (cheirando) { cheirando = false; mostraFios(false); }
  });
  const relogio = setInterval(() => { if (fim) return clearInterval(relogio); pulsoT++; pulso(); }, 2500);
  poeK(); comeca();
  c.gesto(root, 'nariz', 'medo');
  if (BOT()) setTimeout(() => { leva = LEVAS.length - 1; poss.forEach((p) => { p.vazio = true; }); proxima(); }, 100);
});
})();
