// Cap. X · cenas vivas · "Kronk num soltar" (b03) e "O vento na boca do gelo" (h04)
// Peça separada. Para tirar: apagar este arquivo, a linha dele no index.html e os dois `cenaPortao` das páginas; tudo volta a ser como antes.
// ronco: o dedo é o braço do Kronk. Segurar aperta; soltar antes da hora deixa o Ronco puxar o ar. Quando ele para, é preciso soltar.
// gelo: sem gesto. A neve bate nos Grakh que entram; a vista recua, e quem leva o vento é o Kronk.
// Não há acerto, erro nem registro. As frases são as da página (chegam prontas em `linhas`).
(() => {
'use strict';
const I = 'assets/images/', SFX = 'assets/audio/sfx/';
const leve = (u) => (window.AQV_LEVE ? window.AQV_LEVE(u) : u);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const guarda = {};
const pega = (k, us) => (guarda[k] = guarda[k] || Promise.all(us.map(img)).catch((e) => { delete guarda[k]; throw e; }));
const PRECISA = {
  ronco: () => pega('ronco', [I + 'cena/ronco-ini.webp', I + 'cena/ronco-fim.webp', matchMedia('(max-width: 900px), (max-height: 500px)').matches ? I + 'm/b03-braco-solta.webp' : I + 'cena/ronco-solta.jpg']),
  gelo: () => pega('gelo', [leve(I + 'h04-boca.jpg')]),
};
let video = null;
const preparaVideo = () => { if (video) return video; const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = 'assets/video/ronco-aperto.mp4'; v.load(); return (video = v); };

// se as imagens não chegarem em 3,5 s, a página segue normalmente. Resolve true só quando a cena foi vista até o fim
const abre = (nome, comeca) => (k) => new Promise((ok) => {
  let saiu = false; document.body.classList.add('mg-on');
  const nada = () => { if (saiu) return; saiu = true; clearTimeout(t); document.body.classList.remove('mg-on'); ok(false); };
  const t = setTimeout(nada, 3500);
  PRECISA[nome]().then((im) => { if (saiu) return; saiu = true; clearTimeout(t); comeca(im, k, ok); }).catch(nada);
});
const SONS = { ronco: ['ronco-ultimo-folego', 'flecha-couro', 'coracao-rapido'], gelo: ['rajada-corpo'] };
window.CENA_VIVA10 = {
  _: { palco, pega, abre, PRECISA, sons: SONS },   // para o jogo da praça (praca10.js)
  prepara: (q, A) => { if (!PRECISA[q]) return; PRECISA[q]().catch(() => {}); if (q === 'ronco') preparaVideo(); if (A && A.ctx) (SONS[q] || []).forEach((s) => A.buf(SFX + s + '.mp3')); },
  ronco: abre('ronco', cenaRonco), gelo: abre('gelo', cenaGelo),
};

// ---------------------------------------------------------------- o que as duas têm em comum
function palco(nome, k, resolve) {
  const { A, U } = k, parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('section'); el.id = 'cenaViva'; el.className = nome; el.setAttribute('role', 'dialog'); el.tabIndex = -1;
  el.innerHTML = `<canvas></canvas><div class="cv-pe"><p class="cv-linha" aria-live="polite"></p><p class="cv-dica" aria-live="polite"></p><i class="cv-dedo" aria-hidden="true"></i></div><button type="button" class="cv-prox">${U('continuar')}</button>`;
  document.body.appendChild(el); document.body.classList.add('mg-on', 'cena-viva'); if (document.activeElement) document.activeElement.blur();
  const cv = el.querySelector('canvas'), cx = cv.getContext('2d'), sai = [];
  const p = { el, cv, cx, parado, A, U, W: 0, H: 0, D: 1, pe: false, T: 0, acabou: false };
  p.mede = () => { p.W = innerWidth; p.H = innerHeight; p.D = Math.min(devicePixelRatio || 1, p.W * p.H > 1.2e6 ? 1.25 : 2); cv.width = Math.round(p.W * p.D); cv.height = Math.round(p.H * p.D); p.pe = p.H > p.W; };
  p.mede(); p.ouve = (alvo, ev, fn, o) => { alvo.addEventListener(ev, fn, o); sai.push(() => alvo.removeEventListener(ev, fn, o)); };
  p.ouve(window, 'resize', p.mede); p.ouve(el, 'contextmenu', (e) => e.preventDefault());
  // texto: um de cada vez, com uma passagem curta
  const troca = (e) => { let atual = null, tm; return (t) => { if (t === atual) return; atual = t; clearTimeout(tm); e.classList.remove('on'); tm = setTimeout(() => { e.textContent = t || ''; if (t) e.classList.add('on'); }, e.textContent ? 380 : 30); }; };
  p.linha = troca(el.querySelector('.cv-linha')); p.dica = troca(el.querySelector('.cv-dica'));
  // a foto: em pé, encostada no alto e larga o bastante para o assunto; deitada, cobre a tela. cx0 = ponto da imagem (0 a 1) que fica no meio
  p.quadro = (iw, ih, cx0, cy0, larg, zoom = 1) => {
    let h; if (p.pe) h = Math.max(p.H * .64, p.W / larg * ih / iw); else h = Math.max(p.H, p.W * ih / iw);
    h = Math.min(h, p.pe ? p.H * .72 : 1e9) * zoom; const w = h * iw / ih, vis = p.pe ? Math.min(p.H * .64, h) : p.H;
    const x = clamp(p.W / 2 - cx0 * w, p.W - w, 0), y = zoom > 1 || !p.pe ? clamp(vis * .5 - cy0 * h, Math.min(0, vis - h), 0) : 0;
    return { x, y, w, h };
  };
  // o pé escuro, onde fica o texto
  p.pePreto = (q) => {
    if (p.pe) { const b = Math.min(p.H * .74, q.y + q.h), g = cx.createLinearGradient(0, b - p.H * .2, 0, b); g.addColorStop(0, 'rgba(8,7,6,0)'); g.addColorStop(1, 'rgba(8,7,6,1)'); cx.fillStyle = g; cx.fillRect(0, b - p.H * .2, p.W, p.H * .2 + 1); cx.fillStyle = '#080706'; cx.fillRect(0, b - 1, p.W, p.H - b + 2); }
    else { const g = cx.createLinearGradient(0, p.H * .55, 0, p.H); g.addColorStop(0, 'rgba(8,7,6,0)'); g.addColorStop(.6, 'rgba(8,7,6,.62)'); g.addColorStop(1, 'rgba(8,7,6,.9)'); cx.fillStyle = g; cx.fillRect(0, p.H * .55, p.W, p.H * .45 + 1); }
  };
  p.luz = (x, y, r, cor, a) => { if (a <= .003) return; const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${cor},${a.toFixed(3)})`); g.addColorStop(1, `rgba(${cor},0)`); cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2); };
  let raf = 0;
  p.termina = (viu, ms = 900) => {
    if (p.acabou) return; p.acabou = true; el.style.setProperty('--sai', ms + 'ms'); sai.forEach((f) => f()); p.aoSair && p.aoSair(viu);
    document.body.classList.remove('mg-on', 'cena-viva'); el.classList.add('sai'); resolve(viu);   // a página é montada por baixo antes de a cena sumir
    setTimeout(() => { cancelAnimationFrame(raf); el.remove(); }, ms);
  };
  el.querySelector('.cv-prox').onclick = () => p.termina(false, 500);
  p.roda = (passo) => {
    let ant = performance.now(); const t0 = ant;
    const q = (n) => { const dt = clamp((n - ant) / 1000, 0, .05); ant = n; p.T = (n - t0) / 1000; cx.setTransform(p.D, 0, 0, p.D, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; passo(dt); raf = requestAnimationFrame(q); };
    raf = requestAnimationFrame(q); requestAnimationFrame(() => el.classList.add('on'));
  };
  p.vol = (h, v, t = .35) => { if (!h || !A.ctx) return; const g = h.g.gain, n = A.ctx.currentTime, a = g.value; g.cancelScheduledValues(n); g.setValueAtTime(a, n); g.setTargetAtTime(v, n, t); };
  return p;
}

// ---------------------------------------------------------------- 1 · "Kronk num soltar"
function cenaRonco(im, k, resolve) {
  const p = palco('ronco', k, resolve), { A, U, el, cx, parado } = p, [ini, fim, solta] = im, v = preparaVideo(), L = k.linhas;
  const RIT = .7, VID = 2.2 / RIT;                                        // o vídeo passa um pouco mais devagar
  const RESP = [[.3, 0, 3.7], [4.3, 5.8, 3], [7.5, 9.85, 2.95], [10.7, 13.8, 4.7]], FOR = [1, .75, .5, .32], TOT = 14.4;   // [quando, onde no som, quanto dura]: os quatro suspiros
  let fase = 'espera', hp = 0, forca = 0, seg = false, sozinho = false, tFase = 0, parado0 = 0, som = null, tocou = -1, bate = 0, flecha = false, vidOk = false, troca = 0, dedo = null;
  try { v.pause(); v.currentTime = 0; } catch (e) {}
  const zona = A.zoneH, volZ = zona ? zona.g.gain.value : 0; let volEm = -1;

  const calaResp = (t = .18) => { if (!som || !A.ctx) return; const s = som; som = null; const n = A.ctx.currentTime; s.g.gain.cancelScheduledValues(n); s.g.gain.setTargetAtTime(0, n, t); setTimeout(() => { try { s.s.stop(); } catch (e) {} }, t * 6000); };
  const respira = async (i) => {
    if (!A.ctx || !A.on) return; const b = await A.buf(SFX + 'ronco-ultimo-folego.mp3'); if (!b || p.acabou || tocou !== i || !aperta()) return;
    calaResp(); const s = A.ctx.createBufferSource(), g = A.ctx.createGain(), f = A.ctx.createBiquadFilter(), n = A.ctx.currentTime; s.buffer = b; f.type = 'lowpass'; f.frequency.value = [5200, 3000, 2000, 1500][i];   // areia no ouvido
    const vv = [1, .95, .85, .8][i]; g.gain.setValueAtTime(vv, n); g.gain.setValueAtTime(vv, n + RESP[i][2] - .5); g.gain.linearRampToValueAtTime(0, n + RESP[i][2]); s.connect(f); f.connect(g); g.connect(A.fx); s.start(n, RESP[i][1], RESP[i][2]); som = { s, g };
  };
  const aperta = () => seg || sozinho;
  const segura = (ev) => { if (p.acabou || (ev && ev.target.closest && ev.target.closest('.cv-prox'))) return; if (ev) { ev.preventDefault(); dedo = ev.pointerId; } if (fase === 'solto') return; sozinho = false; seg = true; el.classList.add('segura'); if (fase === 'espera') { fase = 'aperta'; tFase = p.T; } };
  const larga = (ev) => { if (ev && ev.pointerId != null && dedo != null && ev.pointerId !== dedo) return; if (!seg) return; seg = false; dedo = null; parado0 = p.T; el.classList.remove('segura'); if (fase === 'parou') abreMao(); };
  const abreMao = () => { if (fase === 'solto') return; fase = 'solto'; tFase = p.T; sozinho = false; el.classList.remove('segura'); el.classList.add('solto'); p.dica(''); p.linha(L[4]); A.cala(false); setTimeout(() => { if (!p.acabou && A.ctx && A.on) A.narrate(k.voz('D09')); }, 450); };
  p.ouve(el, 'pointerdown', segura); p.ouve(window, 'pointerup', larga); p.ouve(window, 'pointercancel', larga); p.ouve(window, 'blur', () => larga());
  p.ouve(window, 'keydown', (e) => { if (e.key === ' ') { if (document.activeElement && document.activeElement.classList.contains('cv-prox')) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) segura(); } else if (['Escape', 'ArrowRight', 'Enter'].includes(e.key)) { if (e.key === 'Enter' && document.activeElement && document.activeElement.classList.contains('cv-prox')) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat && p.T > .5) p.termina(false, 500); } }, true);
  p.ouve(window, 'keyup', (e) => { if (e.key === ' ') larga(); }, true);
  p.aoSair = (viu) => { calaResp(.1); try { v.pause(); } catch (e) {} A.cala(false); if (zona && A.zoneH === zona) p.vol(zona, volZ, .8); if (!viu) A.stopNarr(); };

  // areia no ar (some quando o Ronco cansa)
  const gr = []; for (let i = 0; i < (parado ? 24 : 70); i++) gr.push({ x: Math.random(), y: Math.random(), v: .25 + Math.random() * .5, c: 5 + Math.random() * 22, a: .15 + Math.random() * .45 });
  // recorte de bordas macias: só os braços se mexem
  const recorte = (i, x, y, rx, ry) => { const c = document.createElement('canvas'); c.width = Math.round(rx * 2 * i.naturalWidth); c.height = Math.round(ry * 2 * i.naturalHeight); const q = c.getContext('2d'); q.drawImage(i, -(x - rx) * i.naturalWidth, -(y - ry) * i.naturalHeight); q.globalCompositeOperation = 'destination-in'; q.translate(c.width / 2, c.height / 2); q.scale(c.width / 2, c.height / 2); const g = q.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#000'); g.addColorStop(.68, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(-1, -1, 2, 2); return { c, x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 }; };
  const bracos = recorte(fim, .69, .84, .2, .27), maoE = recorte(solta, .37, .6, .12, .24), maoD = recorte(solta, .675, .49, .11, .22);
  const peca = (r, q, dx, dy) => cx.drawImage(r.c, q.x + r.x * q.w + dx, q.y + r.y * q.h + dy, r.w * q.w, r.h * q.h);

  p.dica(U('cvSegura')); p.linha(L[0]);
  p.roda((dt) => {
    const T = p.T, ap = aperta();
    // ---- o tempo só anda com o braço fechado
    if (fase === 'espera' && T > 10) { sozinho = true; fase = 'aperta'; tFase = T; }
    if (fase === 'aperta') {
      if (ap) { hp += dt; if (!flecha && hp > .35) { flecha = true; if (A.ctx && A.on) A.sfx('flecha-couro', .7); } }
      else if (T - parado0 > 10) sozinho = true;
      const i = RESP.findIndex((r, n) => hp >= r[0] && (n === 3 || hp < RESP[n + 1][0]));
      if (ap && i >= 0 && tocou !== i) { tocou = i; respira(i); }
      if (!ap && tocou >= 0) { hp = RESP[tocou][0] - .02; tocou = -1; calaResp(); }   // ele puxa o ar: este suspiro volta do começo
      if (!ap && tocou < 0 && !parado) forca = Math.min(forca, .9);
      p.dica(ap ? '' : U('cvSegura')); p.linha(hp < 5.4 ? L[0] : hp < 9.2 ? L[1] : L[2]);
      if (ap && hp > 3 && A.ctx && A.on) { bate -= dt; if (bate <= 0) { bate = 1.05; if (hp < TOT - 1.4) A.sfx('coracao-rapido', .18 + .4 * Math.min(1, hp / 10)); } }
      if (hp >= TOT) { fase = 'parou'; tFase = T; calaResp(.1); A.cala(true); p.linha(L[3]); }
    } else if (fase === 'parou') {
      const q = T - tFase; if (q > 2) p.dica(U('cvSolta')); if (sozinho && q > 3) abreMao();
    } else if (fase === 'solto' && T - tFase > 8.2 && !A.narr) p.termina(true, 1100);
    forca += ((ap || fase === 'parou' ? 1 : 0) - forca) * Math.min(1, dt * (ap ? 3.2 : 5));

    // ---- vídeo: anda com o dedo, para sem ele
    const noVid = fase === 'aperta' && hp < VID + .1; if (noVid && ap) { if (v.paused && !v.ended) { v.playbackRate = RIT; const r = v.play(); r && r.catch && r.catch(() => {}); } } else if (!v.paused) v.pause();
    if (v.readyState >= 2 && v.currentTime > .02) vidOk = true;

    // ---- som em volta: vai sumindo
    const surdo = fase === 'solto' ? 0 : clamp(hp / 8, 0, 1) * forca; if (zona && Math.abs(surdo - volEm) > .06) { volEm = surdo; p.vol(zona, volZ * (1 - .85 * surdo)); }

    // ---- desenho
    const cans = clamp(hp / TOT, 0, 1), perto = suave((hp - .8) / VID), i = tocou, r = i >= 0 ? hp - RESP[i][0] : 9, sopro = fase === 'aperta' && i >= 0 ? Math.min(1, Math.max(0, r) / .45) * Math.exp(-Math.max(0, r - .45) * 1.3) * FOR[i] : 0;
    const ts = fase === 'solto' ? T - tFase : 0; troca = fase === 'solto' ? suave(ts / 1) : 0;
    cx.fillStyle = '#080706'; cx.fillRect(0, 0, p.W, p.H);
    let q = p.quadro(16, 9, mix(.55, .58, perto), .45, .42, 1);
    if (troca < 1) {
      const z = 1 + (parado ? 0 : .05 * suave(hp / TOT) + .012 * sopro), fx = .6 * q.w + q.x, fy = .75 * q.h + q.y; q = { x: fx - (fx - q.x) * z, y: Math.min(0, fy - (fy - q.y) * z), w: q.w * z, h: q.h * z };
      const kFim = vidOk ? suave((hp - VID + .15) / .3) : suave((hp - .4) / 1.6);
      if (kFim < 1) { cx.drawImage(ini, q.x, q.y, q.w, q.h); if (vidOk) cx.drawImage(v, q.x, q.y, q.w, q.h); }
      if (kFim > 0) { cx.globalAlpha = kFim; cx.drawImage(fim, q.x, q.y, q.w, q.h); if (!parado) { const esc = ap || fase === 'parou' ? 0 : 1; peca(bracos, q, 0, -sopro * q.h * .02 + (1 - forca) * q.h * .014 * esc); } cx.globalAlpha = 1; }
      areia(dt, (1 - .85 * cans) * (.35 + .65 * forca), q);
      // a cor sai; volta um pouco se o dedo solta
      const cinza = suave(cans * 1.1) * (.5 + .5 * forca) * .94; cx.globalCompositeOperation = 'saturation'; cx.globalAlpha = cinza; cx.fillStyle = '#777'; cx.fillRect(0, 0, p.W, p.H); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
      // a vista fecha
      const f = suave(cans * 1.15) * (.45 + .55 * forca), mx = q.x + .56 * q.w, my = Math.min(q.y + .56 * q.h, p.H * .42), R = Math.max(p.W, p.pe ? p.H * .62 : p.H), g = cx.createRadialGradient(mx, my, R * mix(.6, .2, f), mx, my, R * mix(1.1, .62, f)); g.addColorStop(0, 'rgba(6,5,5,0)'); g.addColorStop(1, `rgba(6,5,5,${(.86 * f).toFixed(3)})`); cx.fillStyle = g; cx.fillRect(0, 0, p.W, p.H);
    }
    if (troca > 0) {
      q = p.quadro(16, 9, .53, .42, .42, 1); cx.globalAlpha = troca; cx.drawImage(solta, q.x, q.y, q.w, q.h);
      if (!parado) { // só os braços tremem: vem, cresce, e ele não consegue parar logo
        const a = q.h * .0052 * suave((ts - .5) / .9) * (.55 + .45 * Math.sin(ts * 1.9)) * (1 - .55 * suave((ts - 4.5) / 3)), s = (n) => Math.sin(ts * 57 + n) * .6 + Math.sin(ts * 83 + n * 2.3) * .4;
        peca(maoE, q, s(0) * a, s(1.7) * a * .8); peca(maoD, q, s(3.1) * a * .9, s(4.4) * a);
      }
      const c = .9 * (1 - suave((ts - .3) / 2.6)); cx.globalCompositeOperation = 'saturation'; cx.globalAlpha = c * troca; cx.fillStyle = '#777'; cx.fillRect(0, 0, p.W, p.H); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
      p.luz(p.W / 2, p.H * .3, Math.max(p.W, p.H), '6,5,5', .5 * (1 - suave(ts / 2)));
    }
    p.pePreto(q);
  });
  function areia(dt, a, q) { if (a <= .03) return; cx.lineCap = 'round'; cx.lineWidth = 1.3; const h = p.pe ? Math.min(q.h, p.H * .66) : p.H; for (const g of gr) { g.x += g.v * dt * (parado ? .3 : 1); if (g.x > 1.05) { g.x = -.05; g.y = Math.random(); } const x = g.x * p.W, y = g.y * h; cx.strokeStyle = `rgba(238,212,168,${(g.a * a).toFixed(3)})`; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - g.c, y + g.c * .16); cx.stroke(); } }
  if (window.__CENA_DEBUG) window.__cv = () => ({ T: p.T, fase, hp, forca, seg, sozinho, vidOk, tocou, vt: v.currentTime, linha: el.querySelector('.cv-linha').textContent, dica: el.querySelector('.cv-dica').textContent });
}

// ---------------------------------------------------------------- 2 · "O vento na boca do gelo"
function cenaGelo(im, k, resolve) {
  const p = palco('gelo', k, resolve), { A, el, cx, parado } = p, foto = im[0], W0 = 1600, H0 = 900;
  // o lado do Kronk que leva o vento, em 1600 × 900
  const CONT = [[655, 84], [612, 175], [556, 225], [540, 320], [507, 385], [500, 500], [566, 560], [574, 690], [562, 780], [530, 848]];
  const borda = (y) => { if (y < 84 || y > 848) return null; for (let i = 1; i < CONT.length; i++) if (y <= CONT[i][1]) { const a = CONT[i - 1], b = CONT[i]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return null; };
  let vento = null, falou = false, rajou = false, q;
  if (A.ctx && A.on) A.loop('assets/audio/neve-loop.mp3', .0001, .02).then((h) => { vento = h; if (p.acabou) A.stop(h, .2); else p.vol(h, .55, .5); });
  p.aoSair = (viu) => { A.stop(vento, 1.6); if (!viu) A.stopNarr(); };
  p.ouve(window, 'keydown', (e) => { if (['Escape', 'ArrowRight', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat && p.T > .5) p.termina(false, 500); } }, true);
  const N = Math.round(clamp(p.W * p.H / 1300, 240, 420) * (parado ? .4 : 1)), nv = [], fa = [], vap = [];
  const nasce = (g, solto) => { g.x = solto ? Math.random() * W0 : -60 - Math.random() * 260; g.y = -160 + Math.random() * 1080; g.v = (560 + Math.random() * 620) * (parado ? .4 : 1); g.c = 14 + Math.random() * 34; g.a = .3 + Math.random() * .6; g.l = 1 + Math.random() * 2; g.th = Math.random(); g.q = Math.random() * 6.3; return g; };
  for (let i = 0; i < N; i++) nv.push(nasce({}, true));
  const X = (x) => q.x + x / W0 * q.w, Y = (y) => q.y + y / H0 * q.h;
  p.roda((dt) => {
    const T = p.T, rec = parado ? 1 : suave((T - 2.6) / 3.2), cobre = parado ? suave((T - 1) / 1.5) : suave((T - 3.4) / 2), rj = Math.max(0, T - 6), forte = rj <= 0 ? 0 : Math.min(1, rj / .8) * Math.exp(-Math.max(0, rj - .8) * .55), quente = suave((T - 5) / 2.5);
    if (!falou && T > 3) { falou = true; p.linha(k.linhas[0]); if (A.ctx && A.on) A.narrate(k.voz('D28')); }
    if (!rajou && T > 5.4) { rajou = true; if (A.ctx && A.on) A.sfx('rajada-corpo', .5); }
    if (vento && T > .6) vento.g.gain.value += ((.3 + .3 * (1 - cobre) + .25 * forte) - vento.g.gain.value) * Math.min(1, dt * 1.5);
    if (T > 12.4 && !A.narr) return p.termina(true, 1200);
    const zi = p.pe ? 1.75 : 1.9, z = mix(zi, 1, rec);
    q = p.quadro(16, 9, mix(p.pe ? .625 : .7, .51, rec), mix(.68, .5, rec), .42, z); cx.fillStyle = '#080706'; cx.fillRect(0, 0, p.W, p.H); cx.drawImage(foto, q.x, q.y, q.w, q.h);
    const u = q.w / W0;
    // o calor dele: fraco, na carne
    cx.globalCompositeOperation = 'lighter'; p.luz(X(672), Y(330), 330 * u, '255,112,44', quente * (.12 + .04 * Math.sin(T * 2.1)) * (1 + .5 * forte)); cx.globalCompositeOperation = 'source-over';
    // a neve
    const kv = 1 + .7 * forte; cx.lineCap = 'round';
    for (const g of nv) {
      const x1 = g.x; g.x += g.v * kv * dt; g.y += g.v * kv * .1 * dt; const y = g.y + Math.sin(T * 2 + g.q) * 5, b = borda(y), barra = b != null && g.th < cobre * 1.03;
      if (barra && x1 <= b && g.x >= b) { bate(b, y); nasce(g); continue; }
      if (barra && g.x > b && g.x < 1330) { nasce(g); continue; }                       // atrás dele não passa vento
      if (g.x > W0 + 60 || y > 930) { nasce(g); continue; }
      cx.lineWidth = Math.max(.9, g.l * Math.min(2, u * 1.25)); cx.strokeStyle = `rgba(240,247,255,${(g.a * (.75 + .25 * forte)).toFixed(3)})`; cx.beginPath(); cx.moveTo(X(g.x), Y(y)); cx.lineTo(X(g.x - g.c * kv), Y(y - g.c * .1)); cx.stroke();
    }
    for (let i = fa.length - 1; i >= 0; i--) { const s = fa[i]; s.t += dt; if (s.t > s.d) { fa.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 160 * dt; cx.fillStyle = `rgba(244,250,255,${(.85 * (1 - s.t / s.d)).toFixed(3)})`; cx.beginPath(); cx.arc(X(s.x), Y(s.y), Math.max(.7, s.r * u * 1.3), 0, 6.3); cx.fill(); }
    // a neve que vira vapor nele
    if (quente > .1 && vap.length < 26 && Math.random() < dt * 9 * quente) { const s = [[575, 225], [780, 215], [670, 95], [540, 330], [640, 240]][Math.floor(Math.random() * 5)]; vap.push({ x: s[0] + Math.random() * 40, y: s[1] + Math.random() * 20, t: 0, d: 2.2 + Math.random() * 1.4, r: 16 + Math.random() * 18 }); }
    for (let i = vap.length - 1; i >= 0; i--) { const s = vap[i]; s.t += dt; if (s.t > s.d) { vap.splice(i, 1); continue; } const f = s.t / s.d; s.x += (26 + 60 * forte) * dt; s.y -= 42 * dt; p.luz(X(s.x), Y(s.y), (s.r + 46 * f) * u, '236,242,248', .2 * Math.sin(Math.PI * f)); }
    p.pePreto(q);
  });
  function bate(x, y) { if (fa.length > 130) return; for (let i = 0; i < 2; i++) fa.push({ x, y, vx: -30 - Math.random() * 110, vy: (Math.random() < .55 ? -1 : 1) * (40 + Math.random() * 150), t: 0, d: .25 + Math.random() * .4, r: 1 + Math.random() * 1.7 }); }
  if (window.__CENA_DEBUG) window.__cv = () => ({ T: p.T, linha: el.querySelector('.cv-linha').textContent });
}
})();
