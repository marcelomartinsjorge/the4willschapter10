/* Cap. X · MODO DE TESTE (só com ?teste=1): a gaveta que leva direto a cada jogo. Salvamento à parte; nada vai para as estatísticas.
   ?teste=1&ir=g04 abre direto numa página. */
(() => {
'use strict';
const L = window.LIVRO;
// ==================================================================== A GAVETA
const J = [['b02', 'Jogo 1 · O Ronco'], ['b03', 'Cena viva · Kronk num soltar'], ['d04', 'Jogo da praça · com o Pakk'], ['e02', 'Jogo 2 · A Escada'], ['g04', 'Jogo 3 · Medo sem dono'], ['b01', 'b01 · o bicho morto'], ['c02a', 'c02a · o odre'], ['c03', 'c03 · o banquete'], ['c05', 'c05 · a noite'], ['d05b', 'd05b · correr ou lutar'], ['g02', 'g02 · os ossos'], ['h03', 'h03 · Nuuk'], ['h04', 'h04 · cena viva · o gelo']];
const q = new URLSearchParams(location.search), pg = (id) => L.paginas.find((p) => p.id === id);
if (window.__TESTE10) addEventListener('load', () => {
  const S = document.createElement('div'); S.id = 't10'; S.innerHTML = `<button id="t10b" type="button">teste</button><div id="t10m" hidden>${J.map(([i, n]) => `<button type="button" data-ir="${i}">${n}</button>`).join('')}</div>`; document.body.appendChild(S);
  const m = S.querySelector('#t10m'); S.querySelector('#t10b').onclick = () => { m.hidden = !m.hidden; };
  const ir = (id) => { m.hidden = true; if (!document.getElementById('cover').classList.contains('hide')) document.getElementById('cvGo').click();
    setTimeout(() => { const it = document.getElementById('intertitulo'); it && it.classList.contains('show') && it.click(); setTimeout(() => { const Z = window.__LIVRO, st = Z.st; if (id === 'd05b') st.f.plano = 'kronk'; delete st.feitos['mg:' + id]; delete st.feitos['cv:' + id]; const p = pg(id); if (p.escolha) delete st.escolhas[p.escolha.id]; if (p.minijogo) delete st.jogos[p.jogoId || p.minijogo]; Z.ir(id); }, 700); }, 300); };
  S.querySelectorAll('[data-ir]').forEach((b) => { b.onclick = () => (document.body.classList.contains('mg-on') ? location.assign('?teste=1&ir=' + b.dataset.ir) : ir(b.dataset.ir)); });
  const d = q.get('ir'); if (d && pg(d)) document.getElementById('cvGo').addEventListener('click', () => ir(d), { once: true });
});
})();
