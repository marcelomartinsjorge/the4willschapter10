/* ==========================================================================
   AS QUATRO VONTADES · CAPÍTULO X · KRONK, A BRASA (roteiro interativo)
   --------------------------------------------------------------------------
   Cada texto vem em par: T('português', 'english'). O inglês é o original;
   o português é a tradução e é a chave. Mudou um, mude o outro.
   O Kronk fala no infinitivo, de si na terceira pessoa, sem metáfora. As
   falas dele em CAPS; a barriga também, em âmbar (o parágrafo começa com §).
   A narração fica em caixa normal. Travessão só em fala.
   V('D01', T(...)) prende a dublagem ao parágrafo (só o Kronk, em inglês).
   C('descrição', fn): uma condição com nome. O nome vai para o MD do texto
   (o gerador lê as condições pelo nome; nunca escreva texto dentro de uma
   função solta, use se(C(...), T(...))).
   Linha do tempo: quinze sóis depois da Batalha das Goelas (Cap. VI) e do
   vale (Cap. IX), até a saída no Manto Branco.
   O que vem de antes: st.c5, st.c6, st.c9 (copiados de aqv_estado em inicio()).
   Toda leitura tem valor de reserva: o capítulo funciona sem os anteriores.
   ========================================================================== */
window.LIVRO_EN = window.LIVRO_EN || {};
const T = (pt, en) => { if (en != null) window.LIVRO_EN[pt] = en; return pt; };
const C = (d, f) => { f.d = d; return f; };
const se = (cond, t) => (t && typeof t === 'object' && !Array.isArray(t) ? Object.assign({}, t, { se: cond }) : { se: cond, t });
const Q = (quem, t) => ({ t, quem });
const V = (voz, t, cond) => ({ voz, t, se: cond });
const IMG = (n) => 'assets/images/' + n + '.jpg';
const VID = (n) => 'assets/video/' + n + '.mp4';

// ---------------------------------------------------------------- o que veio antes
const c5 = (st) => st.c5 || {};
const c6 = (st) => st.c6 || {};
const c9 = (st) => st.c9 || {};
const c1 = (st) => st.c1 || {};
const c1e = (st, k) => (c1(st).escolhas || {})[k] || null;   // Cap. I: promessa, adeusNuuk, sinal
// Gromm no Cap. I: ajudou (dicaGromm precisa|vaga) = vivo; viu e não ajudou = morreu; pulou a cena = morreu sem ele saber
const gromm = (st) => { const c = c1(st); if (!c.veio) return null; const d = c1e(st, 'dicaGromm'); if (d === 'precisa' || d === 'vaga') return 'vivo-' + d; return c.viuGromm ? 'morto' : 'morto-sem-ver'; };
const esc6 = (st, k) => (c6(st).escolhas || {})[k] || c6(st)[k] || null;
const esc9 = (st, k) => (c9(st).escolhas || {})[k] || null;
const tukkVivo = (st) => (c6(st).velho ? c6(st).velho === 'tukk' : ['inteiro', 'sem_braco'].includes(c5(st).tukk));
const disseNome = (st) => !!c9(st).disseNome;
const sabe = (st) => c9(st).kronkSabe || 'nada';
const acesa = (st) => esc9(st, 'caminho') === 'acesa';
const ikkCarregada = (st) => { const a = c6(st).afetos; return !a || a.ikk == null || a.ikk >= 1; };   // o IX: com a Ikk perto, ele a levou nas costas desde o vale
const polo6 = (st) => { const a = c6(st).acredita; return a == null ? 'neutro' : a >= 2 ? 'sim' : a <= -2 ? 'naosabe' : 'neutro'; };
const p11 = (st) => ((c6(st).respostas || {}).p11) || null;
const p21 = (st) => ((c6(st).respostas || {}).p21) || null;
const narizVI = (st, id) => (c6(st).nariz || []).includes(id);
const prometeu = (st, v) => c6(st).promessaGup === v;
// ---------------------------------------------------------------- atalhos
const af = (st, k) => (st.af && st.af[k]) || 0;
const faixaIkk = (st) => (af(st, 'ikk') >= 4 ? 'perto' : af(st, 'ikk') >= 1 ? 'amiga' : 'fria');
const perto = C('Ikk: perto (afeto 4+)', (st) => faixaIkk(st) === 'perto');
const amiga = C('Ikk: amiga (afeto 1 a 3)', (st) => faixaIkk(st) === 'amiga');
const fria = C('Ikk: fria (afeto 0 ou menos)', (st) => faixaIkk(st) === 'fria');
const naoPerto = C('Ikk: amiga ou fria', (st) => faixaIkk(st) !== 'perto');
const ikkAlto = C('afeto da Ikk 2+ (depois da escolha)', (st) => af(st, 'ikk') >= 2);
const ikkBaixo = C('afeto da Ikk abaixo de 2', (st) => af(st, 'ikk') < 2);
const maiorSim = C('disse que é o Maior', (st) => st.f.maior === 'sim');
const maiorNao = C('disse que é só Kronk, ou que não sabe', (st) => st.f.maior !== 'sim');
const lider = C('Kronk se disse líder (c04)', (st) => st.f.lider === 'kronk');
const apoio = C('Kronk apoiou o velho (c04)', (st) => st.f.lider !== 'kronk');
const planoVelho = C('concordou com o plano dos cem passos', (st) => st.f.plano !== 'kronk');
const planoKronk = C('discordou do plano dos cem passos', (st) => st.f.plano === 'kronk');
const morreu = C('alguém morreu na praça', (st) => !!(st.f.mortos && st.f.mortos.length));
const pakkVivo = C('o Pakk está vivo (os Grakh correram no tempo do velho)', (st) => !(st.f.mortos || []).includes('Pakk'));
const ninguemMorreu = C('ninguém morreu na praça', (st) => !(st.f.mortos && st.f.mortos.length));
const correuTarde = C('o Kronk mandou correr na praça, tarde', (st) => st.escolhas.ordem === 'correr');
const segurou = C('o Kronk mandou lutar na praça: os velhos seguraram o bronze', (st) => st.escolhas.ordem === 'lutar');
const bebeu2 = C('bebeu três goles (ressaca)', (st) => (st.f.bebeu || 0) >= 2);
const viaLuz = C('no IX, o velho foi ao norte aceso', acesa);
const semLuz = C('no IX, o velho apagou (ou sem o IX)', (st) => !acesa(st));
const fome = (st) => st.fome || 0;
const alta = (st) => !!window.fomeAlta && window.fomeAlta(st);

// os avisos, no nariz do Kronk (D23, igual ao Cap. VI): o cheiro de quem lembra chega perto, vai pra longe, ou fica guardado.
// O velho da luz é o cheiro de Laje: o nome que o nariz deu a ele em a02.
const NOMES_AV = { ikk: 'Ikk', gup: 'Gup', velho: '{VELHO}', ah: 'Laje', pakk: 'Pakk' };
const avC = (k, d) => {
  if (k === 'bando') return T('Bando guardar o cheiro disso.', 'Band keep the smell of this.');
  const n = NOMES_AV[k], en = k === 'ah' ? 'Slab' : n;
  return d > 0 ? T('Cheiro de ' + n + ' chegar perto.', en + ' smell come close.')
    : d < 0 ? T('Cheiro de ' + n + ' ir pra longe.', en + ' smell go far.')
      : T(n + ' guardar o cheiro disso.', en + ' keep the smell of this.');
};
const afDe = (o, st) => (typeof o.af === 'function' ? o.af(st) : o.af) || {};
const avDe = (k) => (st, o) => avC(k, o ? (afDe(o, st)[k] || 0) : 0);
const AV = { ikk: avDe('ikk'), gup: avDe('gup'), velho: avDe('velho'), ah: avDe('ah'), bando: avDe('bando') };

// as palavras que o MD do texto precisa resolver
const AH = T('o velho da luz', 'the old one of light');
const AH_ = T('O velho da luz', 'The old one of light');

window.LIVRO_UI = {
  pt: {
    parte: 'Parte', cheirar: 'Cheirar', prox: 'Próxima', fim: 'Encerrar o capítulo', voltar: '← Voltar', continuar: 'Continuar', cvSegura: 'Segure.', cvSolta: 'Solte.', oque: 'O que Kronk faz?', escolheu: 'Você escolheu:', silencio: 'não dizer nada', silencioR: 'Silêncio', momento: 'Momento de jogo',
    comer: 'Comer', comerDica: 'Segure para comer.', olhar: 'Olhar', olharDica: 'Segure. Olhe até parar.', acabar: 'Acabar',
    narizT: 'O que o nariz guardar', narizSub: 'O nariz do Kronk', narizNovo: 'O nariz guardar', narizVazio: 'Nada ainda.',
    mg: { chiado: 'O Ronco', escada: 'A Escada', medo: 'Medo sem dono' },
    verbo: { faro: 'Faro', quieto: 'Quieto', olhar: 'Olhar', forca: 'Força', guerra: 'Guerra' },
    verboDe: { chiado: 'faro', escada: 'guerra', medo: 'faro' },
    gesto: { escada: 'O bronze não sua' },
    gestoSub: { escada: 'três passos e um silêncio · bata no silêncio' },
    teclaSeg: 'ou segure espaço', comecar: 'Toque para começar',
    coverEye: 'As Quatro Vontades · Livro I · Capítulo X', coverLede: 'Ele voltou de onde ninguém volta, com um bando de crias, uma arqueira ferida e um velho que brilha. Debaixo da terra, o escuro tem som.', coverGo: 'Seguir o bando', coverCont: 'Continuar de onde parei', coverRestart: 'Começar do início', coverHint: 'Use fones para uma experiência melhor. Leia com atenção, no seu tempo. Avance deslizando a tela ou com as teclas →, Espaço ou Enter.', coverHintT: 'Use fones para uma experiência melhor. Leia com atenção, no seu tempo. Avance deslizando a tela.', rotSom: 'Som', rotReset: 'Recomeçar o capítulo', rotFechar: 'Fechar', rotNariz: 'O nariz do Kronk',
    confirm: 'Recomeçar o capítulo? Suas escolhas serão apagadas.', capN: 'Capítulo X', fimCap: 'Fim do Capítulo X', ficou: 'O que ficou na neve', suas: 'O que você escolheu', reler: 'Reler e escolher diferente', mesmo: (p) => `${p}% dos leitores fizeram o mesmo`,
    pontos: 'Pontuação do capítulo', jornada: 'Jornada (Capítulos I a X)', posicao: (p, n) => `${p}º de ${n} leitores`, semCap1: 'Jogue os capítulos anteriores neste navegador para somar a jornada.',
    pts: { chiado: 'O Ronco', escada: 'A Escada', medo: 'Medo sem dono', antes: 'Capítulos I a IX' },
    bt: { esq: '◀', dir: '▶', atacar: 'ATACAR', esquivar: 'ESQUIVAR', girar: 'Gire o celular para lutar melhor.', levantar: 'Ninguém segurar Kronk. Kronk levantar.', segue: 'Toque para seguir' },
  },
  en: {
    parte: 'Part', cheirar: 'Smell', prox: 'Next', fim: 'Close the chapter', voltar: '← Back', continuar: 'Continue', cvSegura: 'Hold.', cvSolta: 'Let go.', oque: 'What does Kronk do?', escolheu: 'You chose:', silencio: 'say nothing', silencioR: 'Silence', momento: 'Moment of play',
    comer: 'Eat', comerDica: 'Hold to eat.', olhar: 'Look', olharDica: 'Hold. Look until it stops.', acabar: 'Finish it',
    narizT: 'What the nose keep', narizSub: 'Kronk’s nose', narizNovo: 'The nose keep', narizVazio: 'Nothing yet.',
    mg: { chiado: 'The Rumble', escada: 'The Stairs', medo: 'Fear with no owner' },
    verbo: { faro: 'Smell', quieto: 'Still', olhar: 'Look', forca: 'Strength', guerra: 'War' },
    verboDe: { chiado: 'faro', escada: 'guerra', medo: 'faro' },
    gesto: { escada: 'Bronze does not sweat' },
    gestoSub: { escada: 'three steps and a silence · strike in the silence' },
    teclaSeg: 'or hold space', comecar: 'Tap to begin',
    coverEye: 'The Four Wills · Book I · Chapter X', coverLede: 'He came back from where no one comes back, with a band of cubs, a wounded archer and an old man who glows. Under the earth, the dark has a sound.', coverGo: 'Follow the band', coverCont: 'Continue where I left off', coverRestart: 'Start from the beginning', coverHint: 'Wear headphones for a better experience. Read closely, at your own pace. Move on by swiping, or with the →, Space or Enter keys.', coverHintT: 'Wear headphones for a better experience. Read closely, at your own pace. Swipe to move on.', rotSom: 'Sound', rotReset: 'Restart the chapter', rotFechar: 'Close', rotNariz: 'Kronk’s nose',
    confirm: 'Restart the chapter? Your choices will be erased.', capN: 'Chapter X', fimCap: 'End of Chapter X', ficou: 'What the snow kept', suas: 'What you chose', reler: 'Read again and choose differently', mesmo: (p) => `${p}% of readers did the same`,
    pontos: 'Chapter score', jornada: 'Journey (Chapters I to X)', posicao: (p, n) => `#${p} of ${n} readers`, semCap1: 'Play the earlier chapters in this browser to add up the journey.',
    pts: { chiado: 'The Rumble', escada: 'The Stairs', medo: 'Fear with no owner', antes: 'Chapters I to IX' },
    bt: { esq: '◀', dir: '▶', atacar: 'STRIKE', esquivar: 'DODGE', girar: 'Turn your phone to fight better.', levantar: 'Nobody hold Kronk. Kronk get up.', segue: 'Tap to go on' },
  },
};

window.LIVRO = {
  id: 'cap10',
  chaveEstado: 'cap10',
  titulo: 'Kronk',
  subtitulo: 'A Brasa',
  subtituloEn: 'The Ember',
  intertitulo: T('Quinze sóis depois de a Boca Seca beber dois mil. A última noite em cima da terra.', 'Fifteen suns after the Dry Mouth drank two thousand. The last night above the ground.'),
  tituloPag: 'Kronk, a Brasa · As Quatro Vontades',
  tituloPagEn: 'Kronk, the Ember · The Four Wills',
  capa: IMG('capa'),
  // quem fala: nome e rosto. O velho da luz só tem nome se disse o nome no Cap. IX.
  falante: (id, st) => ({
    ikk: { nome: 'Ikk', rosto: 'ikk' }, gup: { nome: 'Gup', rosto: 'gup' }, pakk: { nome: 'Pakk', rosto: null },
    velho: tukkVivo(st) ? { nome: 'Tukk', rosto: 'tukk' } : { nome: 'Rruk', rosto: 'rruk' },
    nuuk: { nome: 'Nuuk', rosto: 'nuuk' },
    ah: { nome: disseNome(st) ? 'Aheryn' : (window.LIVRO_LANG === 'en' ? 'Old one of light' : 'Velho da luz'), rosto: 'aheryn' },
  }[id] || null),
  proximo: { titulo: 'Capítulo XI', tituloEn: 'Chapter XI', url: 'https://marcelomartinsjorge.github.io/the4willschapter11/' },

  // ---------------------------------------------------------------- o que vem dos capítulos anteriores, com reserva
  inicio: (st) => {
    let a = {}; try { a = JSON.parse(localStorage.getItem('aqv_estado') || '{}') || {}; } catch (e) {}
    const k1 = a.cap1 || {}, k5 = a.cap5 || {}, k6 = a.cap6 || {}, k9 = a.cap9 || {};
    st.c1 = { veio: !!a.cap1, viuGromm: !!k1.viuGromm, aug: k1.aug || 0, escolhas: k1.escolhas || {} };
    st.c5 = { veio: !!a.cap5, tukk: k5.tukk || 'morto', hessaFaixa: k5.hessaFaixa || 'neutra', estalou: !!k5.estalou };
    st.c6 = Object.assign({ veio: !!a.cap6 }, k6);
    st.c9 = Object.assign({ veio: !!a.cap9 }, k9);
    const a6 = k6.afetos || {};
    const lim = (v, lo, hi, d) => (v == null ? d : Math.max(lo, Math.min(hi, v)));
    st.af = { ikk: lim(a6.ikk, -1, 3, 1), gup: lim(a6.gup, 0, 2, 1), velho: lim(a6.velho, -1, 2, 0), ah: 0, pakk: 0, lider: 0 };
    // o nariz começa com o que o jogador guardou no Cap. VI: os que voltam acendem em ouro
    st.nariz = (k6.nariz || []).filter((id) => window.LIVRO.nariz[id]);
    st.f.bebeu = 0; st.f.mortos = [];
  },

  // ---------------------------------------------------------------- as zonas de som (o que falta vira vento ou fogo baixo)
  zonas: {
    fome: { src: 'assets/audio/acampamento-fome-loop.mp3', volume: .45, reserva: 'vento' },
    deserto: { src: 'assets/audio/dunas-loop.mp3', volume: .45, reserva: 'vento' },
    chiado: { src: 'assets/audio/ronco-arena-loop.mp3', volume: .5, reserva: 'vento' },
    fogo: { src: 'assets/audio/fogo-loop.mp3', volume: .45, reserva: 'fogo' },
    longe: { src: 'assets/audio/fogo-longe-loop.mp3', volume: .4, reserva: 'fogo' },
    festa: { src: 'assets/audio/festa-loop.mp3', volume: .45, reserva: 'fogo' },
    banquete: { src: 'assets/audio/banquete-tema-loop.mp3', volume: .5, reserva: 'fogo' },   // festa + tema do Kronk
    noite: { src: 'assets/audio/noite-fria-loop.mp3', volume: .4, reserva: 'fogo' },
    marcha: { src: 'assets/audio/marcha-zumbido-loop.mp3', volume: .45, reserva: 'vento' },
    floresta: { src: 'assets/audio/floresta-morta-loop.mp3', volume: .45, reserva: 'vento' },
    cidade: { src: 'assets/audio/cidade-zumbido-loop.mp3', volume: .5, reserva: 'vento' },
    escada: { src: 'assets/audio/escada-loop.mp3', volume: .45, reserva: 'vento' },
    galerias: { src: 'assets/audio/galerias-loop.mp3', volume: .45, reserva: 'vento' },
    sono: { src: 'assets/audio/galerias-noite-loop.mp3', volume: .4, reserva: 'vento' },
    ossuario: { src: 'assets/audio/ossuario-loop.mp3', volume: .35, reserva: 'vento' },
    medo: { src: 'assets/audio/medo-escuro-loop.mp3', volume: .45, reserva: 'vento' },
    medoAlto: { src: 'assets/audio/medo-escuro-alto-loop.mp3', volume: .5, reserva: 'vento' },   // o jogo do Medo troca para este quando o medo do bando passa da metade
    neve: { src: 'assets/audio/neve-loop.mp3', volume: .5, reserva: 'vento' },
    neveTema: { src: 'assets/audio/neve-tema-loop.mp3', volume: .5, reserva: 'vento' },   // vento + o tema, baixo (o fim)
  },

  // ---------------------------------------------------------------- O NARIZ: o que o nariz guardar
  // Os nomes que já existem no Cap. VI não mudam (regra 11). Os novos são os que o VI não tem.
  nariz: {
    laje: { rosto: 'aheryn', nome: T('cheiro de Laje', 'Slab smell'), linha: T('Fruta de cacto passada, seiva, graxa cinza. E homem. Homem velho.', 'Cactus fruit gone bad, tree sap, grey grease. And man. Old man.') },
    carcaca: { nome: T('cheiro de carne de três sol', 'three-sun-meat smell'), linha: T('Carne. Velha. Mosca.', 'Meat. Old. Flies.') },
    chiado: { nome: T('cheiro de Ronco', 'Rumble smell'), linha: T('Couro molhado embaixo da areia. Dente. Morto na boca.', 'Wet hide under the sand. Teeth. Dead thing in the mouth.') },
    ikk: { rosto: 'ikk', nome: T('cheiro de Ikk', 'Ikk smell'), linha: T('Resina e corda. Perto, outro cheiro embaixo. Kronk num conhecer.', 'Resin and string. Close, another smell under it. Kronk not know it.') },
    hessa: { nome: T('cheiro de mão que dar', 'giving-hand smell'), linha: T('Cinza e osso. Mão pôr carne na boca de Kronk.', 'Ash and bone. Hand put meat in Kronk mouth.') },
    'mao-kronk': { nome: T('cheiro de mão que dar', 'giving-hand smell'), linha: T('Gordura e areia. Mão pôr carne na boca dos pequeno.', 'Fat and sand. Hand put meat in mouth of small ones.') },
    'agua-podre': { nome: T('cheiro de água podre', 'rotten-water smell'), linha: T('Água parada. Bicho morto dentro. Sol em cima.', 'Still water. Dead beast inside. Sun on top.') },
    bronze: { nome: T('cheiro de bronze', 'bronze smell'), linha: T('Nada. Bronze num cheirar. Kronk num gostar.', 'Nothing. Bronze not smell. Kronk not like it.') },
    casca: { nome: T('cheiro de bicho de casca', 'shell-beast smell'), linha: T('Pedra molhada. Casca. Carne branca, ruim.', 'Wet stone. Shell. White meat, bad.') },
    'pedra-gente': { nome: T('cheiro de gente de pedra', 'stone-people smell'), linha: T('Pedra nova. Suor que Kronk num conhecer. E suor frio, muito.', 'New stone. Sweat Kronk not know. And cold sweat, much.') },
    'dorgh-noite': { rosto: 'dorgh', nome: T('cheiro de Dorgh falar de noite', 'Dorgh-talk-at-night smell'), linha: T('Suor frio, quando boca dizer uma coisa.', 'Cold sweat, when mouth say one thing.') },
    'quase-assobio': { nome: T('som de Assobio sem cheiro', 'Whistle sound with no smell'), linha: T('Ouvido ouvir Assobio. Nariz num achar Assobio. Ouvido mentir.', 'Ear hear Whistle. Nose not find Whistle. Ear lie.') },
    assobio: { nome: T('cheiro de Assobio', 'Whistle smell'), linha: T('Ferro, cavalo, óleo de lâmina. E uma coisa que num nascer na areia. Onde ir, Grakh cair.', 'Iron, horse, blade oil. And something that not grow in sand. Where it go, Grakh fall.') },
    'kronk-pequeno': { rosto: 'gup', nome: T('cheiro de Kronk pequeno', 'small-Kronk smell'), linha: T('Igual Kronk. Pequeno. Leite por cima.', 'Same as Kronk. Small. Milk on top.') },
    aug: { rosto: 'nuuk', nome: T('cheiro de gente grande', 'big-folk smell'), linha: T('Peixe velho. Gordura. Pedra molhada. E embaixo, Grakh. Velho.', 'Old fish. Fat. Wet stone. And underneath, Grakh. Old.') },
    gelo: { nome: T('cheiro de gelo', 'ice smell'), linha: T('Frio que cheirar. Água que num molhar. Nada embaixo.', 'Cold that smell. Water that not wet. Nothing under.') },
  },

  // ---------------------------------------------------------------- os jogos (jogos10.js e batalha10.js)
  chiado: {
    img: IMG('ronco-arena'),
    t: {
      regra1: T('Perto da pedra de Ikk, areia rasa. Ronco subir ali, Ronco num conseguir voltar pra baixo.', 'Near Ikk rock, sand is shallow. Rumble come up there, Rumble cannot go back down.'),
      regra2: T('Ronco só subir na areia rasa se correr. Correr, só de longe.', 'Rumble only come up in shallow sand if it run. It run only from far.'),
      regra3: T('Bater a maça no chão chamar Ronco. O nariz dizer onde ele estar.', 'Mace on the ground call the Rumble. The nose say where it is.'),
      cheirar: T('Cheirar', 'Smell'), cheirarS: T('num fazer barulho', 'make no noise'), bater: T('Bater', 'Pound'), baterS: T('chamar Ronco', 'call the Rumble'), pedra: T('Pedra', 'Stone'),
      t1: T('Toque na areia do lado pra andar. Ir pra areia rasa.', 'Tap the sand beside you to walk. Go to the shallow sand.'),
      t2: T('Agora cheirar. O vento empurrar o cheiro uma casa.', 'Now smell. The wind push the smell one square.'),
      t3: T('Longe: bater. Perto: jogar pedra pra ele ir embora.', 'Far: pound. Near: throw a stone so it go away.'),
      sair: T('Areia afundar debaixo de Kronk. Sair!', 'Sand sink under Kronk. Move!'),
      cheiro: T('Cheiro ali. Vento empurrar uma casa.', 'Smell there. Wind push it one square.'), some: T('Vento levar o cheiro pra fora. Ronco na beira.', 'Wind carry the smell away. Rumble at the edge.'),
      vem: T('Ronco correr!', 'Rumble run!'), lento: T('Ronco perto demais. Vir devagar e parar na beira.', 'Rumble too close. It come slow and stop at the edge.'), lentoIkk: T('Ikk gritar: — Longe! Chamar de longe!', 'Ikk shout: — Far! Call from far!'),
      colado: T('Ronco já estar colado em Kronk. Dente sair da areia. Cheirar antes de chamar.', 'Rumble already right beside Kronk. Teeth come out of the sand. Smell before calling.'),
      fundo: T('Dente fechar no nada. Areia funda: Ronco descer.', 'Teeth close on nothing. Deep sand: Rumble go down.'), morde: T('Kronk ficar parado. Dente fechar na perna.', 'Kronk stay still. Teeth close on the leg.'),
      ouviu: T('Ronco ouvir o pé de Kronk.', 'Rumble hear Kronk foot.'), firme: T('Pedra embaixo. Aqui o pé num afundar.', 'Stone under. Here the foot not sink.'),
      pedraOuviu: T('Ronco ir ver a pedra.', 'Rumble go see the stone.'), pedraNada: T('Pedra cair longe do Ronco. Ronco num ouvir.', 'Stone fall far from the Rumble. Rumble not hear.'), pedraOnde: T('Jogar onde?', 'Throw where?'), semPedra: T('Pedra acabar. Esperar o Ronco andar.', 'No more stone. Wait for the Rumble to move.'),
      preso1: T('Ronco subir na areia rasa. Num conseguir descer. Flecha de Ikk entrar.', 'Rumble come up in the shallow sand. Cannot go down. Ikk arrow go in.'),
      volta: T('Ronco se bater. Quebrar a areia. Fugir. Ali agora ser fundo.', 'Rumble thrash. Break the sand. Get away. That place is deep now.'), vento2: T('O vento virar.', 'The wind turn.'),
      preso2: T('Ronco subir na areia rasa. Cansado. Num conseguir descer.', 'Rumble come up in the shallow sand. Tired. Cannot go down.'), pegar: T('Ir pra cima dele', 'Go at it'),
      cai: T('Kronk cair. Ikk gritar.', 'Kronk fall. Ikk shout.'), lev: T('Ninguém segurar Kronk. Kronk levantar.', 'Nobody hold Kronk. Kronk get up.'), levB: T('Levantar', 'Get up'), seguir: T('Seguir', 'Go on'),
      st: T('dente', 'bite'), vento: T('vento', 'wind'),
    },
  },
  // o jogo da praça (praca10.js, na d04): textos de tutorial, fora da voz do Kronk
  praca: {
    t: {
      r1: T('O velho atravessa na frente, com a luz apagada. Um barulho na hora errada assusta o velho. A luz acende, e os bronzes viram para ela.', 'The old one crosses ahead, his light out. A noise at the wrong moment startles him. The light comes back, and the bronze turns toward it.'),
      r2: T('Toque para dar um passo. Pise junto com a marcha do bronze. No silêncio, fique parado.', 'Tap to take a step. Step along with the bronze march. In the silence, stand still.'),
      r2pc: T('Clique ou aperte Espaço para dar um passo. Pise junto com a marcha do bronze. No silêncio, fique parado.', 'Click or press Space to take a step. Step along with the bronze march. In the silence, stand still.'),
      comecar: T('Começar', 'Start'),
      ruidoK: T('Kronk pisou no silêncio. A luz do velho acendeu.', 'Kronk stepped in the silence. The old one’s light came on.'),
      ruidoP: T('Um passo no silêncio. Foi o do Pakk.', 'A step in the silence. It was Pakk’s.'),
      ruidoP2: T('O Pakk repete cada passo de Kronk, um passo depois. Pare antes.', 'Pakk repeats every step Kronk takes, one step later. Stop sooner.'),
      para: T('O Pakk parou para olhar os bronzes. Espere por ele.', 'Pakk stopped to look at the bronze. Wait for him.'),
    },
  },
  escada: {
    img: IMG('escada-plate'),
    // o que ele grita (assets/audio/batalha/voz-<id>.mp3). Fala sem arquivo não toca nem aparece.
    vozes: [
      { id: 'bronze-quebrar', quando: 'mata', t: T('BRONZE QUEBRAR.', 'BRONZE BREAK.') },
      { id: 'num-sangrar', quando: 'mata', se: (st, x) => x.mortos >= 2, t: T('BRONZE NUM SANGRAR. BRONZE CAIR.', 'BRONZE NOT BLEED. BRONZE FALL.') },
      { id: 'vazio', quando: 'mata', t: T('DENTRO DO BRONZE, NADA.', 'INSIDE BRONZE, NOTHING.') },
      { id: 'maior-de-novo', quando: 'mata', se: (st) => st.escolhas.maior === 'sim', t: T('KRONK SER O MAIOR.', 'KRONK BE THE BIGGEST.') },
      { id: 'so-kronk', quando: 'mata', se: (st) => st.escolhas.maior === 'nao', t: T('SÓ KRONK. CHEGAR.', 'ONLY KRONK. ENOUGH.') },
      { id: 'tres-kronk', quando: 'joelho', t: T('UM. DOIS. TRÊS. KRONK.', 'ONE. TWO. THREE. KRONK.') },
      { id: 'ninguem-descer', quando: 'comeco', t: T('NINGUÉM DESCER.', 'NOBODY GO DOWN.') },
      { id: 'mais-bronze', quando: 'leva', t: T('MAIS BRONZE?', 'MORE BRONZE?') },
      { id: 'morrer-uma-vez', quando: 'levanta', t: T('KRONK MORRER UMA VEZ. NUM GOSTAR.', 'KRONK DIE ONCE. NOT LIKE.') },
    ],
    legendas: {
      nariz: T('Bronze num suar. Nariz num servir.', 'Bronze not sweat. Nose no use.'),
      compasso: T('Um, dois, três. Silêncio.', 'One, two, three. Silence.'),
      silencio: T('Pesado no silêncio quebra o joelho.', 'Heavy in the silence break the knee.'),
      faisca: T('Bronze num sentir.', 'Bronze not feel.'),
      olho: T('Silêncio virar passo. Bronze bater.', 'Silence become step. Bronze strike.'),
      joelho: T('Bronze ajoelhar. Golpe leve empurrar. Pesado no silêncio acabar.', 'Bronze kneel. Light blow push it. Heavy in the silence finish it.'),
      empurrou: T('Bronze cair em cima de bronze. Joelho do outro quebrar.', 'Bronze fall on bronze. The other one’s knee break.'),
      manca: T('Perna doer. Dente do Ronco. Kronk pular curto.', 'Leg hurt. Rumble teeth. Kronk jump short.'),
      cai: T('Bronze cair em pedaço.', 'Bronze fall in pieces.'),
      junto: T('Passo deles ser um só.', 'Their step be one.'),
      longe: T('Longe, mais passo. Muito.', 'Far, more steps. Many.'),
      ar: T('Ar acabar. Kronk respirar.', 'Air finish. Kronk breathe.'),
    },
    // o cartão de controles, antes da luta (só como jogar)
    controles: {
      titulo: T('Como lutar', 'How to fight'),
      linhas: [
        [T('Andar', 'Walk'), T('◀ ▶ · ou A / D', '◀ ▶ · or A / D')],
        [T('Golpe', 'Strike'), T('toque em ATACAR · ou J / clique', 'tap STRIKE · or J / click')],
        [T('Golpe pesado', 'Heavy blow'), T('segure ATACAR e solte', 'hold STRIKE, then release')],
        [T('Esquivar', 'Dodge'), T('ESQUIVAR · ou Espaço / botão direito', 'DODGE · or Space / right click')],
      ],
      dica: T('Bronze anda em três passos e um silêncio. Solte o pesado no silêncio.', 'Bronze walks three steps and a silence. Release the heavy blow in the silence.'),
      lutar: T('Lutar', 'Fight'),
    },
  },
  medo: {
    img: IMG('medo-tabuleiro'),
    t: {
      assobio: T('Assobio. Lá.', 'Whistle. There.'),
      compasso: T('Passo de bronze.', 'Bronze step.'),
      mae: T('Mãe chamar.', 'Mother call.'),
      gup: T('Choro de Gup.', 'Gup crying.'),
      bronze: T('NUM TER BRONZE. NARIZ DIZER.', 'NO BRONZE. NOSE SAY.'),
      aqui: T('KRONK AQUI.', 'KRONK HERE.'),
      juntar: T('Juntar o bando', 'Gather the band'),
      expl1: T('— Não adianta bater, Kronk. O que os move é um medo que entrou neles. Segure, e eu tiro.', '— Hitting them is no use, Kronk. What moves them is a fear that got into them. Hold them, and I will draw it out.'),
      expl2: T('— Ele come medo. Quanto mais as crias tiverem medo, mais forte ele fica. Fique perto delas quando puder. De você elas não têm medo.', '— It feeds on fear. The more afraid the cubs are, the stronger it gets. Stay close to them when you can. They are not afraid of you.'),
      seguir: T('Seguir', 'Go on'),
      comecar: T('Começar', 'Start'),
      r1: T('No escuro, a pedra jogar o som longe dela. Som de um lado: pedra do lado contrário.', 'In the dark, the stone throw the sound far from itself. Sound on one side: stone on the opposite side.'),
      r2: T('Toque num lado. Cheirar, ou agarrar.', 'Tap a side. Smell, or grab.'), r3: T('Cada vez que Kronk demorar, o medo do bando crescer. Medo ser comida da pedra.', 'Every time Kronk is slow, the band’s fear grow. Fear is food for the stone.'),
      cheirar: T('Cheirar', 'Smell'), agarrar: T('Agarrar', 'Grab'), medo: T('Medo do bando', 'The band’s fear'), escolhe: T('Toque num lado.', 'Tap a side.'),
      pedra: T('Pedra', 'Stone'), perto: T('Suor frio perto', 'Cold sweat near'), nada: T('Nada', 'Nothing'), gupC: T('Gup', 'Gup'),
      achou: T('Suor frio e pedra. Aqui.', 'Cold sweat and stone. Here.'), achouAnda: T('Suor frio e pedra. Andar pro lado da seta.', 'Cold sweat and stone. It walk the way of the arrow.'), pertoL: T('Suor frio, fraco. Pedra num lado colado nesse.', 'Cold sweat, weak. Stone on a side touching this one.'), nadaL: T('Nada. Nem do lado.', 'Nothing. Not even beside it.'), gupL: T('Gup. Gup num estar onde o choro estar.', 'Gup. Gup not where the crying is.'),
      somMente: T('Som aqui. Suor frio, nenhum. Som mentir.', 'Sound here. Cold sweat, none. Sound lie.'),
      vazio: T('Mão de Kronk fechar no escuro. O bando ficar sozinho. Medo crescer.', 'Kronk hand close on the dark. The band stay alone. Fear grow.'), segura: T('Segure. O velho tirar o medo de dentro.', 'Hold. The old one take the fear out.'), escapou: T('Pedra escapar da mão de Kronk.', 'Stone slip out of Kronk hand.'),
      saiu: T('Cria correr pro som.', 'Cub run to the sound.'), junta: T('Cria encostar em Kronk. Medo baixar.', 'Cubs press against Kronk. Fear go down.'),
      anda: T('Essa pedra andar. Um lado de cada vez, em volta do bando.', 'This stone walk. One side at a time, around the band.'), duas: T('Duas pedra. O velho ouvir passo de bronze e num ouvir Kronk. Juntar o bando primeiro.', 'Two stones. The old one hear bronze steps and not hear Kronk. Gather the band first.'),
      gupF: T('Gup sair do bando. Achar Gup. Achar a pedra.', 'Gup leave the band. Find Gup. Find the stone.'), velho: T('O velho tremer. Luz num sair. Juntar o bando.', 'The old one shake. No light come. Gather the band.'),
      gupVe: T('Gup apontar c’o nariz.', 'Gup point with his nose.'), ikkVe: T('Ikk ver no escuro. Mostrar pra onde a pedra andar.', 'Ikk see in the dark. Show which way the stone walk.'), foge: T('A outra pedra correr pro escuro.', 'The other stone run into the dark.'),
      cheio: T('Medo encher o escuro. As cria correr pra todo lado.', 'Fear fill the dark. The cubs run everywhere.'), esvazia: T('O medo sair igual ar.', 'The fear come out like air.'),
      sangue: T('Sangue de Kronk no ar. As cria já ter medo.', 'Kronk blood in the air. The cubs already afraid.'),
    },
  },

  paginas: [
    // ===================================================== PARTE I · A BARRIGA
    { id: 'i1', parte: T('Parte I', 'Part I'), zona: 'fome', fundo: { img: IMG('cartao-1'), dim: .6 },
      cartao: { num: T('Parte I', 'Part I'), nome: T('A Barriga', 'The Belly'), epigrafe: T('— Quem caçar com fome, caçar mal.', '— Who hunt hungry, hunt bad.'), fonte: T('dito dos velhos da Pira', 'saying of the Pyre’s old ones') } },

    { id: 'a01', zona: 'fome', fundo: { img: IMG('a01-acampamento'), dim: .42, lado: 'dir' }, capitular: true,
      aoEntrar: (st) => { st.f.fomeOn = true; st.fome = 72; },
      sons: [{ fn: (A) => A.ronco(.9), p: 0 }],
      texto: [
        T('§GRRUM.', '§GRRUM.'),
        V('D01', T('Barriga falar. Barriga num parar de falar desde o vale. Kronk contar c’os dedo: uma mão, duas mão, três mão de sol.', 'Belly speak. Belly not stop speaking since the valley. Kronk count on his fingers: one hand, two hands, three hands of suns.')),
        T('Lagarto. Raiz. Carne seca da bolsa dos homem de ferro, acabar no quinto sol. Dois estômago, e os dois falar.', 'Lizard. Root. Dried meat from the iron men’s bags, gone on the fifth sun. Two stomachs, and both speak.'),
        T('Gup dormir na barriga de Kronk. Barriga falar. Gup acordar e bater na barriga c’a mão.', 'Gup sleep on Kronk belly. Belly speak. Gup wake and hit the belly with his hand.'),
        Q('gup', T('— Quieta.', '— Quiet.')),
        se(C('no VI, o Kronk prometeu ao Gup: “KRONK VOLTAR.”', (st) => prometeu(st, 'voltar')), T('Depois Gup olhar Kronk. Esfregar o pulso na barriga de Kronk. — Kronk dizer voltar. Kronk voltar.', 'Then Gup look at Kronk. Rub his wrist on Kronk belly. — Kronk say come back. Kronk come back.')),
        { se: C('no VI, o Kronk pôs o dente da Shaa no pescoço do Gup', (st) => prometeu(st, 'dente')), t: T('No pescoço de Gup, o dente de Shaa. Gup segurar o dente c’as duas mão. Cara feia pra barriga de Kronk.', 'On Gup neck, Shaa tooth. Gup hold the tooth with both hands. Ugly face at Kronk belly.'), fundo: { img: IMG('a01-gup-dente'), dim: .4, lado: 'dir' } },
        V('D02', T('Noite passada fria. As cria dormir encostada em Kronk. Antes, Kronk odiar frio. Agora frio num bater em Kronk. Kronk num saber por quê.', 'Last night cold. The cubs sleep pressed against Kronk. Before, Kronk hate cold. Now cold not hit Kronk. Kronk not know why.')),
      ] },

    { id: 'a02', zona: 'fome', fundo: { img: IMG('a02-velho-odre'), dim: .42, lado: 'dir' },
      texto: [
        T('Todo mundo reclamar de fome. Os velho, baixo. As cria, alto.', 'Everyone complain of hunger. The old ones, low. The cubs, loud.'),
        T('Ikk num reclamar. Ikk apertar a corda do arco. Mão de Ikk mais magra que no vale.', 'Ikk not complain. Ikk tighten the bowstring. Ikk hand thinner than in the valley.'),
        T('Só {AH} num reclamar. Sentar numa pedra longe do fogo, c’um odre no colo. Odre cheirar fruta de cacto passada. Todo sol, mais forte.', 'Only {AH} not complain. Sit on a stone far from the fire, a skin in his lap. Skin smell of cactus fruit gone bad. Every sun, stronger.'),
        { t: T('Embaixo do odre, o cheiro do velho. Seiva, graxa cinza, homem velho. Kronk conhecer. Cheiro de Laje. Igual a pedra onde Hessa levar Kronk pequeno.', 'Under the skin, the old one smell. Sap, grey grease, old man. Kronk know it. Slab smell. Same as the stone where Hessa take Kronk small.'), voz: 'D03', cheiro: 'laje' },
        se(C('no IX, o Gup estalou a língua de volta para o velho (gupEstalo)', (st) => !!c9(st).gupEstalo), T('Gup ir até o velho, na pedra. Estalar a língua. Tk. O velho estalar de volta. Tk. Tk.', 'Gup go to the old one, on the stone. Click his tongue. Tk. The old one click back. Tk. Tk.')),
        se(C('no IX, o Gup estalou a língua de volta para o velho (gupEstalo)', (st) => !!c9(st).gupEstalo), T('Nome do velho, na boca das cria.', 'Old one name, in the mouth of the cubs.')),
        T('Pakk, cria que andar igual Kronk desde o vale, reclamar igual Kronk: barriga pra frente, som de barriga c’a boca. GRRUM. As outras cria rir.', 'Pakk, cub who walk like Kronk since the valley, complain like Kronk: belly out, belly sound with his mouth. GRRUM. The other cubs laugh.'),
      ],
      escolha: { id: 'pakk1', pergunta: T('Pakk fazer GRRUM', 'Pakk make GRRUM'), opcoes: [
        { id: 'grrum', gesto: true, txt: T('Fazer GRRUM de volta, mais grosso.', 'Make GRRUM back, deeper.'), af: { pakk: 1 },
          resultado: [{ t: T('As cria parar de rir. Pakk tentar mais grosso também. Num conseguir. Aí as cria rir mais.', 'The cubs stop laughing. Pakk try deeper too. Not manage. Then the cubs laugh harder.'), sfx: 'kronk-grrum', v: .8 }] },
        { id: 'olhar', gesto: true, txt: T('Olhar Pakk.', 'Look at Pakk.'), af: { pakk: 1 },
          resultado: [T('Pakk parar de rir. Endireitar as costa. Olhar Kronk de volta, sem piscar, igual Kronk olhar.', 'Pakk stop laughing. Straighten his back. Look at Kronk back, not blinking, the way Kronk look.')] },
      ] } },

    { id: 'a03', zona: 'fome', fundo: { img: IMG('a02-velho-odre'), dim: .45, lado: 'dir' },
      texto: [
        T('{AH} levantar o odre e olhar o fogo.', '{AH} lift the skin and look at the fire.'),
        Q('ah', T('— Se tudo der certo, é a nossa última noite em cima da terra.', '— If all goes well, this is our last night above the ground.')),
        Q('ikk', T('— O que ter pra comer debaixo da terra? — Ikk perguntar o que todo mundo querer saber.', '— What there be to eat under the ground? — Ikk ask what everyone want to know.')),
        Q('ah', T('— Bichos de casca dura. Nada saborosos. — Ele olhar a barriga de Kronk. O canto da boca dele mexer. — Mas acho que isso não vai ser problema para vocês.', '— Hard-shelled things. Nothing tasty. — He look at Kronk belly. The corner of his mouth move. — But I suspect that will not be a problem for you.')),
      ],
      escolha: { id: 'caca', pergunta: T('A caça', 'The hunt'), opcoes: [
        { id: 'sozinho', fala: true, voz: 'C-sozinho', txt: T('KRONK IR CAÇAR.', 'KRONK GO HUNT.'), af: { ikk: -1 }, aviso: AV.ikk,
          resultado: [
            se(ikkBaixo, T('Ikk levantar mesmo assim. Pegar o arco.', 'Ikk stand up anyway. Take the bow.')),
            se(ikkBaixo, Q('ikk', T('— Ikk ir. Ikk achar pegada melhor que Kronk. Kronk ver.', '— Ikk go. Ikk find tracks better than Kronk. Kronk see.'))),
            se(ikkAlto, T('Ikk levantar. Ikk mancar.', 'Ikk stand up. Ikk limp.')),
            se(ikkAlto, Q('ikk', T('— Kronk morrer três mão de sol atrás. Kronk sozinho no deserto, Kronk cair, ninguém ver. Ikk ir.', '— Kronk die three hands of suns ago. Kronk alone in desert, Kronk fall, nobody see. Ikk go.'))),
          ] },
        { id: 'ikk', fala: true, voz: 'C-ikk-vir', txt: T('KRONK IR CAÇAR. IKK VIR?', 'KRONK GO HUNT. IKK COME?'), af: { ikk: 1 }, aviso: AV.ikk,
          resultado: [
            se(ikkBaixo, Q('ikk', T('— Ikk ir. — Ela pegar o arco. — Ikk achar bicho antes de Kronk.', '— Ikk go. — She take the bow. — Ikk find beast before Kronk.'))),
            se(ikkAlto, T('Ikk já estar de pé antes de Kronk acabar de falar.', 'Ikk already on her feet before Kronk finish speaking.')),
            se(ikkAlto, Q('ikk', T('— Ikk gostar de caçar c’Kronk.', '— Ikk like hunt with Kronk.'))),
            se(ikkAlto, T('Depois ela virar o rosto e apertar a corda do arco, que já estar apertada.', 'Then she turn her face away and tighten the bowstring, already tight.')),
          ] },
      ] } },

    { id: 'a04', zona: 'fome', fundo: { img: IMG('a02-velho-odre'), dim: .45, lado: 'dir' },
      texto: [
        T('{AH} falar baixo. Kronk quase num ouvir.', '{AH} speak low. Kronk almost not hear.'),
        Q('ah', T('— Sugiro que mais ninguém vá. Kronk e Ikk bastam para trazer um bicho grande que dê para todos. E é importante que os outros fiquem aqui, comigo, descansados. Amanhã vamos precisar de todos de pé.', '— I suggest no one else goes. Kronk and Ikk are enough to bring back something big enough for everyone. And it is important that the others stay here with me, rested. Tomorrow we will need everyone on their feet.')),
        se(C('no IX, o velho deu água à Ikk, e ela bebeu olhando para ele (deuAgua)', (st) => !!c9(st).deuAgua), T('Ikk olhar o velho. — Velho dar água pra Ikk no vale. Ikk trazer carne pro velho.', 'Ikk look at the old one. — Old one give Ikk water in the valley. Ikk bring meat for old one.')),
      ],
      escolha: { id: 'sair', pergunta: T('Antes de sair', 'Before leaving'), opcoes: [
        { id: 'convidar', fala: true, txt: T('VELHO VIR CAÇAR TAMBÉM?', 'OLD ONE COME HUNT TOO?'), af: { ah: 1 },
          resultado: [
            Q('ah', T('— Agradeço o convite, Kronk. Mas nunca fui bom caçador.', '— Thank you for the invitation, Kronk. But I was never a good hunter.')),
            T('Ele abrir a boca e mostrar os dente. Dente de homem: pequeno, todo igual, todo pra dentro. Riso estranho.', 'He open his mouth and show the teeth. Man teeth: small, all the same, all inside. Strange smile.'),
            T('Kronk e Ikk ir.', 'Kronk and Ikk go.'),
          ] },
        { id: 'mandar', fala: true, txt: T('KRONK E IKK IR. UCÊS NUM MUDAR DE LUGAR.', 'KRONK AND IKK GO. YOU NOT MOVE FROM HERE.'), af: { lider: 1 },
          resultado: [
            T('Kronk dizer isso c’o olho no fogo, pra todo mundo. As cria sentar mais perto do fogo. {VELHO} bufar e sentar também.', 'Kronk say this looking at the fire, to everyone. The cubs sit closer to the fire. {VELHO} snort and sit too.'),
          ] },
      ] } },

    { id: 'a05', zona: 'deserto', fundo: { img: IMG('a05-ikk-rastro'), dim: .42 },
      texto: [
        V('D04', T('Kronk e Ikk andar no deserto. Ikk melhor que Kronk pra achar pegada. Olho de Ikk achar o que nariz de Kronk só achar depois.', 'Kronk and Ikk walk in the desert. Ikk better than Kronk to find tracks. Ikk eye find what Kronk nose find only after.')),
        T('Sol quase ir embora. De noite, bicho esconder. Kronk e Ikk saber.', 'Sun almost go. At night, beast hide. Kronk and Ikk know.'),
        T('Ikk ainda mancar. Corte na coxa, do vale. Kronk ter corte na coxa também, atrás, onde a lâmina do Assobio entrar. Pele nova repuxar quando Kronk andar rápido. Os dois mancar. Um pouco cada.', 'Ikk still limp. Cut on the thigh, from the valley. Kronk have a cut on the thigh too, behind, where the Whistle blade go in. New skin pull when Kronk walk fast. Both limp. A little each.'),
        se(C('no VI, o Kronk saiu das Goelas sem corte (primeiroCorte = falso)', (st) => c6(st).veio && c6(st).primeiroCorte === false), T('Primeiro corte de Kronk.', 'Kronk first cut.')),
        T('Ikk ficar pra trás um passo. Dois.', 'Ikk fall behind one step. Two.'),
      ],
      escolha: { id: 'mancar', pergunta: T('Ikk ficar pra trás', 'Ikk falls behind'), opcoes: [
        { id: 'lado', gesto: true, txt: T('Andar mais lento, do lado dela.', 'Walk slower, beside her.'), af: { ikk: 1 },
          resultado: [T('Ikk ver. Andar mais rápido que Kronk.', 'Ikk see. Walk faster than Kronk.'), T('Ela mancar mais. Boca fechada.', 'She limp more. Mouth shut.')] },
        { id: 'costas', fala: true, txt: T('KRONK CARREGAR IKK?', 'KRONK CARRY IKK?'), af: { ikk: 1 },
          resultado: [
            T('Ikk dar um soco no braço de Kronk. Soco forte pra braço de Ikk.', 'Ikk punch Kronk arm. Hard punch, for an Ikk arm.'),
            se(C('no IX, ele a levou nas costas desde o vale', ikkCarregada), Q('ikk', T('— No vale, Ikk deixar. Agora Ikk andar sozinha!', '— In the valley, Ikk let. Now Ikk walk alone!'))),
            se(C('no IX, ela foi a pé', (st) => !ikkCarregada(st)), Q('ikk', T('— Ikk andar sozinha!', '— Ikk walk alone!'))),
            T('A cara de Ikk ficar mais escura. Cinza escuro, na bochecha. Kronk nunca ver cor de Ikk mudar.', 'Ikk face go darker. Dark grey, on the cheek. Kronk never see Ikk colour change.'),
          ] },
        { id: 'frente', gesto: true, txt: T('Andar na frente.', 'Walk ahead.'),
          resultado: [T('Atrás, Ikk bufar. Depois o passo de Ikk chegar do lado.', 'Behind, Ikk snort. Then Ikk step come up beside.')] },
      ] } },

    { id: 'a06', zona: 'deserto', fundo: { img: IMG('a06-ikk-pergunta'), dim: .42 },
      texto: [
        Q('ikk', T('— Kronk ver o Maior? — Ikk perguntar, e num parar de andar.', '— Kronk see the Biggest? — Ikk ask, walking.')),
        T('Kronk ver. Num ver bem. Kronk de barriga no chão quando o Maior aparecer. Assobio em cima de Kronk. Depois tudo escuro.', 'Kronk see. Not see well. Kronk on his belly on the ground when the Biggest come. Whistle over Kronk. Then all dark.'),
        Q('ikk', T('— Sol comido…', '— Sun eaten…')),
        T('Kronk ver. Mas escuro no olho de Kronk. Muito sangue sair de Kronk. Areia beber.', 'Kronk see. But dark in Kronk eye. Much blood come out of Kronk. Sand drink.'),
        se(C('no IX, o velho contou tudo da mesa (kronkSabe = tudo)', (st) => sabe(st) === 'tudo'), T('O velho contar: o Maior sentar numa mesa, longe. Kronk num saber o que ser mesa longe.', 'The old one tell: the Biggest sit at a table, far. Kronk not know what far table be.')),
        Q('ikk', T('— Então Kronk num ver. — Ikk olhar o chão. — Maior ser muito forte. Morrer igual os outro Grakh. Flecha. Muita.', '— Then Kronk not see. — Ikk look at the ground. — Biggest very strong. Die same as other Grakh. Arrows. Many.')),
        V('D05', T('Se o Maior ser maior e mais forte que Kronk, Kronk nunca ser o Maior.', 'If the Biggest be bigger and stronger than Kronk, Kronk never be the Biggest.')),
        Q('ikk', T('— Agora ser — Ikk dizer. — Porque o Maior morrer.', '— Now be — Ikk say. — Because the Biggest die.')),
        se(C('no VI, aos 11, o Kronk disse à Ikk: “KRONK SER O MAIOR.”', (st) => p11(st) === 'maior'), Q('ikk', T('— Nas onze seca, Kronk dizer pra Ikk: Kronk ser o Maior. Ikk lembrar.', '— At eleven dry seasons, Kronk tell Ikk: Kronk be Biggest. Ikk remember.'))),
        se(C('no VI, aos 11, o Kronk disse à Ikk: “KRONK NUM SABER.”', (st) => p11(st) === 'naosabe'), Q('ikk', T('— Nas onze seca, Kronk dizer pra Ikk: Kronk num saber. Ikk lembrar.', '— At eleven dry seasons, Kronk tell Ikk: Kronk not know. Ikk remember.'))),
      ],
      escolha: { id: 'maior', pergunta: T('Kronk ser o Maior?', 'Kronk be the Biggest?'), opcoes: [
        { id: 'sim', fala: true, voz: 'C-maior-sim', txt: T('SIM. KRONK SER O MAIOR DE NOVO AGORA.', 'YES. KRONK BE THE BIGGEST AGAIN NOW.'), af: { ikk: 1 }, aviso: AV.ikk, aoEscolher: (st) => { st.f.maior = 'sim'; },
          resultado: [
            se(C('no VI, o Kronk passou a vida dizendo que não sabia', (st) => polo6(st) === 'naosabe'), Q('ikk', T('— Antes Kronk num saber. Agora saber?', '— Before Kronk not know. Now know?'))),
            se(ikkAlto, Q('ikk', T('— Pra Ikk, Kronk ser o Maior.', '— For Ikk, Kronk be the Biggest.'))),
            se(ikkAlto, T('Ela dizer isso rápido e passar na frente. Ikk mancar.', 'She say this fast and go on ahead. Ikk limp.')),
            se(ikkBaixo, Q('ikk', T('— Ikk achar tamanho tanto faz. Maior maior morrer igual.', '— Ikk think size not matter. Bigger Biggest die the same.'))),
          ] },
        { id: 'nao', fala: true, voz: 'C-maior-nao', txt: T('NÃO. KRONK SER SÓ KRONK.', 'NO. KRONK BE ONLY KRONK.'), af: { ikk: -1 }, aviso: AV.ikk, aoEscolher: (st) => { st.f.maior = 'nao'; },
          resultado: [
            se(C('no IX, o velho respondeu “Kronk é nome bastante.”', (st) => esc9(st, 'kronkKronk') === 'basta'), T('Velho dizer: Kronk ser nome bastante.', 'Old one say: Kronk be name enough.')),
            se(C('no VI, o Kronk passou a vida dizendo que era o Maior', (st) => polo6(st) === 'sim'), Q('ikk', T('— Antes Kronk dizer Maior. Agora dizer Kronk.', '— Before, Kronk say Biggest. Now say Kronk.'))),
            se(ikkAlto, Q('ikk', T('— Pra Ikk, Kronk ser o Maior.', '— For Ikk, Kronk be the Biggest.'))),
            se(ikkAlto, T('Ela dizer isso rápido e passar na frente. Ikk mancar.', 'She say this fast and go on ahead. Ikk limp.')),
            se(ikkBaixo, Q('ikk', T('— Ikk achar tamanho tanto faz. Maior maior morrer igual.', '— Ikk think size not matter. Bigger Biggest die the same.'))),
          ] },
        { id: 'naosabe', fala: true, txt: T('KRONK NUM SABER.', 'KRONK NOT KNOW.'), aoEscolher: (st) => { st.f.maior = 'naosabe'; },
          resultado: [
            Q('ikk', T('— Kronk sempre num saber. — Ikk bufar.', '— Kronk always not know. — Ikk snort.')),
            T('Mas ela andar mais perto.', 'But she walk closer.'),
          ] },
      ] } },

    // ===================================================== PARTE II · O RONCO
    { id: 'i2', parte: T('Parte II', 'Part II'), zona: 'chiado', fundo: { img: IMG('b01-carcaca'), dim: .6 },
      cartao: { num: T('Parte II', 'Part II'), nome: T('O Ronco', 'The Rumble'), epigrafe: T('— Bicho ferido levantar.', '— Hurt beast get up.'), fonte: T('Hessa', 'Hessa') } },

    { id: 'b01', zona: 'chiado', fundo: { img: IMG('b01-carcaca'), dim: .42 }, capitular: true,
      sons: [{ sfx: 'moscas', p: 2, v: .5 }],
      texto: [
        T('Ikk parar de andar e bater no ombro de Kronk. Depois apontar c’o dedo, lá na frente.', 'Ikk stop walking and tap Kronk shoulder. Then point with her finger, far ahead.'),
        T('Um bicho deitado na areia. Grande. Parado.', 'A beast lying in the sand. Big. Still.'),
        { t: T('Vento trazer cheiro. Tripa. Bicho morto. Três sol, quatro. Mosca.', 'Wind bring smell. Tripe. Dead beast. Three suns, four. Flies.'), voz: 'D06', cheiro: 'carcaca' },
        T('§CARNE.', '§MEAT.'),
      ],
      escolha: { id: 'isca', pergunta: T('O bicho deitado', 'The beast lying down'), opcoes: [
        { id: 'correr', barriga: true, txt: T('CARNE. AGORA.', 'MEAT. NOW.'), aoEscolher: (st) => { st.f.chiado = 'emboscada'; },
          fundo: { video: VID('ronco-emboscada'), img: IMG('b01-carcaca'), dim: .4, som: 'ronco-emboscada-video', somV: .85 },
          resultado: [
            T('Kronk correr. Ikk gritar atrás: — Ronco! Bicho debaixo da areia! — Kronk ouvir. Barriga falar mais alto.', 'Kronk run. Ikk shout behind: — Rumble! Beast under the sand! — Kronk hear. Belly speak louder.'),
            T('A areia em volta do morto afundar. O chão abrir. Uma boca sair da areia, maior que o bicho morto, e o morto sumir dentro dela.', 'The sand around the dead one sink. The ground open. A mouth come out of the sand, bigger than the dead beast, and the dead beast vanish inside it.'),
            T('Depois a boca fechar na perna de Kronk. Ikk subir numa pedra alta, do lado. Puxar a flecha.', 'Then the mouth close on Kronk leg. Ikk climb a tall rock, to the side. Draw an arrow.'),
          ] },
        { id: 'fungar', gesto: true, txt: T('Fungar mais.', 'Sniff more.'), aoEscolher: (st) => { st.f.chiado = 'preparado'; }, fundo: { img: IMG('b01-fungar'), dim: .42, lado: 'dir' },
          resultado: [
            T('Kronk fechar o olho. Puxar o ar comprido.', 'Kronk close his eyes. Pull the air long.'),
            { t: T('Tripa. Mosca. E embaixo, outro cheiro. Bicho vivo. Couro molhado. Dente. Embaixo da areia, embaixo do morto.', 'Tripe. Flies. And under, other smell. Live beast. Wet hide. Teeth. Under the sand, under the dead one.'), cheiro: 'chiado' },
            T('MORTO SER COMIDA PRA PEGAR COMIDA.', 'DEAD ONE BE FOOD TO CATCH FOOD.'),
            T('Ikk arregalar o olho.', 'Ikk eyes go wide.'),
            Q('ikk', T('— Ronco. Velhos contar. Bicho que nadar debaixo da areia. Chão roncar igual barriga de Kronk. Comer quem chegar no morto.', '— Rumble. Old ones tell. Beast that swim under the sand. Ground rumble like Kronk belly. Eat who come to the dead one.')),
            T('Ikk subir numa pedra alta, do lado. Puxar a flecha. Kronk tirar a maça das costa.', 'Ikk climb a tall rock, to the side. Draw an arrow. Kronk take the mace off his back.'),
          ] },
      ] } },

    { id: 'b02', zona: 'chiado', fundo: { img: IMG('ronco-arena'), dim: .45 },
      texto: [
        se(C('farejou (preparado)', (st) => st.f.chiado !== 'emboscada'), T('Kronk andar pra perto do morto. Pesado. Pisar forte.', 'Kronk walk near the dead one. Heavy. Stomp hard.')),
        se(C('correu (emboscada)', (st) => st.f.chiado === 'emboscada'), T('Kronk puxar a perna. Dente rasgar. Ronco voltar pra baixo, c’o morto e um pedaço de Kronk.', 'Kronk pull his leg. Teeth tear. Rumble go back down, with the dead one and a piece of Kronk.')),
        V('D07', T('Vento levar cheiro pro lado. Bicho ficar. Cheiro ir.', 'Wind carry smell to the side. Beast stay. Smell go.')),
      ],
      minijogo: 'chiado', jogoId: 'chiado', mgDica: T('Chame o Ronco de longe, até a areia rasa. Cheire antes de chamar.', 'Call the Rumble from far, to the shallow sand. Smell before you call.'),
      aoTerminar: (st, r, h) => { st.f.mordidas = (r && r.mordidas) || 0; h.cheiro('chiado'); },
      depois: [] },

    { id: 'b03', zona: 'chiado', fundo: { video: VID('mata-leao'), img: IMG('b03-mata-leao'), dim: .4 },
      sons: [{ sfx: 'ronco-debate', p: 1, v: .7 }, { sfx: 'flecha-couro', p: 6, v: .7 }],
      cenaPortao: { p: 6, ate: 10, cena: 'ronco' },   // cena viva "Kronk num soltar" (cena-viva10.js)
      texto: [
        T('O Ronco sair todo da areia. Cansado. Boca aberta, flecha de Ikk no couro, areia escorrer das costa.', 'The Rumble come all the way out of the sand. Tired. Mouth open, Ikk arrow in the hide, sand running off its back.'),
        T('Ronco querer voltar pra baixo. Kronk num deixar.', 'Rumble want to go back down. Kronk not let.'),
        T('Kronk pular nas costa dele. Braço de Kronk passar embaixo da boca, no pescoço grosso. O outro braço fechar atrás. Apertar.', 'Kronk jump on its back. Kronk arm go under the mouth, on the thick neck. The other arm close behind. Squeeze.'),
        T('O Ronco rolar. Kronk rolar junto. Areia na boca de Kronk, no olho, no nariz. Kronk num cheirar mais nada.', 'The Rumble roll. Kronk roll with it. Sand in Kronk mouth, in eye, in nose. Kronk smell nothing anymore.'),
        V('D08', T('Kronk num soltar.', 'Kronk not let go.')),
        T('O rabo bater. Bater Kronk no chão. Uma vez. Outra. Areia afundar embaixo de Kronk, do tamanho de Kronk.', 'The tail strike. Strike Kronk into the ground. Once. Again. Sand sink under Kronk, the size of Kronk.'),
        T('Em cima da pedra, Ikk soltar a corda. Flecha entrar no olho pequeno do Ronco. Outra, no couro mole debaixo do braço dele. Outra.', 'On the rock, Ikk let the string go. Arrow go into the Rumble small eye. Another, into the soft hide under its arm. Another.'),
        T('Braço queimar. Pescoço do Ronco estalar.', 'Arm burn. Rumble neck crack.'),
        T('O rabo parar. O Ronco respirar. Respirar menos.', 'The tail stop. The Rumble breathe. Breathe less.'),
        T('O Ronco parar.', 'The Rumble stop.'),
        { t: T('Kronk soltar. Braço tremer. Braço de Kronk nunca tremer antes.', 'Kronk let go. Arm shake. Kronk arm never shake before.'), voz: 'D09', fundo: { img: IMG('b03-braco-solta'), dim: .4, lado: 'dir' } },
        T('Ikk descer da pedra, mancar até o Ronco. Bater o pé nele. Num mexer.', 'Ikk come down from the rock, limp to the Rumble. Kick it. Not move.'),
      ] },

    { id: 'b04', zona: 'deserto', fundo: { img: IMG('b04-arrastar'), dim: .45 },
      texto: [
        T('No caminho de volta, Kronk e Ikk arrastar a caça pela areia.', 'On the way back, Kronk and Ikk drag the kill through the sand.'),
        Q('ikk', T('— Ikk num saber que dar pra segurar Ronco igual Kronk fazer.', '— Ikk not know you can hold a Rumble like Kronk do.')),
        se(maiorSim, Q('ikk', T('— Kronk ser o Maior mesmo.', '— Kronk be the Biggest for real.'))),
        se(maiorNao, Q('ikk', T('— Kronk ser muito forte.', '— Kronk be very strong.'))),
        T('— KRONK TAMBÉM NUM SABER. BICHO SER FORTE. KRONK SER MAIS.', '— KRONK NOT KNOW EITHER. BEAST BE STRONG. KRONK BE MORE.'),
        Q('ikk', T('— Então como Kronk perder pro Assobio? Assobio ser mais forte que Kronk?', '— Then how Kronk lose to the Whistle? Whistle stronger than Kronk?')),
        T('— NÃO. ASSOBIO SER DIFÍCIL DE ACERTAR. MUITO FERRO. MAS MEXER DEPRESSA.', '— NO. WHISTLE BE HARD TO HIT. MUCH IRON. BUT MOVE FAST.'),
        { t: T('Kronk lembrar. Maça amassar o ferro dela. Uma vez. Ferro amassar, Assobio num cair. Depois a lâmina atrás da coxa de Kronk. Depois a areia.', 'Kronk remember. Mace dent her iron. One time. Iron dent, Whistle not fall. Then the blade behind Kronk thigh. Then the sand.'), voz: 'D10', cheiro: 'assobio' },
        Q('ikk', T('— Se Kronk comer mais, ficar mais forte e matar o Assobio?', '— If Kronk eat more, get stronger and kill the Whistle?')),
      ],
      escolha: { id: 'promessa', pergunta: T('O Assobio', 'The Whistle'), opcoes: [
        { id: 'melhor', fala: true, voz: 'C-melhor', txt: T('KRONK SER MAIS FORTE. ASSOBIO LUTAR MELHOR.', 'KRONK BE STRONGER. WHISTLE FIGHT BETTER.'), af: { ikk: -1 }, aviso: AV.ikk,
          resultado: [T('Ikk num dizer nada. Puxar a corda do Ronco mais forte que precisar.', 'Ikk say nothing. Pull the Rumble rope harder than she need.')] },
        { id: 'amassar', fala: true, voz: 'C-amassar', txt: T('KRONK COMER MAIS. KRONK AMASSAR O ASSOBIO NA PRÓXIMA LUTA.', 'KRONK EAT MORE. KRONK CRUSH THE WHISTLE NEXT FIGHT.'), af: { ikk: 1 }, aviso: AV.ikk,
          resultado: [Q('ikk', T('— Ikk ver. — Os dente de Ikk aparecer no canto da boca.', '— Ikk see. — Ikk teeth show at the corner of her mouth.'))] },
        { id: 'ja', fala: true, txt: T('KRONK JÁ SER FORTE. IKK VER. KRONK AMASSAR O ASSOBIO NA PRÓXIMA LUTA.', 'KRONK ALREADY STRONG. IKK SEE. KRONK CRUSH THE WHISTLE NEXT FIGHT.'), aviso: AV.ikk,
          resultado: [Q('ikk', T('— Ikk ver o Ronco. Ikk ver Kronk no chão do vale também.', '— Ikk see the Rumble. Ikk see Kronk on the valley ground too.')), T('Ela num dizer mais nada. Mas puxar a corda do lado de Kronk.', 'She say nothing more. But pull the rope beside Kronk.')] },
      ] } },

    { id: 'b05', zona: 'fogo', fundo: { img: IMG('b05-gup-canela'), dim: .45, clima: 'brasas' },
      sons: [{ sfx: 'crias-riem', p: 4, v: .5 }],
      texto: [
        T('O fogo das fogueira já estar alto quando Kronk e Ikk chegar. Noite.', 'The fires already high when Kronk and Ikk arrive. Night.'),
        T('Ikk reclamar do braço. Ronco pesado. Pesado pra Ikk. Mas Ikk num deixar Kronk arrastar sozinho nem um passo.', 'Ikk complain of her arm. Rumble heavy. Heavy for Ikk. But Ikk not let Kronk drag alone, not one step.'),
        T('Gup correr e abraçar a canela de Kronk. Braço de Gup num dar a volta.', 'Gup run and hug Kronk shin. Gup arms not reach around.'),
        Q('gup', T('— Ser o maior bicho que Gup ver. Cheiro bom.', '— Be the biggest beast Gup ever see. Smell good.')),
        T('As cria correr em volta do Ronco. Pakk subir em cima e bater o punho no couro, igual Kronk na areia.', 'The cubs run around the Rumble. Pakk climb on top and strike the hide with his fist, like Kronk on the sand.'),
        T('— BICHO DIFÍCIL DE PEGAR.', '— BEAST HARD TO CATCH.'),
      ],
      escolha: { id: 'gupcanela', pergunta: T('Diante do Gup', 'In front of Gup'), opcoes: [
        { id: 'ikk', fala: true, txt: T('MAS IKK TER MIRA MUITO BOA. IKK E KRONK CAÇAR BOM JUNTO.', 'BUT IKK HAVE VERY GOOD AIM. IKK AND KRONK HUNT GOOD TOGETHER.'), af: { ikk: 1 }, aviso: AV.ikk,
          resultado: [T('Ikk virar a cara pro fogo. A orelha de Ikk ficar escura.', 'Ikk turn her face to the fire. Ikk ear go dark.'), T('Pakk fazer arco c’os braço e soltar flecha de ar. As cria cair no chão, mortas de mentira.', 'Pakk make a bow with his arms and loose an arrow of air. The cubs fall on the ground, pretend dead.')] },
        { id: 'kronk', fala: true, txt: T('MAS KRONK MAIS FORTE QUE QUALQUER BICHO GRANDE.', 'BUT KRONK STRONGER THAN ANY BIG BEAST.'), af: { lider: 1 },
          resultado: [
            se(maiorSim, T('— KRONK SER O MAIOR.', '— KRONK BE THE BIGGEST.')),
            { t: T('As cria bater o pé na areia. Pakk bater primeiro.', 'The cubs stamp on the sand. Pakk stamp first.'), sfx: 'pes-areia', v: .6 },
            se(maiorSim, T('{VELHO} olhar Kronk do outro lado do fogo. Num cuspir.', '{VELHO} look at Kronk from across the fire. Not spit.')),
            Q('ikk', T('— Flecha de Ikk ajudar também. — Ikk bufar.', '— Ikk arrow help too. — Ikk snort.')),
          ] },
        { id: 'gup', gesto: true, txt: T('Pôr Gup em cima do Ronco.', 'Set Gup on top of the Rumble.'), af: { gup: 1 }, aviso: AV.gup,
          resultado: [T('Kronk pegar Gup da canela e pôr em cima do Ronco. Gup ficar de pé no couro. Bater o pé no couro, igual os velho na areia. Pakk subir do lado e bater o pé também.', 'Kronk take Gup off his shin and set him on the Rumble. Gup stand on the hide. Stamp on the hide, like the old ones on the sand. Pakk climb up beside him and stamp too.')] },
      ] } },

    // ===================================================== PARTE III · O FOGO DA ÚLTIMA NOITE
    { id: 'i3', parte: T('Parte III', 'Part III'), zona: 'fogo', fundo: { img: IMG('cartao-3'), dim: .6, clima: 'brasas' },
      cartao: { num: T('Parte III', 'Part III'), nome: T('O Fogo da Última Noite', 'The Fire of the Last Night'), epigrafe: T('Melhor pedaço ir pra um só.', 'Best piece go to one only.'), fonte: T('costume da Pira', 'custom of the Pyre') } },

    { id: 'c01', zona: 'fogo', fundo: { img: IMG('c01-cortar-ronco'), dim: .45, clima: 'brasas' }, capitular: true,
      texto: [
        T('Os velho e as cria começar a cortar o Ronco. Couro duro. Faca de pedra quebrar no couro.', 'The old ones and the cubs start cutting the Rumble. Hard hide. Stone knife break on the hide.'),
        T('Kronk enfiar a mão na boca do bicho. Puxar um dente. Dente do tamanho do braço de Gup. Dar pro {VELHO}. Dente entrar no couro igual faca nenhuma entrar.', 'Kronk shove his hand in the beast mouth. Pull out a tooth. Tooth the size of Gup arm. Give it to {VELHO}. Tooth go in the hide like no knife go.'),
        T('Kronk olhar em volta. Fogo. Cria. Carne. {AH}, longe, atrás duma pedra, sozinho.', 'Kronk look around. Fire. Cubs. Meat. {AH}, far, behind a stone, alone.'),
      ],
      escolha: { id: 'noite', pergunta: T('Na noite do Ronco', 'On the night of the Rumble'), opcoes: [
        { id: 'velho', gesto: true, txt: T('Procurar o velho.', 'Look for the old one.'), resultado: [T('Kronk deixar o fogo pra trás.', 'Kronk leave the fire behind.')] },
        { id: 'carne', gesto: true, txt: T('Ajudar a preparar o Ronco.', 'Help prepare the Rumble.'), resultado: [T('Kronk sentar do lado da carne.', 'Kronk sit down beside the meat.')] },
      ] } },

    { id: 'c02a', se: (st) => st.escolhas.noite === 'velho', zona: 'longe', fundo: { img: IMG('c02a-vinho'), dim: .45, lado: 'dir' },
      sons: [{ sfx: 'odre-espremer', p: 0, v: .6 }],
      texto: [
        T('Atrás da pedra, {AH} espremer fruta de cacto num pano, em cima do odre. O cheiro de fruta passada sair forte. Mais forte que o Ronco.', 'Behind the stone, {AH} squeeze cactus fruit in a cloth, over the skin. The smell of fruit gone bad come out strong. Stronger than the Rumble.'),
        T('Ele num parar de espremer quando Kronk chegar.', 'He not stop squeezing when Kronk come.'),
        Q('ah', T('— Amanhã vai ser um dia muito perigoso, Kronk. A cidade tem olhos. Se eu errar, ponho a vida de todos em risco.', '— Tomorrow will be a very dangerous day, Kronk. The city has eyes. If I make a mistake, I put everyone’s life at risk.')),
        Q('ah', T('— Para passar pelos homens de bronze, a minha cabeça tem de estar quieta. E a minha cabeça nunca ficou quieta sozinha. — Ele erguer o odre. — Por isso eu bebo. Muito. Antes de ir.', '— To get past the bronze men, my head has to be quiet. And my head has never once gone quiet on its own. — He lift the skin. — So I drink. A great deal. Before we go.')),
        T('Velho falar comprido. Kronk entender: velho beber pra cabeça ficar quieta. Cabeça de Kronk sempre quieta. Ser a barriga que falar c’Kronk.', 'Old one speak long. Kronk understand: old one drink so head go quiet. Kronk head always quiet. Be the belly that speak to Kronk.'),
      ],
      escolha: { id: 'odre', pergunta: T('O odre', 'The skin'), opcoes: [
        { id: 'gole', fala: true, txt: T('KRONK BEBER TAMBÉM.', 'KRONK DRINK TOO.'), af: { ah: 1 }, aviso: AV.ah, som: 'gole-cacto', aoEscolher: (st) => { st.f.bebeu = 1; },
          resultado: [
            T('O velho rir e dar o odre. Na mão de Kronk, o odre ser pequeno igual odre de cria.', 'The old one laugh and give the skin. In Kronk hand, the skin small like a cub’s skin.'),
            T('Kronk beber. Gosto chegar.', 'Kronk drink. Taste arrive.'),
            T('Kronk conhecer. Pote grande, na Laje, Kronk pequeno lamber. Igual. RUIM.', 'Kronk know it. Big pot, at the Slab, Kronk small lick. Same. BAD.'),
            T('Barriga parar de falar. Primeira vez, em três mão de sol, barriga parar. Por ruim.', 'Belly stop speaking. First time, in three hands of suns, belly stop. From bad.'),
            Q('ah', T('— Depois melhora.', '— It improves later.')),
          ] },
        { id: 'cheirar', gesto: true, txt: T('Cheirar o odre e devolver.', 'Smell the skin and give it back.'), af: { ah: 1 }, aviso: AV.ah,
          resultado: [
            T('Cheiro bom. Gosto ruim. Kronk saber sem beber.', 'Smell good. Taste bad. Kronk know without drinking.'),
            T('— LAJE. POTE GRANDE. KRONK PEQUENO LAMBER.', '— SLAB. BIG POT. KRONK SMALL LICK.'),
            T('O velho parar de espremer. Fruta pingar no odre.', 'The old one stop squeezing. Fruit drip into the skin.'),
            Q('ah', T('— Então foi você. Deixei um pote cheio na Laje quando fui embora. Vinte e um anos depois, conheço quem o achou.', '— So it was you. I left a full pot at the Slab when I went away. Twenty-one years later, I meet the one who found it.')),
            T('Ele rir. Riso de homem. Dente pequeno. Mas o riso dele chegar no olho.', 'He laugh. Man laugh. Small teeth. But his laugh reach his eyes.'),
            T('O velho erguer o odre na direção do fogo das cria.', 'The old one raise the skin toward the cubs’ fire.'),
            Q('ah', T('— À sua caça, Kronk.', '— To your hunt, Kronk.')),
          ] },
        { id: 'medo', fala: true, txt: T('VELHO TER MEDO?', 'OLD ONE HAVE FEAR?'), flag: 'perguntou_medo',
          resultado: [
            T('O velho pensar.', 'The old one think.'),
            Q('ah', T('— Medo, não. Cuidado. Medo eu tive uma noite inteira, há muito tempo, e de nada adiantou.', '— Fear, no. Care. Fear I had for one whole night, a long time ago, and it did no good at all.')),
            T('Kronk cheirar o velho. Suor frio, nenhum. Fruta passada, só.', 'Kronk smell the old one. Cold sweat, none. Bad fruit, only.'),
            T('O velho erguer o odre na direção do fogo das cria.', 'The old one raise the skin toward the cubs’ fire.'),
            Q('ah', T('— À sua caça, Kronk.', '— To your hunt, Kronk.')),
          ] },
      ] } },

    { id: 'c02a2', se: (st) => st.escolhas.odre === 'gole', zona: 'longe', fundo: { img: IMG('c02a-gole'), dim: .45 },
      texto: [T('Kronk olhar o odre pequeno na mão grande. O velho esperar.', 'Kronk look at the small skin in the big hand. The old one wait.')],
      escolha: { id: 'odre2', pergunta: T('Mais um gole', 'One more swallow'), opcoes: [
        { id: 'mais', barriga: true, txt: T('MAIS.', 'MORE.'), aoEscolher: (st) => { st.f.bebeu = 2; },
          resultado: [
            T('Kronk beber de novo. Num melhorar. O chão mexer um pouco. O velho virar dois velho. Os dois velho rir.', 'Kronk drink again. Not improve. The ground move a little. The old one become two old ones. Both old ones laugh.'),
            Q('ah', T('— Você acabou de beber metade da minha quietude de amanhã.', '— You have just drunk half of my quiet for tomorrow.')),
            T('O velho erguer o odre na direção do fogo das cria.', 'The old one raise the skin toward the cubs’ fire.'),
            Q('ah', T('— À sua caça, Kronk.', '— To your hunt, Kronk.')),
          ] },
        { id: 'chega', fala: true, txt: T('KRONK NUM BEBER MAIS.', 'KRONK NOT DRINK MORE.'),
          resultado: [
            Q('ah', T('— Sábio. Mais sábio que eu.', '— Wise. Wiser than me.')),
            T('O velho erguer o odre na direção do fogo das cria.', 'The old one raise the skin toward the cubs’ fire.'),
            Q('ah', T('— À sua caça, Kronk.', '— To your hunt, Kronk.')),
          ] },
      ] } },

    { id: 'c02b', se: (st) => st.escolhas.noite !== 'velho', zona: 'fogo', fundo: { img: IMG('c02b-ikk-faca'), dim: .45, clima: 'brasas' },
      texto: [
        T('{VELHO} abrir o couro c’o dente do bicho. Ikk tirar a tripa. Gup carregar pedaço maior que Gup. Pakk carregar pedaço do tamanho do de Gup, mas andar igual Kronk.', '{VELHO} open the hide with the beast tooth. Ikk pull the tripe. Gup carry a piece bigger than Gup. Pakk carry a piece the size of Gup’s, but walk like Kronk.'),
        T('Ikk cortar melhor que Kronk. Faca de Ikk entrar onde a carne querer abrir. Faca de Kronk entrar onde Kronk querer.', 'Ikk cut better than Kronk. Ikk knife go in where the meat want to open. Kronk knife go in where Kronk want.'),
      ],
      escolha: { id: 'carne', pergunta: T('Na carne', 'At the meat'), opcoes: [
        { id: 'aprender', gesto: true, txt: T('Olhar a faca de Ikk e fazer igual.', 'Watch Ikk’s knife and do the same.'), af: { ikk: 1 }, aoEscolher: (st) => { st.f.ikkFaca = faixaIkk(st); }, aviso: AV.ikk,
          fundo: (st) => (faixaIkk(st) === 'perto' || af(st, 'ikk') >= 3 ? { img: IMG('c02b-maos'), dim: .4 } : null),
          resultado: [
            se(perto, { t: T('Ikk pegar a mão de Kronk c’a faca dentro. Guiar. Mão de Ikk pequena em cima da mão de Kronk.', 'Ikk take Kronk hand with the knife inside it. Guide. Ikk hand small on top of Kronk hand.') }),
            se(perto, { t: T('Cheiro de Ikk mudar. Kronk num conhecer esse cheiro.', 'Ikk smell change. Kronk not know this smell.'), cheiro: 'ikk' }),
            se(perto, T('Kronk parar de cortar. Ikk parar também.', 'Kronk stop cutting. Ikk stop too.')),
            se(perto, Q('gup', T('— Kronk e Ikk parar por quê? — Gup perguntar, c’a boca cheia.', '— Kronk and Ikk stop why? — Gup ask, mouth full.'))),
            se(perto, T('Ikk soltar a mão. Dar um soco no ombro de Kronk.', 'Ikk let go of the hand. Punch Kronk shoulder.')),
            se(perto, Q('ikk', T('— Cortar!', '— Cut!'))),
            se(perto, T('{VELHO} rir sem som, do outro lado do Ronco.', '{VELHO} laugh without sound, on the other side of the Rumble.')),
            se(amiga, Q('ikk', T('— Aqui. Carne abrir sozinha. — Ikk mostrar c’a ponta da faca.', '— Here. Meat open by itself. — Ikk show with the knife tip.'))),
            se(amiga, T('Kronk fazer. Sair torto. Ikk rir. Ikk virar a cara pra rir.', 'Kronk do it. Come out crooked. Ikk laugh. Ikk turn her face away to laugh.')),
            se(fria, T('Ikk tirar a carne da frente de Kronk.', 'Ikk take the meat away from Kronk.')),
            se(fria, Q('ikk', T('— Kronk quebrar carne. Kronk carregar. Ikk cortar.', '— Kronk break meat. Kronk carry. Ikk cut.'))),
          ] },
        { id: 'carregar', gesto: true, txt: T('Carregar os pedaços para o fogo, com o Gup no ombro.', 'Carry the pieces to the fire, Gup on your shoulder.'), af: { gup: 1, pakk: 1 }, aviso: AV.gup, fundo: { img: IMG('c02b-pakk'), dim: .42 },
          resultado: [
            T('Kronk carregar carne até num ver o chão, e Gup no ombro. Pakk carregar um pedaço só, c’os dois braço.', 'Kronk carry meat until he not see the ground, and Gup on his shoulder. Pakk carry one piece only, with both arms.'),
            T('Pakk tropeçar. Carne cair na areia. Pakk olhar Kronk. Kronk pegar a carne, bater a areia, devolver.', 'Pakk trip. Meat fall in the sand. Pakk look at Kronk. Kronk pick up the meat, knock off the sand, give it back.'),
          ] },
        { id: 'cru', barriga: true, txt: T('COMER. AGORA.', 'EAT. NOW.'), fome: -20,
          resultado: [
            T('Kronk morder um pedaço cru, ali mesmo. Sangue escorrer no queixo.', 'Kronk bite a raw piece, right there. Blood run down his chin.'),
            Q('velho', T('— Kronk comer antes do fogo. Igual cria. — As cria rir.', '— Kronk eat before the fire. Like a cub. — The cubs laugh.')),
            se(perto, T('Ikk limpar o sangue do queixo de Kronk c’o dedo. Depois olhar o dedo. Depois limpar o dedo na perna, rápido.', 'Ikk wipe the blood from Kronk chin with her finger. Then look at the finger. Then wipe the finger on her leg, fast.')),
          ] },
      ] } },

    { id: 'c03', zona: 'banquete', fundo: (st) => ({ img: IMG(tukkVivo(st) ? 'c03-banquete' : 'c03-banquete-rruk'), dim: .45, clima: 'brasas' }),
      texto: [
        T('Cheiro de gordura de Ronco subir. Cria nenhuma reclamar mais.', 'Smell of Rumble fat rise. Not one cub complain anymore.'),
        T('Todo mundo comer junto. As cria comer até cair de lado. Os velho comer sem pressa.', 'Everyone eat together. The cubs eat until they fall on their side. The old ones eat unhurried.'),
        T('{AH} comer pouco. Beber muito.', '{AH} eat little. Drink much.'),
        { t: T('{VELHO} cortar o melhor pedaço e pôr na frente de Kronk. Pra Kronk dar.', '{VELHO} cut the best piece and put it in front of Kronk. For Kronk to give.'), se: C('no VI, o Kronk deu comida 4 vezes ou mais (mão que dar)', (st) => (c6(st).mao || 0) >= 4), cheiro: 'mao-kronk' },
        se(C('no VI, o Kronk deu comida menos de 4 vezes', (st) => (c6(st).mao || 0) < 4), T('{VELHO} cortar o melhor pedaço e pôr na frente de Kronk. Pra Kronk dar.', '{VELHO} cut the best piece and put it in front of Kronk. For Kronk to give.')),
      ],
      escolha: { id: 'pedaco', pergunta: T('O melhor pedaço', 'The best piece'), opcoes: [
        { id: 'ikk', gesto: true, txt: T('Pra Ikk.', 'For Ikk.'), af: { ikk: 1 }, aviso: AV.ikk,
          resultado: [T('Ikk olhar o pedaço. Olhar Kronk. Rasgar em dois. Pôr metade na boca de Kronk antes de ela comer.', 'Ikk look at the piece. Look at Kronk. Tear it in two. Put half in Kronk mouth before she eat.'), T('Igual nas onze seca. Ikk pequena. Carne na mão.', 'Same as at eleven dry seasons. Ikk small. Meat in hand.')] },
        { id: 'gup', gesto: true, txt: T('Pra Gup.', 'For Gup.'), af: { gup: 1 }, aviso: AV.gup,
          resultado: [
            se(C('no VI, na pira, o Kronk rasgou a carne da Hessa e deu metade ao Gup', (st) => esc6(st, 'carne21') === 'rasgar'), T('Gup rasgar em dois. Metade pra Kronk. Igual Kronk na pira.', 'Gup tear it in two. Half for Kronk. Like Kronk at the pyre.')),
            se(C('outra coisa na pira, ou sem o VI', (st) => esc6(st, 'carne21') !== 'rasgar'), T('Gup comer igual Kronk: tudo, rápido, sem respirar. Depois arrotar. As cria arrotar também, uma atrás da outra.', 'Gup eat like Kronk: all, fast, no breathing. Then belch. The cubs belch too, one after the other.')),
          ] },
        { id: 'velho', gesto: true, txt: T('Pro velho da luz.', 'For the old one of light.'), af: { ah: 1 }, aviso: AV.ah,
          resultado: [Q('ah', T('— O melhor pedaço? Para mim? — Ele olhar o pedaço. Olhar Kronk. — Passei vinte anos comendo peixe e o que as Merés me traziam. Aceito.', '— The best piece? For me? — He look at the piece. Look at Kronk. — I spent twenty years eating fish and whatever the Merés brought me. I accept.')), T('Comer pouco. Devolver o resto pra Kronk.', 'Eat little. Give the rest back to Kronk.'), Q('ah', T('— Não cabe mais. Somos feitos de outro jeito.', '— No more room. We are made differently.'))] },
        { id: 'kronk', barriga: true, txt: T('KRONK PRECISAR. AMANHÃ KRONK NA FRENTE.', 'KRONK NEED. TOMORROW KRONK IN FRONT.'), af: { lider: 1 }, fome: -10,
          resultado: [T('Kronk comer o melhor pedaço. Ninguém dizer nada. Sempre ser assim: quem ir na frente, comer primeiro.', 'Kronk eat the best piece. Nobody say anything. Always be so: who go in front, eat first.')] },
      ] } },

    { id: 'c03b', zona: 'banquete', fundo: (st) => ({ img: IMG(tukkVivo(st) ? 'c03-banquete' : 'c03-banquete-rruk'), dim: .45, clima: 'brasas' }),
      texto: [
        T('Carne quente. Gordura na mão. A boca cheia.', 'Meat hot. Fat on the hand. Mouth full.'),
        V('D11', T('Barriga cheia. Primeira vez desde o vale. Barriga quieta. Kronk quieto também.', 'Belly full. First time since the valley. Belly quiet. Kronk quiet too.')),
      ],
      comer: { antes: 1, aoFim: (st, h) => { h.mudaFome(-60); } } },

    { id: 'c04', zona: 'festa', fundo: { img: IMG('c04-velho-fala'), dim: .45, clima: 'brasas' },
      texto: [
        T('{AH} levantar. Pisar torto. O odre quase vazio.', '{AH} stand. Step crooked. The skin almost empty.'),
        Q('ah', T('— Escutem todos. — Voz grande. Velho pequeno. — Amanhã vai ser um dia muito perigoso. Mais para mim e, por minha causa, para todos vocês. Preciso que os Grakh me ouçam bem e façam tudo o que eu mandar. Tudo. Pode ser a diferença entre chegar lá embaixo e não chegar.', '— Listen, all of you. — Big voice. Small old one. — Tomorrow will be a very dangerous day. Most of all for me and, because of me, for all of you. I need the Grakh to listen to me well and do everything I say. Everything. It may be the difference between getting below and not getting there.')),
        T('Os Grakh olhar o velho. Depois olhar Kronk.', 'The Grakh look at the old one. Then look at Kronk.'),
        T('Todos.', 'All of them.'),
      ],
      escolha: { id: 'lider', pergunta: T('Quem manda', 'Who leads'), opcoes: [
        { id: 'apoiar', gesto: true, voz: 'C-apoiar', txt: T('Levantar do lado do velho. “VELHO MANDAR AMANHÃ. GRAKH OUVIR VELHO. KRONK OUVIR TAMBÉM.”', 'Stand beside the old one. “OLD ONE COMMAND TOMORROW. GRAKH LISTEN TO OLD ONE. KRONK LISTEN TOO.”'), af: { ah: 2 }, aviso: AV.bando, aoEscolher: (st) => { st.f.lider = 'aheryn'; }, fundo: { img: IMG('c04-apoio'), dim: .42 },
          resultado: [
            { t: T('Os Grakh olhar Kronk ao lado do velho. Um por um, bater o pé na areia, de leve.', 'The Grakh look at Kronk beside the old one. One by one, stamp on the sand, softly.'), sfx: 'pes-areia', v: .6 },
            se(C('no VI, o {VELHO} ficou do lado do Kronk (afeto 1+)', (st) => (c6(st).afetos || {}).velho >= 1), T('{VELHO} bater o pé na areia. Uma vez.', '{VELHO} stamp on the sand. Once.')),
            se(C('no VI, o {VELHO} não ficou do lado dele (ou sem o VI)', (st) => !((c6(st).afetos || {}).velho >= 1)), T('{VELHO} cuspir no fogo. Mas balançar a cabeça também.', '{VELHO} spit in the fire. But nod too.')),
            Q('ah', T('— Obrigado, Kronk. — Baixo, c’o olho no fogo.', '— Thank you, Kronk. — Low, his eyes on the fire.')),
          ] },
        { id: 'liderar', gesto: true, voz: 'C-lider', txt: T('Ficar de pé no meio do fogo. “GRAKH SEGUIR KRONK. VELHO MOSTRAR CAMINHO. KRONK MANDAR NOS GRAKH.”', 'Stand in the middle of the fire. “GRAKH FOLLOW KRONK. OLD ONE SHOW THE WAY. KRONK COMMAND THE GRAKH.”'), af: { lider: 2 }, aviso: AV.bando, aoEscolher: (st) => { st.f.lider = 'kronk'; }, fundo: { img: IMG('c04-lider'), dim: .42 },
          resultado: [
            se(maiorSim, T('— KRONK SER O MAIOR.', '— KRONK BE THE BIGGEST.')),
            { t: T('As cria bater o pé na areia. Pakk bater primeiro. Depois os velho.', 'The cubs stamp on the sand. Pakk stamp first. Then the old ones.'), sfx: 'pes-areia', v: .6 },
            Q('velho', T('— Kronk demorar — {VELHO} dizer. — Mas vir.', '— Kronk take long — {VELHO} say. — But come.')),
            T('O velho da luz olhar Kronk. Beber. Depois sentar, e num pedir mais nada.', 'The old one of light look at Kronk. Drink. Then sit, and not ask for anything more.'),
          ] },
      ] } },

    { id: 'c05', zona: 'noite', aoEntrar: (st) => { st.f.ikkTesta = faixaIkk(st) === 'perto'; }, fundo: (st) => ({ img: IMG(faixaIkk(st) === 'perto' ? 'c05-testa' : 'c05-noite'), dim: .45, clima: 'brasas' }),
      texto: [
        T('Fogo baixar. Gup dormir na barriga de Kronk. As cria encostar em Kronk, uma em cada lado, uma em cada perna.', 'Fire go low. Gup sleep on Kronk belly. The cubs press against Kronk, one each side, one on each leg.'),
        T('— Frio — uma cria dizer.', '— Cold — a cub say.'),
        T('Noite num estar fria pra Kronk.', 'Night not cold for Kronk.'),
        se(viaLuz, T('Nas outras noite, as cria sentar perto da luz do velho. Hoje o velho apagar tudo. Hoje as cria vir pra Kronk.', 'On the other nights, the cubs sit near the old one light. Tonight the old one put it all out. Tonight the cubs come to Kronk.')),
        se(perto, T('Ikk vir. Deitar do lado de Kronk, do lado do braço.', 'Ikk come. Lie down beside Kronk, on the arm side.')),
        se(perto, Q('ikk', T('— Frio — Ikk dizer.', '— Cold — Ikk say.'))),
        se(perto, T('Noite num estar fria.', 'Night not cold.')),
        se(perto, T('Ikk encostar a testa no braço de Kronk. Kronk virar a cabeça. A testa de Ikk encostar na testa de Kronk.', 'Ikk press her forehead on Kronk arm. Kronk turn his head. Ikk forehead touch Kronk forehead.')),
        se(C('Ikk perto, e no VI ele encostou a cabeça na mão dela depois das Goelas', (st) => faixaIkk(st) === 'perto' && esc6(st, 'ikkCabelo') === 'encostar'), T('Igual nas Goelas, c’a unha.', 'Like at the Gullets, with the nail.')),
        se(perto, V('D12', T('Ikk fechar o olho. Kronk num fechar. Kronk olhar Ikk respirar até Ikk dormir.', 'Ikk close her eyes. Kronk not close. Kronk watch Ikk breathe until Ikk sleep.'))),
        se(naoPerto, T('Ikk dormir longe, c’o arco no colo.', 'Ikk sleep apart, her bow in her lap.')),
        T('Longe do fogo, o velho da luz ficar acordado. Pele apagada. Odre na boca.', 'Far from the fire, the old one of light stay awake. Skin dark. Skin to his mouth.'),
      ],
      escolha: { id: 'mao', se: (st) => faixaIkk(st) === 'perto', pergunta: T('A mão de Kronk', 'Kronk’s hand'), opcoes: [
        { id: 'deixar', gesto: true, txt: T('Deixar a mão onde estar.', 'Leave the hand where it is.'), resultado: [T('Kronk num saber o que fazer c’a mão.', 'Kronk not know what to do with the hand.')] },
        { id: 'costas', gesto: true, txt: T('Pôr a mão nas costas de Ikk.', 'Put your hand on Ikk’s back.'), aoEscolher: (st) => { st.f.romance = true; }, resultado: [T('Mão de Kronk cobrir as costas de Ikk toda. Ikk dormir. Ikk chegar mais perto. Num acordar.', 'Kronk hand cover all of Ikk back. Ikk sleeping. Ikk come closer, sleeping.')] },
      ] } },

    // ===================================================== PARTE IV · A CIDADE QUE ZUMBE
    { id: 'i4', parte: T('Parte IV', 'Part IV'), zona: 'marcha', fundo: { img: IMG('cartao-4'), dim: .6 },
      cartao: { num: T('Parte IV', 'Part IV'), nome: T('A Cidade que Zumbe', 'The City That Hums'), epigrafe: T('Uma cidade inteira que um dia foi o meu lar, e que fazia o mesmo som.', 'A whole city that was once my home, and it made the same sound.'), fonte: T('Aheryn', 'Aheryn') } },

    { id: 'd01', zona: 'marcha', fundo: { img: IMG('d01-marcha'), dim: .45, clima: 'poeira' }, capitular: true,
      sons: [{ sfx: 'zumbido-torres', p: 3, v: .35 }],
      texto: [
        T('Todo mundo andar quieto atrás de {ah}. O velho andar na frente. Pisar torto. Beber.', 'Everyone walk quiet behind {ah}. The old one walk in front, stepping crooked. Drink.'),
        se(viaLuz, T('Pele do velho sem luz nenhuma.', 'Old one skin with no light at all.')),
        se(bebeu2, T('Cabeça de Kronk bater. Sol bater dentro da cabeça. Pote grande. Ruim.', 'Kronk head pound. Sun pound inside the head. Big pot. Bad.')),
        V('D13', T('Quieto, mas num ser silêncio. Zumbido estranho no ouvido de Kronk. Baixo. Igual mosca presa dentro da cabeça.', 'Quiet, but not silence. Strange hum in Kronk ear. Low. Like a fly stuck inside the head.')),
      ],
      escolha: { id: 'zumbido', pergunta: T('O zumbido', 'The hum'), opcoes: [
        { id: 'reclamar', fala: true, txt: T('KRONK OUVIR COISA ESTRANHA NO OUVIDO. RGHH.', 'KRONK HEAR STRANGE THING IN EAR. RGHH.'),
          resultado: [Q('ikk', T('— Ikk também. Barulho ruim!', '— Ikk too. Noise bad!')), T('Gup bater na própria orelha. As cria bater na orelha, uma atrás da outra.', 'Gup hit his own ear. The cubs hit their ears, one after the other.'),
            T('O velho virar. Olhar as cria bater na orelha.', 'The old one turn. Look at the cubs hitting their ears.'), Q('ah', T('— Vocês também ouvem?', '— You hear it too?')), T('Os Grakh balançar a cabeça.', 'The Grakh nod.'), T('O velho respirar comprido. Kronk ver o ombro do velho descer.', 'The old one breathe long. Kronk see the old one shoulder come down.'), Q('ah', T('— Pensei que fosse só eu.', '— I thought it was only me.')), T('— SER O QUÊ?', '— BE WHAT?'), Q('ah', T('— A cidade. Estamos perto. — Ele virar pra frente e andar.', '— The city. We are close. — He turn to the front and walk.'))] },
        { id: 'quieto', silencio: true, txt: T('Ficar quieto.', 'Stay quiet.'),
          resultado: [T('Ikk bater na orelha. Gup bater na orelha. As cria também.', 'Ikk hit her ear. Gup hit his ear. The cubs too.'),
            T('O velho virar. Olhar as cria bater na orelha.', 'The old one turn. Look at the cubs hitting their ears.'), Q('ah', T('— Vocês também ouvem?', '— You hear it too?')), T('Os Grakh balançar a cabeça.', 'The Grakh nod.'), T('O velho respirar comprido. Kronk ver o ombro do velho descer.', 'The old one breathe long. Kronk see the old one shoulder come down.'), Q('ah', T('— Pensei que fosse só eu.', '— I thought it was only me.')), T('— SER O QUÊ?', '— BE WHAT?'), Q('ah', T('— A cidade. Estamos perto. — Ele virar pra frente e andar.', '— The city. We are close. — He turn to the front and walk.'))] },
      ] } },

    { id: 'd02', zona: 'marcha', fundo: { img: IMG('d01-marcha'), dim: .5, clima: 'poeira' },
      texto: [
        T('O velho falar baixo. Mas todo mundo ouvir.', 'The old one speak low. But everyone hear.'),
        Q('ah', T('— Escutem todos. Estamos chegando a um território extremamente perigoso, para mim principalmente e, por consequência, para todos nós.', '— Listen, all of you. We are coming into extremely dangerous ground, for me above all and, because of that, for all of us.')),
        se(apoio, Q('ah', T('— Como combinamos: eu vou na frente, e vocês me seguem a cem passos. Se eu disser parem, vocês param. Se eu disser corram, vocês correm. Se eu disser ataquem, vocês atacam. Posso contar com vocês?', '— As we agreed: I go in front, and you follow me a hundred steps behind. If I say stop, you stop. If I say run, you run. If I say attack, you attack. Can I count on you?'))),
        se(lider, Q('ah', T('— Kronk, peço mais uma vez que me escute, e que faça todos me obedecerem. Eu vou na frente, e vocês me seguem a cem passos. Se eu disser parem, param. Se eu disser corram, correm. Se eu disser ataquem, atacam. Posso contar com você?', '— Kronk, I ask you once more to listen to me, and to make them all obey me. I go in front, and you follow a hundred steps behind. If I say stop, stop. If I say run, run. If I say attack, attack. Can I count on you?'))),
        T('Cem passo. Kronk contar c’os dedo. Dedo acabar. Contar os dedo do pé. Acabar também. Cem passo ser muita mão.', 'A hundred steps. Kronk count with fingers. Fingers run out. Count the toes. Run out too. A hundred steps be many hands.'),
      ],
      escolha: { id: 'plano', pergunta: T('Os cem passos', 'The hundred steps'), opcoes: [
        { id: 'concordar', fala: true, txt: (st) => (disseNome(st) ? T('SIM. GRAKH FAZER O QUE AHERYN DIZER.', 'YES. GRAKH DO WHAT AHERYN SAY.') : T('SIM. GRAKH FAZER O QUE O VELHO DIZER.', 'YES. GRAKH DO WHAT THE OLD ONE SAY.')), af: { ah: 1 }, aoEscolher: (st) => { st.f.plano = 'velho'; },
          resultado: [Q('ah', T('— Obrigado. — Ele virar pra frente. — Cem passos. Contem com os pés, não com as mãos.', '— Thank you. — He turn to the front. — A hundred steps. Count with your feet, not your hands.'))] },
        { id: 'discordar', fala: true, txt: T('KRONK DECIDIR PELOS GRAKH. SE CORRER OU LUTAR.', 'KRONK DECIDE FOR THE GRAKH. IF RUN OR FIGHT.'), aviso: AV.ah, aoEscolher: (st) => { st.f.plano = 'kronk'; },
          resultado: [T('O velho olhar Kronk. Olhar de bicho que num baixar o olho.', 'The old one look at Kronk. Look of a beast that not lower its eyes.'), T('Depois virar pra frente e andar.', 'Then turn to the front and walk.')] },
      ] } },

    { id: 'd03', zona: 'floresta', fundo: { img: IMG('d03-floresta-morta'), dim: .45, clima: 'poeira' },
      texto: [
        T('O deserto parar de ser deserto. De um passo pro outro.', 'The desert stop being desert. From one step to the next.'),
        T('Árvore. Capim. Kronk nunca ver tanta árvore junta. Tudo meio morto. Podre.', 'Trees. Grass. Kronk never see so many trees together. All half dead. Rotten.'),
        { t: T('O velho parar do lado dum lago que feder. Cheiro de caça morta queimada no sol.', 'The old one stop beside a lake that stink. Smell of dead game burned in the sun.'), cheiro: 'agua-podre' },
        Q('ah', T('— O meu povo transformou o deserto em floresta, e a areia em água. Tudo com magia, que dura até hoje. — Ele olhar o lago. — Mais ou menos.', '— My people turned the desert into forest, and sand into water. All of it by magic, which lasts to this day. — He look at the lake. — More or less.')),
        T('Pakk correr pra água, c’a boca aberta. Sede de muito sol.', 'Pakk run to the water, mouth open. Thirst of many suns.'),
      ],
      escolha: { id: 'lago', pergunta: T('Pakk no lago', 'Pakk at the lake'), opcoes: [
        { id: 'segurar', gesto: true, txt: T('Segurar Pakk pelo braço.', 'Hold Pakk by the arm.'), af: { pakk: 1 },
          resultado: [T('Mão de Kronk fechar no braço de Pakk. Braço todo dentro da mão. Pakk parar. Olhar a mão. Num puxar.', 'Kronk hand close on Pakk arm. Whole arm inside the hand. Pakk stop. Look at the hand. Not pull.')] },
        { id: 'cheirar', gesto: true, txt: T('Cheirar a água c’Pakk.', 'Smell the water with Pakk.'), af: { pakk: 1 },
          resultado: [T('Kronk agachar na beira. Pakk agachar igual. Os dois cheirar. Pakk fazer a cara de Kronk. Num beber.', 'Kronk crouch at the edge. Pakk crouch the same. Both smell. Pakk make Kronk face. Not drink.')] },
      ] } },

    { id: 'd03b', zona: 'floresta', fundo: { img: IMG('cartao-4'), dim: .45, clima: 'poeira' },
      texto: [T('Lá na frente, pedra alta que num ser só pedra. Pedra cortada, c’risco, igual cabana de Grakh, mas alta, lisa, sem fim pra cima. O zumbido ficar mais forte.', 'Far ahead, tall stone that not be only stone. Stone cut, with scratches, like a Grakh hut, but tall, smooth, no end going up. The hum get stronger.')] },

    { id: 'd04', zona: 'cidade', fundo: { img: IMG('d04-cidade'), dim: .45 },
      cenaPortao: { p: 7, ate: 7, cena: 'praca' },   // o jogo "Pisar onde Kronk pisar" (praca10.js)
      sons: [{ fundoT: { video: VID('oficina-tacets'), img: IMG('d04-oficina'), dim: .42 }, p: 2 }, { sfx: 'oficina', p: 3, v: .6 }, { fundoT: { video: VID('tacet-vira'), img: IMG('d04-olhar'), dim: .42, som: 'tacet-vira-video', somV: .8 }, p: 7 }, { sfx: 'tacet-passos', p: 9, v: .7 }, { sfx: 'compasso-quatro', p: 12, v: .7 }],
      texto: [
        { t: T('A pedra do muro ser lisa igual água parada. Kronk ver Kronk na pedra. Grande. Kronk num gostar.', 'The wall stone be smooth like still water. Kronk see Kronk in the stone. Big. Kronk not like it.'), voz: 'D14' },
        T('O velho entrar primeiro, pela sombra do muro. Os Grakh esperar. Cem passo. Depois ir, em fila, perto do muro. As cria de mão dada. Pakk no fim da fila, do lado de Kronk, andar igual Kronk.', 'The old one go in first, through the wall shadow. The Grakh wait. A hundred steps. Then go, in a line, close to the wall. The cubs holding hands. Pakk at the end of the line, beside Kronk, walk like Kronk.'),
        T('Na praça, bronze. Muito bronze.', 'In the square, bronze. Much bronze.'),
        V('D15', T('Bronze carregar pedaço de bronze. Braço. Perna. Cabeça lisa. Bronze segurar o braço de outro bronze, e um terceiro pôr uma pedra redonda no joelho dele. Bronze juntar bronze. Bronze fazer bronze.', 'Bronze carry pieces of bronze. Arm. Leg. Smooth head. Bronze hold another bronze arm, and a third put a round stone in its knee. Bronze join bronze. Bronze make bronze.')),
        T('Numa fila, bronze parado, sem olho aceso. Sem braço, alguns. Sem cabeça, outros.', 'In a row, bronze standing still, no eyes lit. No arm, some. No head, others.'),
        T('O velho passar do lado deles. A um braço. Nenhum virar.', 'The old one pass beside them. An arm away. None turn.'),
        { t: T('Kronk cheirar. Nada. Bronze num cheirar.', 'Kronk smell. Nothing. Bronze not smell.'), voz: 'D16', cheiro: 'bronze' },
        T('Um bronze parar de trabalhar.', 'One bronze stop working.'),
        T('Virar a cara lisa. O olho acender.', 'Turn its smooth face. The eye light up.'),
        T('Os que andar, andar em três. Um, dois, três, e o silêncio. O silêncio virar passo.', 'The ones walking, walk in three. One, two, three, and the silence. The silence become a step.'),
        V('D17', T('Todas as cara lisa virar. Pra Kronk.', 'All the smooth faces turn. To Kronk.')),
        T('Pro velho, nenhuma.', 'To the old one, none.'),
        Q('ah', T('— CORRAM! — o velho gritar. — Para a escada!', '— RUN! — the old one shout. — To the stairs!')),
      ] },

    { id: 'd05a', se: (st) => st.f.plano !== 'kronk', zona: 'cidade', fundo: { img: IMG('d05-praca-corrida'), dim: .45, clima: 'poeira' },
      sons: [{ sfx: 'grakh-correm', p: 0, v: .6 }],
      texto: [
        T('Os Grakh correr na hora. Igual o velho dizer. Sem esperar.', 'The Grakh run at once. As the old one say. No waiting.'),
        T('Os velho levar as cria pela mão. Ikk levar uma cria no braço. Pakk correr na frente de Kronk.', 'The old ones take the cubs by the hand. Ikk carry a cub in her arm. Pakk run in front of Kronk.'),
        T('Todo mundo chegar na escada. Kronk chegar por último.', 'Everyone reach the stairs. Kronk arrive last.'),
      ] },

    { id: 'd05b', se: (st) => st.f.plano === 'kronk', zona: 'cidade', fundo: { img: IMG('d05-praca-corrida'), dim: .45, clima: 'poeira' },
      sons: [{ sfx: 'compasso-quatro', p: 1, v: .7 }],
      texto: [
        T('Os Grakh num correr. Olhar Kronk. Esperar Kronk dizer.', 'The Grakh not run. Look at Kronk. Wait for Kronk to say.'),
        T('O bronze vir.', 'The bronze come.'),
      ],
      escolha: { id: 'ordem', pergunta: T('Os Grakh olhar Kronk', 'The Grakh look at Kronk'), opcoes: [
        { id: 'correr', fala: true, voz: 'C-correr', txt: T('CORRER!', 'RUN!'), aoEscolher: (st) => { st.f.mortos = ['dois velhos', 'Pakk']; }, fundo: { img: IMG('d05-degrau-vazio'), dim: .4 },
          resultado: [
            T('Os Grakh correr. Tarde.', 'The Grakh run. Late.'),
            T('O bronze chegar nos de trás. Bronze num desviar: o que ficar na frente, bronze tirar.', 'The bronze reach the ones at the back. Bronze not turn aside: what stand in front, bronze remove.'),
            T('Dois velho num chegar na escada.', 'Two old ones not reach the stairs.'),
            T('Pakk estar no fim da fila, do lado de Kronk, porque Pakk andar igual Kronk. Pakk correr igual Kronk. Perna de Pakk ser curta.', 'Pakk be at the end of the line, beside Kronk, because Pakk walk like Kronk. Pakk run like Kronk. Pakk legs be short.'),
            V('D18', T('Cheiro de Pakk parar.', 'Pakk smell stop.')),
          ] },
        { id: 'lutar', fala: true, voz: 'C-lutar', txt: T('LUTAR!', 'FIGHT!'), aoEscolher: (st) => { st.f.mortos = [tukkVivo(st) ? 'Tukk' : 'Rruk', 'três velhos', 'Pakk']; st.f.velhoMorto = true; }, fundo: { img: IMG('d05-praca-pau'), dim: .4, chao: true },
          resultado: [
            T('{VELHO} levantar o pau de andar e ir pro bronze. Três velho ir junto. Porque Kronk mandar.', '{VELHO} raise his walking stick and go at the bronze. Three old ones go with him. Because Kronk command.'),
            T('Pau quebrar no bronze. Bronze num sentir.', 'Stick break on the bronze. Bronze not feel.'),
            T('{VELHO} cair. Os três velho cair.', '{VELHO} fall. The three old ones fall.'),
            T('Pakk ir atrás de {VELHO}, c’um pau pequeno, igual Kronk ir atrás de Hessa.', 'Pakk go after {VELHO}, with a small stick, the way Kronk go after Hessa.'),
            V('D18', T('Cheiro de Pakk parar.', 'Pakk smell stop.')),
            T('Os velho caído no caminho. Bronze parar pra tirar um por um.', 'The old ones lie in the way. Bronze stop to move them, one by one.'),
            T('Ikk puxar as cria pra escada. Ikk gritar.', 'Ikk pull the cubs to the stairs. Ikk shout.'),
            T('As outra cria descer. Nenhuma ficar na praça.', 'The other cubs go down. Not one stay in the square.'),
          ] },
      ] } },

    { id: 'd06', zona: 'escada', fundo: { img: IMG('d06-gup-degrau'), dim: .42 },
      sons: [{ sfx: 'escada-descer', p: 1, v: .55 }],
      texto: [
        T('A escada descer pro chão, igual boca. Embaixo, escuro.', 'The stairs go down into the ground, like a mouth. Below, dark.'),
        se(ninguemMorreu, T('As cria descer. Ikk descer c’uma cria no braço. Os velho descer.', 'The cubs go down. Ikk go down carrying a cub. The old ones go down.')),
        se(morreu, T('As cria descer de mão dada. A última cria c’a mão aberta. Ninguém segurar.', 'The cubs go down hand in hand. The last cub with an open hand. Nobody hold it.')),
        se(segurou, T('Os velho que sobrar descer. {VELHO} num estar.', 'The old ones who are left go down. {VELHO} not be there.')),
        se(correuTarde, T('Os velho que sobrar descer. Ikk descer, olhar pra trás.', 'The old ones who are left go down. Ikk go down, look back.')),
        T('Gup parar no primeiro degrau. Olhar Kronk.', 'Gup stop on the first step. Look at Kronk.'),
        se(C('no VI, o Kronk deu a maça da Hessa ao Gup', (st) => esc6(st, 'maca') === 'gup'), T('Gup segurar a maça de Hessa c’os dois braço. Querer ficar.', 'Gup hold Hessa mace with both arms. Want to stay.')),
      ],
      escolha: { id: 'degrau', pergunta: T('Gup olhar Kronk', 'Gup looks at Kronk'), opcoes: [
        { id: 'ir', fala: true, voz: 'C-ir', txt: T('IR.', 'GO.'), aviso: AV.gup, resultado: [T('Gup ir. Num olhar pra trás.', 'Gup go. Not look back.')] },
        { id: 'depois', fala: true, voz: 'C-depois', txt: T('KRONK IR DEPOIS.', 'KRONK GO AFTER.'), af: { gup: 1 }, aviso: AV.gup,
          resultado: [
            se(C('no VI, o Kronk prometeu ao Gup: “KRONK VOLTAR.”', (st) => prometeu(st, 'voltar')), T('Gup ir. Num olhar pra trás. Kronk dizer voltar uma vez. Kronk voltar.', 'Gup go. Not look back. Kronk say come back one time. Kronk come back.')),
            se(C('sem a promessa do VI', (st) => !prometeu(st, 'voltar')), T('Gup ir. Olhar pra trás. Outra vez. Ikk puxar Gup pela mão.', 'Gup go. Look back. Again. Ikk pull Gup by the hand.')),
          ] },
        { id: 'rugir', gesto: true, txt: T('Rugir.', 'Roar.'), af: { gup: -1 }, aviso: AV.gup, resultado: [T('Gup assustar e correr escada abaixo. Kronk nunca rugir pra Gup antes.', 'Gup startle and run down the stairs. Kronk never roar at Gup before.')] },
      ] } },

    // ===================================================== PARTE V · FICAR ATRÁS
    { id: 'i5', parte: T('Parte V', 'Part V'), zona: 'escada', fundo: { img: IMG('e01-alto-da-escada'), dim: .6 },
      cartao: { num: T('Parte V', 'Part V'), nome: T('Ficar Atrás', 'Staying Behind'), epigrafe: T('— Hoje não. Maior num morrer antes de crescer.', '— Not today. Biggest not die before he grow.'), fonte: T('o velho, no morro, quando Kronk tinha treze secas', 'the old one, on the hill, when Kronk was thirteen dry seasons') } },

    { id: 'e01', zona: 'escada', fundo: { img: IMG('e01-alto-da-escada'), dim: .42 }, capitular: true,
      sons: [{ sfx: 'tacet-passos', p: 0, v: .55 }],
      texto: [
        T('Kronk ficar no alto da escada. Atrás, o escuro e o som dos Grakh descer. Na frente, o passo dos bronze.', 'Kronk stay at the top of the stairs. Behind, the dark and the sound of the Grakh going down. In front, the bronze step.'),
        T('No morro, nas treze seca, muita mão segurar Kronk atrás. Hoje Kronk ficar atrás sozinho.', 'On the hill, at thirteen dry seasons, many hands hold Kronk back. Today Kronk stay back alone.'),
        se(segurou, T('Na praça, os velho segurar bronze. Menos bronze vir.', 'In the square, the old ones hold the bronze. Less bronze come.')),
        V('D19', T('Ninguém segurar. Kronk ficar porque Kronk querer.', 'Nobody hold. Kronk stay because Kronk want.')),
        se(lider, T('Kronk mandar nos Grakh. Quem mandar, ficar por último.', 'Kronk command the Grakh. Who command, stay last.')),
        se(apoio, T('O velho mandar correr. O velho num mandar Kronk ficar.', 'The old one say run. The old one not say Kronk stay.')),
        T('Kronk descer atrás dos Grakh até o primeiro lugar grande, lá embaixo. Chão liso. Os Grakh passar e correr pro fundo. Kronk parar no meio do chão. Esperar.', 'Kronk go down behind the Grakh to the first big place, below. Smooth floor. The Grakh pass and run to the far end. Kronk stop in the middle of the floor. Wait.'),
      ] },

    { id: 'e02', zona: 'escada', fundo: { img: IMG('escada-plate'), dim: .5 },
      texto: [
        V('D20', T('O primeiro bronze chegar no alto da escada. Um, dois, três. Silêncio.', 'The first bronze reach the top of the stairs. One, two, three. Silence.')),
      ],
      minijogo: 'escada', jogoId: 'escada', mgDica: T('Bronze não sua. Ouça os passos: três, e um silêncio.', 'Bronze does not sweat. Listen to the steps: three, then a silence.'),
      aoTerminar: (st, r) => { st.f.escada = r || {}; },
      depois: [
        T('O último bronze cair em pedaço. O passo dos bronze parar.', 'The last bronze fall in pieces. The bronze step stop.'),
        T('Longe, lá em cima, mais passo de bronze. Muito. Vir.', 'Far, up above, more bronze steps. Many. Come.'),
        T('Kronk virar as costa pra escada e correr pro fundo.', 'Kronk turn his back on the stairs and run to the far end.'),
      ] },

    { id: 'e03', zona: 'escada', fundo: { video: VID('porta-luz'), img: IMG('e03-porta'), dim: .35 },
      sons: [{ sfx: 'luz', p: 3, v: .7 }, { fn: () => window.__clarao && window.__clarao(), p: 3 }, { sfx: 'farol', p: 6, v: .6 }],
      texto: [
        T('Kronk correr. No fundo do lugar grande, o velho esperar sozinho, do lado duma porta de pedra lisa, aberta, mais alta que Kronk em cima de Kronk.', 'Kronk run. At the far end of the big place, the old one wait alone, beside a door of smooth stone, open, taller than Kronk on top of Kronk.'),
        Q('ah', T('— Passe!', '— Through!')),
        T('Kronk passar. O velho pôr as duas mão na pedra.', 'Kronk go through. The old one put both hands on the stone.'),
        V('D21', T('E o velho acender.', 'And the old one light up.')),
        se(semLuz, T('Kronk nunca ver o velho aceso. Testa, pescoço, peito, braço. Linha de luz debaixo da pele, igual raiz de fogo. A luz encher o lugar grande até a escada.', 'Kronk never see the old one lit. Forehead, neck, chest, arm. Lines of light under the skin, like roots of fire. The light fill the big place up to the stairs.')),
        se(viaLuz, T('Kronk ver luz no velho de noite, pouca. Nunca ver assim. Testa, pescoço, peito, braço. Linha de luz debaixo da pele, igual raiz de fogo. A luz encher o lugar grande até a escada.', 'Kronk see light on the old one at night, a little. Never see like this. Forehead, neck, chest, arm. Lines of light under the skin, like roots of fire. The light fill the big place up to the stairs.')),
        T('Peito de Kronk esquentar.', 'Kronk chest grow warm.'),
        { t: T('A porta fechar. Pedra encontrar pedra, sem som. Nas linha da porta, a mesma luz do velho correr. Depois apagar.', 'The door close. Stone meet stone, without sound. In the door’s lines, the same light as the old one run. Then go out.'), sfx: 'porta-lumae', v: .7 },
        T('O velho apagar. Cair sentado. Respirar rápido.', 'The old one go out. Fall sitting. Breathe fast.'),
        Q('ah', T('— Isso não vai segurá-los por muito tempo. Eles quebram portas. Foi o que fizeram na noite em que o meu povo morreu. — Ele levantar. — E eu acabei de acender como um farol. Vão vir mais. Andem.', '— That will not hold them long. They break doors. It is what they did on the night my people died. — He get up. — And I have just lit up like a beacon. More will come. Walk.')),
      ] },

    { id: 'e04', zona: 'galerias', fundo: { img: IMG('e04-escuro'), dim: .42, lado: 'dir' },
      texto: [
        T('No escuro, o velho falar sozinho. Comprido. Kronk ouvir pedaço.', 'In the dark, the old one talk alone. Long. Kronk hear pieces.'),
        Q('ah', T('— …a um braço deles, e não viraram… e todos para ele… o fio… alguma coisa ficou…', '— …an arm’s length from them, and they did not turn… all of them to him… the thread… something stayed…')),
        T('— VELHO FALAR C’QUEM?', '— OLD ONE TALK WITH WHO?'),
        Q('ah', T('— Comigo. Velhos falam sozinhos. — Ele parar. Olhar Kronk de cima a baixo, igual Hessa olhar Kronk pequeno. — Os Tacets não me viram, Kronk. Passei a um braço deles. Viraram para você.', '— With myself. Old men talk to themselves. — He stop. Look Kronk up and down, the way Hessa look at Kronk small. — The Tacets did not see me, Kronk. I passed an arm’s length from them. They turned to you.')),
        Q('ah', T('— Quando te puxei de volta, você me disse que era brasa. Acho que um pouco dela veio junto. — Ele encostar a mão no peito de Kronk. — Quente. Você não sente mais o frio, não é?', '— When I pulled you back, you told me you were an ember. I think a little of it came with you. — He lay his hand on Kronk chest. — Warm. You don’t feel the cold anymore, do you?')),
        se(C('no IX, a mão do Kronk apertou a do velho (maoKronk)', (st) => !!c9(st).maoKronk), T('Mão do velho pequena. Kronk conhecer essa mão. Do vale.', 'Old one hand small. Kronk know this hand. From the valley.')),
      ],
      escolha: { id: 'maoPeito', pergunta: T('A mão do velho no peito', 'The old one’s hand on the chest'), opcoes: [
        { id: 'segurar', gesto: true, depois: 'segura', txt: T('Segurar a mão do velho no peito.', 'Hold the old one’s hand on the chest.'), af: { ah: 1 }, aviso: AV.ah,
          resultado: [T('Mão de Kronk cobrir a mão do velho. Velho deixar. Debaixo das duas mão, quente.', 'Kronk hand cover the old one hand. Old one let it. Under the two hands, warm.')] },
        { id: 'deixar', gesto: true, txt: T('Deixar a mão dele ali.', 'Leave his hand there.'),
          resultado: [T('O velho tirar a mão. Olhar a mão.', 'The old one take his hand away. Look at the hand.')] },
      ] } },

    { id: 'e04b', zona: 'galerias', fundo: { img: IMG('e04-escuro'), dim: .45, lado: 'dir' },
      texto: [
        T('Kronk pensar. Noite fria. As cria encostar. Kronk num sentir.', 'Kronk think. Cold night. The cubs press close. Kronk not feel.'),
        { t: T('— NUM SENTIR.', '— NOT FEEL.'), voz: 'C-num-sentir' },
        Q('ah', T('— Eles caçam o que acende. Caçam o meu povo há mais de um século. — Ele rir sem riso. — Agora você tem a mesma maldição que eu. Sinto muito.', '— They hunt what lights up. They have hunted my people for more than a century. — He laugh without laughing. — Now you carry the same curse I do. I am sorry.')),
      ],
      escolha: { id: 'maldicao', pergunta: T('A maldição', 'The curse'), opcoes: [
        { id: 'igual', fala: true, voz: (st) => (disseNome(st) ? 'C-igual-nome' : 'C-igual'), txt: (st) => (disseNome(st) ? T('KRONK E AHERYN IGUAL AGORA.', 'KRONK AND AHERYN SAME NOW.') : T('KRONK E VELHO IGUAL AGORA.', 'KRONK AND OLD ONE SAME NOW.')), af: { ah: 1 }, aviso: AV.ah,
          resultado: [Q('ah', T('— Igual.', '— The same.')), T('Ele rir. De verdade, desta vez. Dente pequeno, todo pra fora.', 'He laugh. For real, this time. Small teeth, all showing.')] },
        { id: 'amassar', fala: true, txt: T('KRONK AMASSAR BRONZE. TODO.', 'KRONK CRUSH BRONZE. ALL.'), af: { lider: 1 }, aviso: AV.ah,
          resultado: [se(C('não mandou lutar na praça', (st) => st.escolhas.ordem !== 'lutar'), Q('ah', T('— Você amassou seis. Faltam algumas centenas.', '— You crushed six. A few hundred to go.'))), se(segurou, Q('ah', T('— Você amassou cinco. Os seus velhos levaram o resto. Faltam algumas centenas.', '— You crushed five. Your old ones took the rest. A few hundred to go.'))), T('Ele encostar a mão no peito de Kronk outra vez. Mão num pesar quase nada.', 'He lay his hand on Kronk chest again. Hand weigh almost nothing.'), Q('ah', T('— Um de cada vez, então. — Ele tirar a mão e voltar a andar.', '— One at a time, then. — He take his hand away and walk again.'))] },
        { id: 'escolher', fala: true, txt: T('MALDIÇÃO SER O QUÊ?', 'CURSE BE WHAT?'), af: { ah: 1 }, aviso: AV.ah,
          resultado: [
            Q('ah', T('— É quando alguém te persegue por uma coisa que você não escolheu ser.', '— It is when someone hunts you for something you did not choose to be.')),
            T('— KRONK ESCOLHER VOLTAR?', '— KRONK CHOOSE TO COME BACK?'),
            T('O velho calar.', 'The old one go quiet.'),
            Q('ah', T('— Não. Fui eu que escolhi por você.', '— No. I chose for you.')),
            se(C('no IX, o Kronk disse: “FOGO ERA BOM.”', (st) => esc9(st, 'k1') === 'onde'), T('— FOGO ERA BOM.', '— FIRE WAS GOOD.')),
            se(C('no IX, o Kronk disse: “FOGO ERA BOM.”', (st) => esc9(st, 'k1') === 'onde'), T('O velho baixar a cabeça. — Eu sei. Você me disse.', 'The old one lower his head. — I know. You told me.')),
            se(C('no IX, o Kronk não disse isso', (st) => esc9(st, 'k1') !== 'onde'), T('Kronk pensar. Ronco ser bom de comer.', 'Kronk think. Rumble be good to eat.')),
          ] },
      ] } },

    { id: 'e04c', se: (st) => (st.f.mortos && st.f.mortos.length) || st.f.lider === 'kronk', zona: 'galerias', fundo: { img: IMG('e04-escuro'), dim: .45, lado: 'dir' },
      texto: [
        se(morreu, T('Kronk pensar no Pakk. Pakk andar igual Kronk. Agora num andar.', 'Kronk think of Pakk. Pakk walk like Kronk. Now not walk.')),
        se(morreu, Q('ah', T('— Não foi você que os matou, Kronk. — Ele dizer isso c’o olho no chão.', '— It was not you who killed them, Kronk. — He say it looking at the ground.'))),
        se(segurou, T('— KRONK MANDAR LUTAR.', '— KRONK SAY FIGHT.')),
        se(correuTarde, T('— GRAKH ESPERAR KRONK.', '— GRAKH WAIT FOR KRONK.')),
        { se: morreu, t: T('O velho num responder. Andar do lado de Kronk. Kronk olhar pra trás. Ninguém pisar onde Kronk pisar.', 'The old one not answer. Walk beside Kronk. Kronk look back. Nobody step where Kronk step.'), sfx: 'passos-um', v: .7 },
        se(lider, Q('ah', T('— Você manda neles. Lá em cima eu vi: eles olham para você antes de olhar para mim. Não vou disputar isso. Só me deixe escolher os caminhos.', '— You lead them. Up there I saw it: they look at you before they look at me. I will not fight you for it. Just let me choose the roads.'))),
        se(lider, T('— VELHO ESCOLHER CAMINHO. KRONK ESCOLHER O RESTO.', '— OLD ONE CHOOSE ROAD. KRONK CHOOSE THE REST.')),
        se(lider, Q('ah', T('— É justo.', '— That is fair.'))),
      ] },

    // ===================================================== PARTE VI · DEBAIXO
    { id: 'i6', parte: T('Parte VI', 'Part VI'), zona: 'galerias', fundo: { img: IMG('f01-galeria'), dim: .6 },
      cartao: { num: T('Parte VI', 'Part VI'), nome: T('Debaixo', 'Below'), epigrafe: T('— Bichos de casca dura. Nada saborosos.', '— Hard-shelled things. Nothing tasty.'), fonte: T('o velho da luz, na última noite em cima da terra', 'the old one of light, on the last night above the ground') } },

    { id: 'f01', zona: 'galerias', fundo: { img: IMG('f01-galeria'), dim: .42 }, capitular: true,
      texto: [
        V('D22', T('Debaixo da terra num ter sol. Kronk contar sono.', 'Under the earth no sun. Kronk count sleeps.')),
        T('Primeiro sono. Pedra lisa, comprida, sem fim. Nas parede, risco de luz fraca. Igual a pele do velho quando o velho pensar.', 'First sleep. Smooth stone, long, no end. On the walls, scratches of faint light. Like the old one skin when the old one think.'),
        T('Segundo sono. Água pingar. Uma cria chorar baixo. Ikk cantar pra cria, sem palavra.', 'Second sleep. Water drip. A cub cry low. Ikk sing to the cub, without words.'),
        { se: pakkVivo, t: T('Pakk andar no escuro atrás de Kronk. Pisar onde Kronk pisar. Kronk parar, Pakk parar.', 'Pakk walk in the dark behind Kronk. Step where Kronk step. Kronk stop, Pakk stop.'), sfx: 'passos-dois', v: .7 },
        T('O odre do velho acabar no segundo sono. Ele sacudir o odre vazio perto do ouvido. Guardar.', 'The old one skin run out on the second sleep. He shake the empty skin by his ear. Put it away.'),
        T('Terceiro sono. Atrás, longe, nada. Nenhum passo de bronze. O velho parar toda hora e ficar quieto, a cabeça baixa. Depois andar.', 'Third sleep. Behind, far, nothing. No bronze step. The old one stop all the time and stay quiet, head down. Then walk.'),
        se(morreu, T('Antes de dormir, uma velha tirar cinza dum couro. Cinza do último fogo, de cima da terra. Esfregar no braço de Kronk.', 'Before sleep, an old one take ash out of a hide. Ash of the last fire, from above the ground. Rub it on Kronk arm.')),
      ],
      escolha: { id: 'cinza', se: (st) => !!(st.f.mortos && st.f.mortos.length), pergunta: T('A cinza no braço', 'The ash on the arm'), opcoes: [
        { id: 'deixar', gesto: true, txt: T('Deixar a cinza ficar.', 'Let the ash stay.'), resultado: [T('Cinza fria no braço. A velha ir embora.', 'Cold ash on the arm. The old one go away.')] },
        { id: 'devolver', gesto: true, txt: T('Esfregar cinza no braço dela também.', 'Rub ash on her arm too.'), resultado: [T('Kronk pegar cinza c’dois dedo. Esfregar no braço da velha. Ela olhar o braço. Depois sentar do lado de Kronk.', 'Kronk take ash with two fingers. Rub it on the old one arm. She look at the arm. Then sit down beside Kronk.')] },
      ] } },

    { id: 'f02', zona: 'galerias', fundo: (st) => ({ img: IMG({ gup: 'f02-gup-casca', kronk: 'f02-kronk-casca', ikk: 'f02-ikk-escuro' }[st.escolhas.casca] || 'f01-galeria'), dim: .42 }),
      aoEntrar: (st, h) => { h.mudaFome(45); },
      texto: [
        T('Quarto sono. Carne de Ronco acabar. Barriga falar.', 'Fourth sleep. Rumble meat run out. Belly speak.'),
        T('§GRRUM.', '§GRRUM.'),
        { t: T('Cheiro novo no escuro. Bicho. Muito. Pedra molhada e casca.', 'New smell in the dark. Beast. Many. Wet stone and shell.'), cheiro: 'casca' },
        T('Gup pôr o nariz no chão. Cheirar igual Kronk.', 'Gup put his nose to the ground. Sniff like Kronk.'),
      ],
      escolha: { id: 'casca', pergunta: T('O bicho de casca', 'The shelled beast'), opcoes: [
        { id: 'gup', gesto: true, txt: T('Deixar o Gup achar.', 'Let Gup find it.'), af: { gup: 2 }, aviso: AV.gup, fundo: { img: IMG('f02-gup-casca'), dim: .42 },
          resultado: [T('Gup seguir o nariz. Torto. Depois reto. Gup achar.', 'Gup follow his nose. Crooked. Then straight. Gup find it.'), T('O bicho morder a mão de Gup. Gup num chorar. Bater no bicho c’uma pedra. Igual Kronk.', 'The beast bite Gup hand. Gup not cry. Hit the beast with a stone. Like Kronk.'), T('Gup erguer o bicho pra todo mundo ver. Igual Kronk erguer Gup, pequeno.', 'Gup lift the beast up for everyone to see. Like Kronk lift Gup, small.')] },
        { id: 'kronk', barriga: true, txt: T('ACHAR. QUEBRAR.', 'FIND. CRACK.'), fome: -10, fundo: { img: IMG('f02-kronk-casca'), dim: .42 }, som: 'casca-quebra',
          resultado: [T('Kronk achar mais. Apertar. Casca estalar. Dentro, carne mole, branca.', 'Kronk find more. Squeeze. Shell crack. Inside, soft meat, white.')] },
        { id: 'ikk', gesto: true, txt: T('Chamar a Ikk.', 'Call Ikk.'), af: { ikk: 1 }, fundo: { img: IMG('f02-ikk-escuro'), dim: .42 },
          resultado: [T('Ikk ver no escuro melhor que Kronk. Flecha prender o bicho no chão. Kronk quebrar a casca.', 'Ikk see in the dark better than Kronk. Arrow pin the beast to the ground. Kronk crack the shell.')] },
      ] } },

    { id: 'f02b', zona: 'galerias', fundo: { img: IMG('f02-kronk-casca'), dim: .45 },
      texto: [
        T('Carne branca. Mole. Fria.', 'White meat. Soft. Cold.'),
        T('Kronk comer. Ruim.', 'Kronk eat. Bad.'),
        Q('ah', T('— Eu avisei — o velho dizer.', '— I warned you — the old one say.')),
        { t: T('— RUIM.', '— BAD.'), voz: 'C-ruim' },
        Q('ah', T('— Eu disse que não era saboroso.', '— I said it was not tasty.')),
        T('— VELHO DIZER. KRONK COMER IGUAL.', '— OLD ONE SAY. KRONK EAT ANYWAY.'),
      ],
      comer: { antes: 1, aoFim: (st, h) => { h.mudaFome(-35); } } },

    { id: 'f03', zona: 'sono', fundo: { img: IMG('f03-velho-encostado'), dim: .42 },
      texto: [
        T('Quinto sono. Pedra fria. As cria encostar em Kronk.', 'Fifth sleep. Cold stone. The cubs press against Kronk.'),
        T('O velho da luz sentar perto também.', 'The old one of light sit close too.'),
        Q('ah', T('— Por causa do frio — ele dizer.', '— Because of the cold — he say.')),
        se(apoio, T('Kronk chegar pro lado. Caber o velho.', 'Kronk move over. Room for the old one.')),
        se(lider, T('Quem mandar, esquentar.', 'Who command, keep warm.')),
      ],
      escolha: { id: 'escuro', pergunta: T('No escuro', 'In the dark'), opcoes: [
        { id: 'hessa', fala: true, txt: T('VELHO CONHECER HESSA. HESSA SER COMO, ANTES?', 'OLD ONE KNOW HESSA. HESSA BE HOW, BEFORE?'), af: { ah: 1 },
          resultado: [
            se(C('no V, a Hessa confiava no velho e ele cuidou do braço dela', (st) => c5(st).hessaFaixa === 'confianca' && !!c5(st).cuidouHessa), Q('ah', T('— Ela me deixou passar graxa no braço dela e não fez um som. Depois me disse, na minha língua, que eu era lento.', '— She let me put grease on her arm and did not make a sound. Then she told me, in my own tongue, that I was slow.'))),
            se(C('no V, a Hessa respeitava o velho (ou confiava, sem ele ter cuidado do braço dela)', (st) => c5(st).hessaFaixa === 'respeito' || (c5(st).hessaFaixa === 'confianca' && !c5(st).cuidouHessa)), Q('ah', T('— Ela aprendia tudo olhando. Eu mostrava uma vez, ela fazia melhor. Nunca agradeceu, e eu nunca esperei que agradecesse.', '— She learned everything by watching. I showed her once, she did it better. She never thanked me, and I never expected her to.'))),
            se(C('no V, a Hessa era neutra, fria ou hostil com o velho (ou sem o V)', (st) => !['confianca', 'respeito'].includes(c5(st).hessaFaixa)), Q('ah', T('— Ela não gostava de mim. Mas ficava perto quando eu trabalhava. Acho que queria ver o que eu fazia antes de decidir.', '— She did not like me. But she stayed near when I worked. I think she wanted to see what I did before she decided.'))),
            T('Kronk guardar o que o velho dizer de Hessa. Igual guardar cheiro.', 'Kronk keep what the old one say of Hessa. Same as keep smell.'),
          ] },
        { id: 'mesa', se: (st) => sabe(st) === 'tudo', fala: true, txt: T('MAIOR AINDA SENTAR NA MESA?', 'BIGGEST STILL SIT AT THE TABLE?'), af: { ah: 1 },
          resultado: [Q('ah', T('— Não sei, Kronk. E espero não ver tão cedo. Da última vez, voltei com o cabelo assim. — Ele puxar uma mecha branca. — E você voltou quente. Os dois pagamos alguma coisa.', '— I don’t know, Kronk. And I hope not to see it again soon. Last time I came back with my hair like this. — He pull a white lock. — And you came back warm. We both paid something.')), T('Kronk pegar a mecha branca. Cheirar. Cabelo, só.', 'Kronk take the white lock. Sniff. Hair, only.'), T('— VELHO DORMIR.', '— OLD ONE SLEEP.'), T('O velho rir baixo. Fechar o olho.', 'The old one laugh low. Close his eyes.')] },
        { id: 'fio', se: (st) => sabe(st) === 'fio', fala: true, txt: T('VELHO VER O FIO AGORA?', 'OLD ONE SEE THE THREAD NOW?'), af: { ah: 1 },
          resultado: [Q('ah', T('— Não procurei. — Ele puxar uma mecha branca. — Da última vez, voltei com o cabelo assim. E você voltou quente. Os dois pagamos alguma coisa.', '— I have not looked. — He pull a white lock. — Last time I came back with my hair like this. And you came back warm. We both paid something.')), T('Kronk pegar a mecha branca. Cheirar. Cabelo, só.', 'Kronk take the white lock. Sniff. Hair, only.'), T('— VELHO DORMIR.', '— OLD ONE SLEEP.'), T('O velho rir baixo. Fechar o olho.', 'The old one laugh low. Close his eyes.')] },
        { id: 'mentir', se: (st) => sabe(st) === 'nada', fala: true, txt: T('VELHO VER COISA LÁ. KRONK CHEIRAR, NO VALE.', 'OLD ONE SEE THING THERE. KRONK SMELL IT, IN THE VALLEY.'), af: { ah: 1 },
          resultado: [Q('ah', T('— Vi. Um dia eu conto. — Ele puxar uma mecha branca. — Paguei com isto. E você voltou quente.', '— I did. One day I will tell you. — He pull a white lock. — I paid with this. And you came back warm.')), T('— KRONK ESPERAR.', '— KRONK WAIT.'), T('O velho balançar a cabeça. Encostar em Kronk e fechar o olho.', 'The old one nod. Lean on Kronk and close his eyes.')] },
        { id: 'lua', se: (st) => !!c6(st).lua21, fala: true, txt: T('DIA COMIDO SER LUA?', 'DAY EATEN BE MOON?'), af: { ah: 1 },
          resultado: [
            T('O velho virar a cabeça pra Kronk.', 'The old one turn his head to Kronk.'),
            Q('ah', T('— Fui eu que disse isso à Hessa, quando você ainda cabia nas mãos dela. Ela não acreditou numa palavra. Pelo jeito, guardou.', '— I was the one who told Hessa that, when you still fitted in her hands. She did not believe a word. It seems she kept it.')),
            T('Hessa guardar. Igual Kronk guardar cheiro.', 'Hessa keep it. Same as Kronk keep smell.'),
          ] },
        { id: 'cheirar', gesto: true, txt: T('Ensinar o velho a cheirar.', 'Teach the old one to smell.'), af: { ah: 2 },
          resultado: [
            T('— VELHO CHEIRAR.', '— OLD ONE SMELL.'),
            T('O velho cheirar.', 'The old one smell.'),
            Q('ah', T('— Cheira a pedra.', '— It smells of stone.')),
            T('— NUM SER SÓ PEDRA. ÁGUA, LÁ. BICHO DE CASCA, LÁ. GUP, AQUI.', '— NOT BE ONLY STONE. WATER, THERE. SHELL BEAST, THERE. GUP, HERE.'),
            T('O velho fechar o olho. Cheirar outra vez.', 'The old one close his eyes. Smell again.'),
            Q('ah', T('— Gup cheira a… Gup.', '— Gup smells of… Gup.')),
            T('Kronk rir. Riso curto. Igual Dorgh.', 'Kronk laugh. Short laugh. Like Dorgh.'),
          ] },
        { id: 'dormir', silencio: true, txt: T('Dormir.', 'Sleep.'),
          resultado: [T('O velho ficar encostado. Quando Kronk acordar, o velho sentado, olho aberto. Kronk passar a mão na frente. O velho num ver.', 'The old one stay leaning. When Kronk wake, the old one sitting, eyes open. Kronk pass hand in front. The old one not see.')] },
      ] } },

    // ===================================================== PARTE VII · MEDO SEM DONO
    { id: 'i7', parte: T('Parte VII', 'Part VII'), zona: 'galerias', fundo: { img: IMG('g01-tunel'), dim: .6 },
      cartao: { num: T('Parte VII', 'Part VII'), nome: T('Medo Sem Dono', 'Fear With No Owner'), epigrafe: T('Voltaremos com o veio antes do degelo.', 'We will return with the vein before the thaw.'), fonte: T('juramento gravado na parede de um túnel Verthane', 'oath carved on the wall of a Verthane tunnel') } },

    { id: 'g01', zona: 'galerias', fundo: { img: IMG('g01-tunel'), dim: .42 }, capitular: true,
      texto: [
        T('Sexto sono. Na parede lisa, um buraco que num ser liso. Pedra quebrada. Pó no chão.', 'Sixth sleep. In the smooth wall, a hole that not be smooth. Broken stone. Dust on the ground.'),
        { t: T('Cheiro de pedra nova. Suor. Suor de bicho que Kronk num conhecer. E suor frio. Muito.', 'Smell of new stone. Sweat. Sweat of a beast Kronk not know. And cold sweat. Much.'), voz: 'D23', cheiro: 'pedra-gente' },
        T('O velho passar a mão nos risco da parede do buraco. Risco fundo, em fila. Igual os risco da Laje. Mas num ser risco de contar sol.', 'The old one run his hand over the scratches in the hole’s wall. Deep scratches, in a row. Like the scratches at the Slab. But not scratches for counting suns.'),
        Q('ah', T('— Verthane. — Ele ler c’os dedo. — “Voltaremos com o veio antes do degelo.” É um juramento. Eles gravam o que juram.', '— Verthane. — He read with his fingers. — “We will return with the vein before the thaw.” It is an oath. They carve what they swear.')),
        T('Lá dentro do buraco, pedra caída tampar tudo.', 'Inside the hole, fallen stone block everything.'),
        Q('ah', T('— Cavaram até aqui procurando metal. O túnel caiu atrás deles. — O velho olhar o buraco. — Não voltaram.', '— They dug this far looking for metal. The tunnel fell in behind them. — The old one look at the hole. — They did not go back.')),
        T('— VERTHANE SER O QUÊ?', '— VERTHANE BE WHAT?'),
        Q('ah', T('— Gente de pedra. Vivem embaixo da terra, cavando. Vendem metal a Redom. Se quebram um juramento, a pedra deles apodrece por dentro, e eles morrem.', '— Stone people. They live under the earth, digging. They sell metal to Redom. If they break an oath, their stone rots from the inside, and they die.')),
        T('Gente de pedra c’promessa.', 'Stone people with promises.'),
      ] },

    { id: 'g02', zona: 'ossuario', fundo: { img: IMG('g02-ossos'), dim: .42 },
      texto: [
        T('Kronk andar mais. A parede lisa acabar. Lugar grande, redondo, debaixo da terra. No chão, osso. Muito osso.', 'Kronk walk more. The smooth wall end. Big place, round, under the ground. On the floor, bones. Many bones.'),
        T('Osso fino, comprido. Osso de gente igual o velho. Deitado junto, encostado, um abraçado no outro. Grande, pequeno, junto.', 'Thin bones, long. Bones of people like the old one. Lying together, leaning, one holding the other. Big, small, together.'),
        T('Cheiro de morto, num ter mais. Velho demais. Só pó.', 'Smell of the dead, none anymore. Too old. Only dust.'),
        T('Mas no ar, perto, suor frio. Vivo. Kronk num ver de quem.', 'But in the air, close, cold sweat. Alive. Kronk not see whose.'),
        T('O velho ajoelhar no meio dos osso. Pegar um osso pequeno. Pôr de volta no lugar dele.', 'The old one kneel among the bones. Pick up a small bone. Put it back in its place.'),
        Q('ah', T('— Desceram para cá na noite do Apagar. Os que conseguiram. — A voz dele sair baixa. — Eu estava lá em cima, escondido. Eles estavam aqui embaixo, esperando alguém.', '— They came down here on the night of the Putting Out. The ones who could. — His voice come out low. — I was up there, hiding. They were down here, waiting for someone.')),
        se(C('no VI, o jogador guardou o “cheiro de Dorgh falar de noite”', (st) => narizVI(st, 'dorgh-noite')), { t: T('Kronk cheirar o velho. Cheiro de Dorgh falar de noite. No velho. Primeira vez.', 'Kronk smell the old one. Dorgh-talk-at-night smell. On the old one. First time.'), voz: 'D24', cheiro: 'dorgh-noite' }),
        se(C('sem esse cheiro guardado no VI', (st) => !narizVI(st, 'dorgh-noite')), V('D24b', T('Kronk cheirar o velho. Suor frio. No velho. Primeira vez.', 'Kronk smell the old one. Cold sweat. On the old one. First time.'))),
        se(C('perguntou ao velho se ele tinha medo (c02a)', (st) => !!st.f.perguntou_medo), T('No fogo, suor frio no velho, nenhum. Agora ter.', 'At the fire, cold sweat on the old one, none. Now there is.')),
      ],
      escolha: { id: 'ossos', pergunta: T('O velho ajoelhado', 'The old one kneeling'), opcoes: [
        { id: 'mao', gesto: true, txt: T('Pôr a mão no ombro do velho.', 'Put your hand on the old one’s shoulder.'), af: { ah: 1 },
          resultado: [T('O velho num olhar. Pôr a mão dele em cima da mão de Kronk. Mão fria. Pequena.', 'The old one not look. Put his hand on top of Kronk hand. Cold hand. Small.')] },
        { id: 'esperar', silencio: true, txt: T('Esperar de pé.', 'Wait, standing.'),
          resultado: [T('Igual na fila do poço. O velho levantar quando o velho querer.', 'Like in the well line. The old one get up when the old one want.')] },
        { id: 'perguntar', fala: true, txt: T('VELHO ESCONDER POR QUÊ?', 'OLD ONE HIDE WHY?'), af: { ah: 1 },
          resultado: [T('O velho num responder logo.', 'The old one not answer at once.'), Q('ah', T('— Porque eu tive medo, Kronk.', '— Because I was afraid, Kronk.')), T('— MEDO.', '— FEAR.'), Q('ah', T('— Medo.', '— Fear.')), T('O velho levantar. Limpar o pó do joelho.', 'The old one get up. Wipe the dust from his knee.')] },
      ] } },

    { id: 'g03', zona: 'medo', fundo: { img: IMG('medo-tabuleiro'), dim: .5 },
      sons: [{ sfx: 'assobio-lamina', p: 0, v: .8 }],
      texto: [
        T('Lá no escuro, um som.', 'Out in the dark, a sound.'),
        T('Lâmina no ar. Fina. Igual no morro, nas treze seca. Igual no vale.', 'Blade in the air. Thin. Like on the hill, at thirteen dry seasons. Like in the valley.'),
        T('Assobio.', 'Whistle.'),
        T('As cria gritar. Uma cria correr pro escuro.', 'The cubs scream. A cub run into the dark.'),
        { t: T('Kronk virar. Cheirar. De onde vir o assobio: nada. Pedra. Pó. Som de Assobio. Cheiro de Assobio, nenhum.', 'Kronk turn. Smell. Where the whistle come from: nothing. Stone. Dust. Whistle sound. Whistle smell, none.'), cheiro: 'quase-assobio' },
        T('Do outro lado, de onde num vir som nenhum: suor frio. Pedra. E uma coisa pesada. Andar rápido. Rápido demais.', 'On the other side, where no sound come from: cold sweat. Stone. And something heavy. Walk fast. Too fast.'),
        V('D25', T('Ouvido mentir. Nariz num mentir.', 'Ear lie. Nose not lie.')),
      ] },

    { id: 'g04', zona: 'medo', fundo: { video: VID('possuido-escuro'), img: IMG('medo-tabuleiro'), dim: .5 },
      texto: [T('No escuro, a pedra andar.', 'In the dark, the stone walk.')],
      minijogo: 'medo', jogoId: 'medo', mgDica: T('O som mente. O cheiro não.', 'The sound lies. The smell does not.'),
      aoTerminar: (st, r) => { st.f.medo = r || {}; },
      depois: [] },

    { id: 'g05', zona: 'ossuario', fundo: { img: IMG('g05-ultimo'), dim: .42 },
      sons: [{ sfx: 'expulsao', p: 1, v: .7 }, { sfx: 'verthane-ultimo', p: 7, v: .7 }],
      texto: [
        T('O último ser o mais novo. Pedra da pele ainda lisa no rosto. Rachada no resto.', 'The last one be the youngest. Stone of his skin still smooth on the face. Cracked on the rest.'),
        T('O velho tirar o medo de dentro dele. O medo sair igual ar.', 'The old one take the fear out of him. The fear come out like air.'),
        T('Suor frio sair junto. Ficar só cheiro de pedra.', 'Cold sweat go out with it. Only stone smell stay.'),
        T('O Verthane abrir o olho. Olho preto, sem branco. Agora parado. Olhar Kronk.', 'The Verthane open his eyes. Black eyes, no white. Still now. Look at Kronk.'),
        T('O Verthane abrir a boca. Falar comprido, numa língua que rolar igual pedra. Kronk num entender nada.', 'The Verthane open his mouth. Speak long, in a tongue that roll like stone. Kronk understand nothing.'),
        T('O velho ajoelhar do lado dele. Ouvir até o fim.', 'The old one kneel beside him. Listen to the end.'),
        Q('ah', T('— Ele jurou que voltaria — o velho dizer, baixo.', '— He swore he would go back — the old one say, low.')),
        T('O Verthane parar.', 'The Verthane stop.'),
        V('D26', T('Kronk voltar. Gente de pedra num voltar.', 'Kronk come back. Stone people not come back.')),
      ] },

    { id: 'g06', zona: 'ossuario', fundo: { img: IMG('g06-depois'), dim: .45 },
      texto: [
        T('Silêncio. As cria encostadas. Os quatro Verthane no chão, parados. Gente de pedra num levantar mais.', 'Silence. The cubs pressed close. The four Verthane on the floor, still. Stone people not get up anymore.'),
        T('Kronk cheirar os quatro. Pedra. Suor de Verthane. Suor frio, nenhum.', 'Kronk smell the four. Stone. Verthane sweat. Cold sweat, none.'),
        T('Bicho c’medo suar frio. Kronk saber desde pequeno, na caça.', 'Beast with fear sweat cold. Kronk know since small, in the hunt.'),
        T('Nos Verthane, suor frio muito. O velho puxar, e o suor frio sair junto. Medo entrar neles. Medo sair. Medo num ser dos Verthane. Num ser de ninguém.', 'On the Verthane, much cold sweat. The old one pull, and the cold sweat go out with it. Fear go into them. Fear go out. Fear not be the Verthane’s. Not be anybody’s.'),
        T('— MEDO SEM DONO.', '— FEAR WITH NO OWNER.'),
        T('O velho repetir.', 'The old one repeat it.'),
        Q('ah', T('— Medo sem dono. É um nome melhor que todos os que eu conheço.', '— Fear with no owner. It is a better name than any I know.')),
        se(C('no IX, o velho contou tudo da mesa (kronkSabe = tudo)', (st) => sabe(st) === 'tudo'), Q('ah', T('— Os quatro da mesa repartiram entre si o que se sente: a ordem, a fome, o segredo, a medida. O medo ficou de fora. Medo sem dono fica, junta, igual água no fundo de um poço, e um dia anda sozinho. Entra em quem estiver sentindo o mesmo.', '— The four at the table shared out among themselves what can be felt: order, hunger, secrecy, measure. Fear was left out. Fear with no owner stays, gathers, like water at the bottom of a well, and one day it walks on its own. It gets into whoever is feeling the same thing.'))),
        se(C('no IX, o velho contou só o fio, ou nada (ou sem o IX)', (st) => sabe(st) !== 'tudo'), Q('ah', T('— Há coisas que se sentem e que ninguém reclama como suas. O medo é a maior delas. Fica, junta, igual água no fundo de um poço, e um dia anda sozinho. Entra em quem estiver sentindo o mesmo.', '— There are things that are felt and that no one claims as their own. Fear is the biggest of them. It stays, gathers, like water at the bottom of a well, and one day it walks on its own. It gets into whoever is feeling the same thing.'))),
        Q('ah', T('— Aqui embaixo, o meu povo teve medo uma noite inteira, e morreu tendo. Os Verthane chegaram presos, no escuro, no meio dos ossos. Sentiram o mesmo. Foi a porta.', '— Down here my people were afraid for a whole night, and died that way. The Verthane arrived trapped, in the dark, among the bones. They felt the same thing. That was the door.')),
        T('Kronk pensar. As cria perto de Kronk. Medo sem dono num entrar nelas.', 'Kronk think. The cubs near Kronk. Fear with no owner not get into them.'),
        Q('ah', T('— Você foi o único que não correu para som nenhum, Kronk.', '— You were the only one who didn’t run to any sound, Kronk.')),
        Q('ah', T('— Não sentiu medo? Nenhum?', '— You felt no fear? None?')),
        T('Kronk levar o braço no nariz.', 'Kronk lift his arm to his nose.'),
      ],
      escolha: { id: 'suor', pergunta: T('Suor frio em Kronk?', 'Cold sweat on Kronk?'), opcoes: [
        { id: 'suor', fala: true, txt: T('SUOR FRIO EM KRONK TAMBÉM. POUCO.', 'COLD SWEAT ON KRONK TOO. LITTLE.'), af: { ah: 1 },
          resultado: [T('O velho balançar a cabeça, devagar.', 'The old one nod, slow.'), Q('ah', T('— Então você é mais parecido comigo do que eu pensava.', '— Then you are more like me than I thought.')),
            { t: T('Lá no fundo, muito longe, um som. Ferro bater na pedra. Um golpe. Outro. Depois nada.', 'Far down, very far, a sound. Iron hit stone. One blow. Another. Then nothing.'), sfx: 'picareta-longe', v: .7 }, T('Kronk cheirar. Longe demais.', 'Kronk smell. Too far.'), Q('ah', T('— Vamos pelo caminho de cima — o velho dizer.', '— We take the upper way — the old one say.'))] },
        { id: 'nada', fala: true, txt: T('SUOR FRIO EM KRONK, NENHUM.', 'COLD SWEAT ON KRONK, NONE.'),
          resultado: [Q('ah', T('— Eu acredito. — Ele olhar o escuro. — E não sei se isso é bom.', '— I believe you. — He look at the dark. — And I do not know if that is good.')),
            { t: T('Lá no fundo, muito longe, um som. Ferro bater na pedra. Um golpe. Outro. Depois nada.', 'Far down, very far, a sound. Iron hit stone. One blow. Another. Then nothing.'), sfx: 'picareta-longe', v: .7 }, T('Kronk cheirar. Longe demais.', 'Kronk smell. Too far.'), Q('ah', T('— Vamos pelo caminho de cima — o velho dizer.', '— We take the upper way — the old one say.'))] },
        { id: 'crias', fala: true, txt: T('KRONK NUM CHEIRAR KRONK. KRONK CHEIRAR AS CRIA.', 'KRONK NOT SMELL KRONK. KRONK SMELL THE CUBS.'), af: { ah: 1 },
          resultado: [T('O velho pegar uma cria que dormir encostada nele e passar pra Kronk. Sem uma palavra.', 'The old one take a cub sleeping against him and pass it to Kronk. Without a word.'),
            { t: T('Lá no fundo, muito longe, um som. Ferro bater na pedra. Um golpe. Outro. Depois nada.', 'Far down, very far, a sound. Iron hit stone. One blow. Another. Then nothing.'), sfx: 'picareta-longe', v: .7 }, T('Kronk cheirar. Longe demais.', 'Kronk smell. Too far.'), Q('ah', T('— Vamos pelo caminho de cima — o velho dizer.', '— We take the upper way — the old one say.'))] },
      ] } },

    // a travessia: depois dos Verthane, os sonos que passam (a galeria é longa; o mapa dá ~1.000 km)
    { id: 'g07', zona: 'galerias', fundo: { img: IMG('f01-galeria'), dim: .45 },
      texto: [
        T('Depois dos Verthane, o escuro ficar quieto. Muito sono.', 'After the Verthane, the dark go quiet. Many sleeps.'),
        T('Bicho de casca, todo sono. Gup achar c’o nariz. Ikk prender c’a flecha. Kronk quebrar. Ruim, todo sono.', 'Shell beast, every sleep. Gup find it with his nose. Ikk pin it with an arrow. Kronk crack it. Bad, every sleep.'),
        T('Água pingar da pedra. As cria aprender a lamber a parede.', 'Water drip from the stone. The cubs learn to lick the wall.'),
        T('O velho andar na frente, parar, ouvir. Às vez voltar e pegar outro buraco. Atrás, nenhum passo de bronze.', 'The old one walk in front, stop, listen. Sometimes go back and take another hole. Behind, no bronze step.'),
        T('— BRONZE NUM VIR.', '— BRONZE NOT COME.'),
        Q('ah', T('— Não. — O velho ficar c’a mão na parede. — Um Tacet não dorme e não desiste. Já deviam ter quebrado aquela porta. Eu preferia ouvi-los.', '— No. — The old one keep his hand on the wall. — A Tacet does not sleep and does not give up. They should have broken that door by now. I would rather hear them.')),
        T('Ele tirar a mão da parede. Andar mais rápido.', 'He take his hand off the wall. Walk faster.'),
        T('As cria parar de chorar no escuro. Andar c’a mão na parede, igual o velho.', 'The cubs stop crying in the dark. Walk with a hand on the wall, like the old one.'),
        se(pakkVivo, T('Pakk querer quebrar casca igual Kronk. Apertar. Casca num quebrar. Pakk morder a casca e dente de Pakk lascar. Kronk rir, Pakk rir junto.', 'Pakk want to crack shell like Kronk. Squeeze. Shell not crack. Pakk bite the shell and Pakk tooth chip. Kronk laugh, Pakk laugh with him.')),
        T('Kronk contar sono c’os dedo. Uma mão. Duas mão. Dedo acabar. Kronk começar de novo.', 'Kronk count sleeps on his fingers. One hand. Two hands. Fingers run out. Kronk start again.'),
      ] },

    // ===================================================== PARTE VIII · O BRANCO
    { id: 'i8', parte: T('Parte VIII', 'Part VIII'), zona: 'neve', fundo: { img: IMG('h01-saida'), dim: .6, clima: 'cinza' },
      cartao: { num: T('Parte VIII', 'Part VIII'), nome: T('O Branco', 'The White'), epigrafe: T('— Ir pro frio.', '— Go to the cold.'), fonte: T('o que os Grakh fazem quando a areia expulsa', 'what the Grakh do when the sand drives them out') } },

    { id: 'h01', zona: 'neve', fundo: { img: IMG('h01-saida'), dim: .35, clima: 'cinza' }, capitular: true,
      sons: [{ sfx: 'neve-lingua', p: 4, v: .5 }],
      texto: [
        T('Sete mão de sono. O ar mudar. O cheiro mudar.', 'Seven hands of sleeps. The air change. The smell change.'),
        { t: T('Cheiro que Kronk nunca cheirar. Frio que cheirar. Água que num molhar.', 'Smell Kronk never smell. Cold that smell. Water that not wet.'), voz: 'D27', cheiro: 'gelo' },
        T('Escada subir. Luz no alto. Branca. Luz demais.', 'Stairs go up. Light at the top. White. Too much light.'),
        { t: T('Lá fora, tudo branco. Chão branco. Céu branco. Coisa branca cair do céu, pequena.', 'Outside, all white. White ground. White sky. White things fall from the sky, small.'), fundo: { video: VID('neve-crias'), img: IMG('h02-vento'), dim: .35, clima: 'cinza' } },
        T('As cria parar na porta. Uma cria pôr a língua pra fora. Coisa branca derreter na língua. A cria rir. Depois todas.', 'The cubs stop at the doorway. One cub put its tongue out. White thing melt on the tongue. The cub laugh. Then all of them.'),
        se(pakkVivo, T('Pakk num pôr a língua. Olhar Kronk primeiro. Kronk num pôr. Pakk num pôr.', 'Pakk not put his tongue out. Look at Kronk first. Kronk not put. Pakk not put.')),
        T('No último degrau, o velho puxar o ar, comprido.', 'On the last step, the old one pull in the air, long.'),
        Q('ah', T('— Gelunah. — Baixo, só pra ele.', '— Gelunah. — Low, only for himself.')),
      ] },

    { id: 'h02', zona: 'neve', fundo: (st) => ({ img: IMG(faixaIkk(st) === 'perto' ? 'h02-ikk-neve' : 'h02-vento'), dim: .4, clima: 'cinza' }),
      texto: [
        T('O frio bater. As cria tremer. Os velho tremer. Ikk tremer. O velho da luz num tremer. O velho rir.', 'The cold strike. The cubs shake. The old ones shake. Ikk shake. The old one of light not shake. The old one laugh.'),
        T('O frio num bater em Kronk.', 'The cold not strike Kronk.'),
        T('As cria correr pra Kronk. Todas. Gup subir no ombro.', 'The cubs run to Kronk. All of them. Gup climb onto his shoulder.'),
        se(perto, T('Ikk encostar em Kronk. Num dizer que ser por causa do frio.', 'Ikk lean against Kronk. Not say it be because of the cold.')),
        se(naoPerto, T('Ikk encostar em Kronk.', 'Ikk lean against Kronk.')),
        se(naoPerto, Q('ikk', T('— Frio — ela dizer.', '— Cold — she say.'))),
      ],
      escolha: { id: 'ikkNeve', pergunta: T('Ikk encostar', 'Ikk leans close'), opcoes: [
        { id: 'pulso', gesto: true, txt: T('Esfregar o pulso no pescoço de Ikk.', 'Rub your wrist on Ikk’s neck.'), af: { ikk: 1 },
          resultado: [
            se(perto, T('Ikk fechar o olho. Esfregar o pulso dela no pescoço de Kronk.', 'Ikk close her eyes. Rub her wrist on Kronk neck.')),
            se(amiga, T('Ikk parar. Depois esfregar o dela no de Kronk, rápido. E olhar pro branco.', 'Ikk stop. Then rub hers on Kronk, fast. And look at the white.')),
            se(fria, T('Ikk afastar a cabeça. Mas num sair de perto.', 'Ikk pull her head away. But not leave his side.')),
          ] },
        { id: 'quieto', silencio: true, txt: T('Ficar quieto.', 'Stay still.'),
          resultado: [T('Ikk ficar. Neve cair nos dois.', 'Ikk stay. Snow fall on both.')] },
      ] } },

    { id: 'h03', zona: 'neve', fundo: { img: IMG('h03-glaciar'), dim: .38, clima: 'cinza' },
      texto: [
        T('Dois sol no branco. Kronk ir na frente. Atrás, todo mundo pisar no buraco do pé de Kronk.', 'Two suns in the white. Kronk go in front. Behind, everyone step in the hole of Kronk foot.'),
        T('Depois, gelo. Gelo azul, alto igual o muro da cidade. Cheio de buraco.', 'Then, ice. Blue ice, tall as the city wall. Full of holes.'),
        { t: T('Dos buraco, cheiro sair. Peixe velho. Gordura. Pedra molhada. E bicho grande.', 'Out of the holes, smell come. Old fish. Fat. Wet stone. And big beast.'), cheiro: 'aug' },
        Q('ah', T('— O Glaciar Oco. — Ele dizer isso pro gelo.', '— The Hollow Glacier. — He say it to the ice.')),
        T('Na boca do gelo, uma pedra cinza. Maior que Kronk.', 'At the mouth of the ice, a grey rock. Bigger than Kronk.'),
        { t: T('A pedra virar a cabeça.', 'The rock turn its head.'), fundo: { video: VID('glaciar-nuuk'), img: IMG('h03-glaciar'), dim: .38, clima: 'cinza', som: 'passos-aug', somV: .8 } },
        T('Musgo no ombro. Pelo no queixo, comprido, cheio de neve. Olho pequeno, fundo, igual buraco no gelo.', 'Moss on the shoulder. Hair on the chin, long, full of snow. Small eye, deep, like a hole in the ice.'),
        se(C('Gup, no VI, ouviu do Kronk: “KRONK.”', (st) => p21(st) === 'kronk'), T('Gup olhar a coisa grande. Baixinho: — Kronk.', 'Gup look at the big thing. Very low: — Kronk.')),
        se(C('Gup, no VI, ouviu do Kronk: “KRONK NUM SABER.”', (st) => p21(st) === 'naosabe'), Q('gup', T('— Kronk num saber — Gup dizer, baixinho.', '— Kronk not know — Gup say, very low.'))),
        se(C('Gup, no VI, ouviu do Kronk: “HESSA.”', (st) => p21(st) === 'hessa'), Q('gup', T('— Hessa — Gup dizer, baixinho.', '— Hessa — Gup say, very low.'))),
        se(C('Gup, no VI, ouviu do Kronk: “DIA COMIDO SER LUA.”', (st) => p21(st) === 'lua'), Q('gup', T('— Dia comido ser lua — Gup dizer, baixinho.', '— Day eaten be moon — Gup say, very low.'))),
        se(maiorSim, T('Kronk olhar a coisa grande. Endireitar as costa.', 'Kronk look at the big thing. Straighten his back.')),
        se(C('disse que é o Maior, e a Ikk está perto ou é amiga', (st) => st.f.maior === 'sim' && faixaIkk(st) !== 'fria'), Q('ikk', T('— Aqui Kronk num ser o maior — Ikk dizer. E rir, c’a cara na pele de Kronk.', '— Here Kronk not be the biggest — Ikk say. And laugh, with her face against Kronk skin.'))),
        se(maiorNao, T('Kronk rir. Kronk ser Kronk.', 'Kronk laugh. Kronk be Kronk.')),
        T('O velho parar na neve. Puxar o ar.', 'The old one stop in the snow. Pull in the air.'),
        Q('ah', T('— Nuuk.', '— Nuuk.')),
        T('Coisa grande ter nome. Nuuk.', 'Big thing have a name. Nuuk.'),
        // o que o Cap. I deixou entre o Aheryn e o Nuuk (P106)
        se(C('no I, o Aheryn prometeu a Nuuk que voltaria', (st) => c1e(st, 'promessa') === 'volto'), Q('nuuk', T('— PEQUENINO VOLTAR.', '— LITTLE ONE COME BACK.'))),
        se(C('no I, o Aheryn não prometeu voltar (ou sem o I)', (st) => c1e(st, 'promessa') !== 'volto'), Q('nuuk', T('— PEQUENINO.', '— LITTLE ONE.'))),
        T('Nuuk chamar o velho de pequenino.', 'Nuuk call the old one little one.'),
        se(C('no I, o Aheryn prometeu voltar e foi ao Glaciar se despedir (“UM DIA… COM PINGUIM.”)', (st) => c1e(st, 'promessa') === 'volto' && c1e(st, 'adeusNuuk') === 'glaciar'), Q('nuuk', T('— PINGUIM? — Ele olhar a mão vazia do velho.', '— PENGUIN? — He look at the old one empty hand.'))),
        se(C('no I, o Aheryn prometeu voltar e foi ao Glaciar se despedir (“UM DIA… COM PINGUIM.”)', (st) => c1e(st, 'promessa') === 'volto' && c1e(st, 'adeusNuuk') === 'glaciar'), Q('ah', T('— Nenhum, Nuuk. — Ele apontar pra trás, pros Grakh. — Trouxe outra coisa.', '— None, Nuuk. — He point behind him, at the Grakh. — I brought something else.'))),
        se(C('no I, o Aheryn deixou o trenó na porta para Nuuk achar', (st) => c1e(st, 'adeusNuuk') === 'treno'), Q('nuuk', T('— NUUK ACHAR TRENÓ. TRENÓ SEM PINGUIM.', '— NUUK FIND SLED. SLED NO PENGUIN.'))),
        se(C('no I, o Aheryn deixou o trenó na porta para Nuuk achar', (st) => c1e(st, 'adeusNuuk') === 'treno'), Q('ah', T('— Era para você achar. Foi o bilhete que eu soube escrever.', '— It was for you to find. It was the only note I knew how to write.'))),
        se(C('no I, o Aheryn foi embora sem se despedir de Nuuk', (st) => c1e(st, 'adeusNuuk') === 'nada'), Q('nuuk', T('— PEQUENINO IR. NUM DIZER.', '— LITTLE ONE GO. NOT SAY.'))),
        se(C('no I, o Aheryn foi embora sem se despedir de Nuuk', (st) => c1e(st, 'adeusNuuk') === 'nada'), Q('ah', T('— Não disse. Devia ter dito.', '— I did not. I should have.'))),
        se(C('no I, o Aheryn e o Nuuk fizeram o sinal de troca', (st) => ['sinal', 'esperar'].includes(c1e(st, 'sinal'))), T('O velho abrir a mão no peito. Virar a mão pra baixo. Nuuk fazer igual, devagar. Mão de Nuuk maior que o peito do velho.', 'The old one open his hand on his chest. Turn the hand down. Nuuk do the same, slow. Nuuk hand bigger than the old one chest.')),
        // Gromm: o destino dele depende de o Aheryn ter ajudado no Cap. I (dica antes de sair do aposento)
        se(C('no I, o Aheryn tinha ido ao Glaciar (qualquer rota com Gromm)', (st) => !!gromm(st)), Q('ah', T('— E Gromm?', '— And Gromm?'))),
        se(C('no I, o Aheryn disse a Gromm o que viu na ferida (“tire antes que ela feche”): Gromm VIVO', (st) => gromm(st) === 'vivo-precisa'), Q('nuuk', T('— GROMM TIRAR COISA ESCURA. ÁGUA DE GELO. GROMM VIVO.', '— GROMM TAKE OUT DARK THING. ICE WATER. GROMM ALIVE.'))),
        se(C('no I, o Aheryn avisou Gromm sobre a costela (“não se deite desse lado”): Gromm VIVO', (st) => gromm(st) === 'vivo-vaga'), Q('nuuk', T('— GROMM NUM DEITAR DO LADO RUIM. OSSO COLAR. GROMM VIVO.', '— GROMM NOT LIE ON BAD SIDE. BONE STICK. GROMM ALIVE.'))),
        se(C('Gromm VIVO (o Aheryn ajudou)', (st) => String(gromm(st)).startsWith('vivo')), Q('nuuk', T('— GROMM LEMBRAR PEQUENINO.', '— GROMM REMEMBER LITTLE ONE.'))),
        se(C('Gromm VIVO (o Aheryn ajudou)', (st) => String(gromm(st)).startsWith('vivo')), T('O velho soltar o ar devagar. Ombro do velho descer.', 'The old one let out his breath, slow. The old one shoulder go down.')),
        se(C('Gromm MORREU: o Aheryn viu a ferida e saiu sem ajudar', (st) => gromm(st) === 'morto'), Q('nuuk', T('— GROMM MORRER. BRONZE MATAR GROMM.', '— GROMM DIE. BRONZE KILL GROMM.'))),
        se(C('Gromm MORREU: o Aheryn viu a ferida e saiu sem ajudar', (st) => gromm(st) === 'morto'), Q('ah', T('— Eu vi. Devia ter dito a ele o que fazer.', '— I saw. I should have told him what to do.'))),
        se(C('Gromm MORREU: o Aheryn nem entrou no aposento', (st) => gromm(st) === 'morto-sem-ver'), Q('nuuk', T('— GROMM MORRER. BRONZE MATAR GROMM.', '— GROMM DIE. BRONZE KILL GROMM.'))),
        se(C('Gromm MORREU: o Aheryn nem entrou no aposento', (st) => gromm(st) === 'morto-sem-ver'), Q('ah', T('— Eu achei que era só a barriga. — Ele soltar o ar. — Não era.', '— I thought it was only the belly. — He let out his breath. — It was not.'))),
        se(C('Gromm MORREU', (st) => String(gromm(st)).startsWith('morto')), T('Nas costa de Nuuk, um dente comprido, amarelo, preso c’tripa. Do tamanho da perna de Kronk.', 'On Nuuk back, a long yellow tooth, tied with gut. The size of Kronk leg.')),
        se(C('Gromm MORREU', (st) => String(gromm(st)).startsWith('morto')), Q('nuuk', T('— NUUK CARREGAR DENTE DE GROMM.', '— NUUK CARRY GROMM TOOTH.'))),
        se(C('Gromm MORREU', (st) => String(gromm(st)).startsWith('morto')), T('O velho pôr a mão no dente. Nuuk ficar parado até o velho tirar.', 'The old one put his hand on the tooth. Nuuk stay still until he take it away.')),
        T('Depois Nuuk abaixar. Nariz de Nuuk perto do nariz de Kronk.', 'Then Nuuk bend down. Nuuk nose close to Kronk nose.'),
      ],
      escolha: { id: 'nuuk', pergunta: T('Nariz de Nuuk perto', 'Nuuk’s nose, close'), opcoes: [
        { id: 'cheirar', gesto: true, txt: T('Cheirar de volta.', 'Smell back.'), af: { ah: 1 },
          resultado: [
            T('Peixe velho. Pedra molhada. E embaixo de tudo, um cheiro que Kronk conhecer. Cheiro de Grakh. Velho. Muito velho.', 'Old fish. Wet stone. And under everything, a smell Kronk know. Grakh smell. Old. Very old.'),
            Q('nuuk', T('— GRAKH. MUITO INVERNO NUUK NUM CHEIRAR GRAKH.', '— GRAKH. MANY WINTER NUUK NOT SMELL GRAKH.')),
            Q('ah', T('— Os Grakh subiam até aqui, antes de Redom fechar o caminho do meio. Ele ainda se lembra.', '— The Grakh used to come up this far, before Redom closed the middle road. He still remembers.')),
          ] },
        { id: 'punho', gesto: true, txt: T('Bater o punho na neve.', 'Strike your fist on the snow.'),
          resultado: [
            T('Neve num fazer som. Só buraco.', 'Snow not make a sound. Only a hole.'),
            T('Nuuk olhar o buraco. Depois bater o punho dele do lado.', 'Nuuk look at the hole. Then strike his fist beside it.'),
            T('Buraco de Nuuk maior.', 'Nuuk hole bigger.'),
            se(C('o Pakk morreu na praça', (st) => (st.f.mortos || []).includes('Pakk')), T('As cria rir. Pakk num estar pra rir. Gup rir por dois.', 'The cubs laugh. Pakk not be there to laugh. Gup laugh for two.')),
            se(C('o Pakk está vivo', (st) => !(st.f.mortos || []).includes('Pakk')), T('As cria rir. Pakk bater o punho na neve também. Buraco pequeno.', 'The cubs laugh. Pakk strike his fist on the snow too. Small hole.')),
          ] },
        { id: 'nome', fala: true, txt: T('KRONK.', 'KRONK.'),
          resultado: [
            T('Nuuk pensar. Devagar. Muito devagar.', 'Nuuk think. Slow. Very slow.'),
            Q('nuuk', T('— NUUK.', '— NUUK.')),
            Q('nuuk', T('— MAIS UM PEQUENINO.', '— ONE MORE LITTLE ONE.')),
            T('Kronk nunca ser pequenino antes.', 'Kronk never be little one before.'),
          ] },
        { id: 'parado', silencio: true, txt: T('Ficar parado.', 'Stand still.'),
          resultado: [
            T('Nariz de Nuuk cheirar Kronk do pé até a cabeça. Devagar.', 'Nuuk nose smell Kronk from foot to head. Slow.'),
            Q('nuuk', T('— QUENTE.', '— WARM.')),
            Q('ah', T('— Ele também percebeu — o velho dizer, baixo.', '— He noticed too — the old one say, low.')),
          ] },
      ] } },

    { id: 'h04', zona: 'neveTema', fundo: { img: IMG('h04-boca'), dim: .35, kb: 'out', clima: 'cinza' }, fim: true,
      cenaPortao: { p: 5, ate: 5, cena: 'gelo' },   // cena viva "O vento na boca do gelo" (cena-viva10.js)
      texto: [
        T('Nuuk levantar. Olhar os Grakh tremer.', 'Nuuk rise. Look at the Grakh shiver.'),
        Q('nuuk', T('— PEQUENINO TER FRIO. ENTRAR.', '— LITTLE ONES HAVE COLD. COME IN.')),
        T('Nuuk entrar no gelo. O velho atrás. As cria atrás do velho, de mão dada. Ikk atrás das cria.', 'Nuuk go into the ice. The old one behind. The cubs behind the old one, holding hands. Ikk behind the cubs.'),
        T('Kronk ficar por último. Igual na escada.', 'Kronk stay last. Like on the stairs.'),
        T('O vento vir do norte, de frente.', 'The wind come from the north, head-on.'),
        V('D28', T('Kronk ficar na boca do gelo, na frente do vento. Igual c’Hessa, na última noite dela. Pro frio bater em Kronk primeiro.', 'Kronk stand at the mouth of the ice, in front of the wind. Like with Hessa, on her last night. So the cold hit Kronk first.')),
        V('D29', T('Frio bater. Num doer.', 'Cold strike. Not hurt.')),
        se(C('no VI, a frase para a Hessa ficou torta (“HESSA SER…”)', (st) => esc6(st, 'torta21') === 'torta'), T('Na boca de Kronk, a palavra que num vir pra Hessa. Vir agora.', 'In Kronk mouth, the word that not come for Hessa. Come now.')),
      ],
      escolha: { id: 'hessaSer', se: (st) => esc6(st, 'torta21') === 'torta', pergunta: T('HESSA SER…', 'HESSA BE…'), opcoes: [
        { id: 'dizer', fala: true, voz: 'C-hessa-ser', txt: T('HESSA SER MÃO QUE DAR.', 'HESSA BE GIVING HAND.'),
          resultado: [
            { t: T('Vento levar. Gup ouvir, de dentro do gelo.', 'Wind carry it. Gup hear, from inside the ice.'), cheiro: 'hessa' },
            se(C('no VI, o nariz deu à mão do Kronk o mesmo nome', (st) => narizVI(st, 'mao-kronk')), T('Kronk cheirar a própria mão. Mesmo cheiro.', 'Kronk smell his own hand. Same smell.')),
          ] },
        { id: 'engolir', silencio: true, txt: T('Num dizer.', 'Not say it.'),
          resultado: [T('Palavra ficar na boca de Kronk. Vento bater nos dente.', 'Word stay in Kronk mouth. Wind hit the teeth.')] },
      ] } },
  ],

  // ---------------------------------------------------------------- o que este capítulo deixa (regra 14: cada chave diz quem a lê)
  estadoFinal: (st) => ({
    maior: st.f.maior || null,          // lê: tela final; capítulos seguintes do Kronk (a pergunta do Maior continua, P69)
    maiorAntes: polo6(st),              // lê: tela final (a troca de polo, D24)
    lider: st.f.lider || 'aheryn',      // lê: capítulos seguintes do Kronk e do Aheryn (quem manda no bando, P9)
    plano: st.f.plano || 'velho',       // lê: tela final; capítulos seguintes (o velho lembra que o Kronk discordou)
    ordem: st.escolhas.ordem || null, mortos: st.f.mortos || [],   // lê: capítulos seguintes (quem falta no bando)
    promessa: ({ amassar: 'amassar', ja: 'amassar-ja', melhor: 'nenhuma' })[st.escolhas.promessa] || null,   // lê: capítulos seguintes da Laura (o Assobio) e do Kronk
    ikk: af(st, 'ikk'), ikkFaixa: faixaIkk(st), romance: !!st.f.romance,   // lê: capítulos seguintes do Kronk (o romance, P106)
    laco: af(st, 'ah'), gup: af(st, 'gup'), pakk: af(st, 'pakk'),          // lê: capítulos seguintes (Kronk e o velho; o Gup)
    bebeu: st.f.bebeu || 0, maldicao: st.escolhas.maldicao || null, maoPeito: st.escolhas.maoPeito || null,   // lê: capítulos seguintes do Aheryn (o vínculo)
    medoKronk: st.escolhas.suor || null, escuro: st.escolhas.escuro || null, hessaSer: st.escolhas.hessaSer || null,   // lê: tela final; capítulos seguintes do Kronk
    casca: st.escolhas.casca || null, pedaco: st.escolhas.pedaco || null,
    gromm: gromm(st),                   // lê: capítulos seguintes (Gromm vivo ou morto, conforme o Cap. I)
    nuuk: st.escolhas.nuuk || null,     // lê: capítulos seguintes (como o Kronk conheceu o Nuuk; os Aug)
    frioNaoBate: true, tacetsCacam: true,   // fixos: lê o resto do livro
    nariz: st.nariz.slice(),               // lê: o próximo capítulo do Kronk, qualquer que seja (o índice continua)
    jogos: st.jogos, escolhas: st.escolhas,
  }),

  // ---------------------------------------------------------------- pontuação escondida
  pontos: (st) => {
    const ch = st.jogos.chiado || {}, es = st.jogos.escada || {}, me = st.jogos.medo || {};
    const pc = Math.max(800, ch.pontos || 0), pe = Math.max(1000, es.pontos || 0), pm = Math.max(1000, me.pontos || 0);
    const partes = [['chiado', pc], ['escada', pe], ['medo', pm]];
    return { total: partes.reduce((a, [, v]) => a + v, 0), partes };
  },

  // ---------------------------------------------------------------- tela final (narrador fora da história)
  resumo: (st, lang) => {
    const t = (pt) => window.LIVRO.subst(lang === 'en' && window.LIVRO_EN[pt] != null ? window.LIVRO_EN[pt] : pt, st, (x) => (lang === 'en' && window.LIVRO_EN[x] != null ? window.LIVRO_EN[x] : x));
    const L1 = st.f.lider === 'kronk', M = st.f.maior === 'sim';
    const frase = L1 && M ? t(T('Kronk disse que era o Maior, e o bando acreditou. Na escada, ficou por último, porque é o que faz quem manda.', 'Kronk said he was the Biggest, and the band believed him. On the stairs he stayed last, because that is what the one who leads does.'))
      : L1 ? t(T('Kronk não disse que era o Maior. Disse que mandava. Ficou por último do mesmo jeito.', 'Kronk did not say he was the Biggest. He said he led. He stayed last all the same.'))
        : M ? t(T('Kronk achava que era o Maior e deixou o velho mandar. Os dois couberam no mesmo bando.', 'Kronk thought he was the Biggest and let the old man lead. Both fitted in the same band.'))
          : t(T('Kronk foi só Kronk. Ficou atrás porque quis, e ninguém precisou mandar.', 'Kronk was only Kronk. He stayed behind because he wanted to, and nobody had to tell him.'));
    const notas = [];
    const pr = st.escolhas.promessa;
    notas.push(pr === 'amassar' ? t(T('Promessa: “KRONK AMASSAR O ASSOBIO NA PRÓXIMA LUTA.”', 'Promise: “KRONK CRUSH THE WHISTLE NEXT FIGHT.”'))
      : pr === 'ja' ? t(T('Promessa: “KRONK JÁ SER FORTE. IKK VER.”', 'Promise: “KRONK ALREADY STRONG. IKK SEE.”'))
        : t(T('Promessa: nenhuma. Kronk disse que o Assobio luta melhor.', 'Promise: none. Kronk said the Whistle fights better.')));
    const fx = faixaIkk(st);
    // só o que aconteceu mesmo na leitura desta pessoa
    const ikkN = st.f.ikkTesta ? 'perto' : st.f.ikkFaca && st.f.ikkFaca !== 'perto' ? st.f.ikkFaca : null;
    if (ikkN) notas.push(ikkN === 'perto' ? t(T('Ikk: dormiu com a testa encostada na sua.', 'Ikk: slept with her forehead against yours.')) : ikkN === 'amiga' ? t(T('Ikk: virou a cara para rir do seu corte torto.', 'Ikk: turned her face away to laugh at your crooked cut.')) : t(T('Ikk: tirou a carne da sua frente.', 'Ikk: took the meat away from you.')));
    if (st.escolhas.escuro) notas.push(c9(st).disseNome ? t(T('Aheryn: sentou do seu lado “por causa do frio”, e sabe que você tem a mesma maldição que ele.', 'Aheryn: sat beside you “because of the cold”, and knows you carry the same curse he does.')) : t(T('Laje: sentou do seu lado “por causa do frio”, e sabe que você tem a mesma maldição que ele.', 'Slab: sat beside you “because of the cold”, and knows you carry the same curse he does.')));
    const mt = st.f.mortos || [];
    notas.push(!mt.length ? t(T('Na praça: ninguém ficou para trás.', 'In the square: no one was left behind.'))
      : st.escolhas.ordem === 'lutar' ? t(T('Na praça: {VELHO}, três velhos e o Pakk não chegaram à escada. Seguraram o bronze: menos bronze chegou a você.', 'In the square: {VELHO}, three old ones and Pakk did not reach the stairs. They held the bronze: less bronze reached you.'))
        : t(T('Na praça: dois velhos e o Pakk não chegaram à escada.', 'In the square: two old ones and Pakk did not reach the stairs.')));
    if (st.escolhas.casca === 'gup') notas.push(t(T('Gup: achou o bicho de casca sozinho.', 'Gup: found the shelled beast on his own.')));
    if (prometeu(st, 'voltar')) notas.push(t(T('Gup: você prometeu voltar. Voltou.', 'Gup: you promised to come back. You did.')));
    if (prometeu(st, 'dente')) notas.push(t(T('Gup: usa o dente da Shaa.', 'Gup: wears Shaa’s tooth.')));
    if ((st.f.bebeu || 0) >= 2) notas.push(t(T('O vinho: você bebeu metade da quietude do velho.', 'The wine: you drank half of the old man’s quiet.')));
    const pa = polo6(st);
    if (pa === 'naosabe' && M) notas.push(t(T('Kronk passou a vida dizendo que não sabia. No norte, disse que era.', 'Kronk spent his life saying he did not know. In the north, he said he was.')));
    if (pa === 'sim' && st.f.maior === 'nao') notas.push(t(T('Kronk passou a vida dizendo que era o Maior. Depois do fogo, disse que era só Kronk.', 'Kronk spent his life saying he was the Biggest. After the fire, he said he was only Kronk.')));
    if (st.escolhas.hessaSer === 'dizer') notas.push(t(T('Hessa: a palavra que não veio na última noite dela veio no gelo.', 'Hessa: the word that did not come on her last night came on the ice.')));
    const gr = gromm(st);
    if (gr && gr.startsWith('vivo')) notas.push(t(T('Gromm: está vivo. Você disse a ele o que fazer, e ele lembrou.', 'Gromm: alive. You told him what to do, and he remembered.')));
    if (gr && gr.startsWith('morto')) notas.push(t(T('Gromm: morreu do bronze. Nuuk carrega o dente dele.', 'Gromm: died of the bronze. Nuuk carries his tusk.')));
    const nk = st.escolhas.nuuk;
    if (nk) notas.push(t(({ cheirar: T('Nuuk: cheirou Grakh em você, depois de muitos invernos.', 'Nuuk: smelled Grakh on you, after many winters.'), punho: T('Nuuk: bateu o punho do lado do seu. O buraco dele ficou maior.', 'Nuuk: struck his fist beside yours. His hole was bigger.'), nome: T('Nuuk: te chamou de pequenino.', 'Nuuk: called you little one.'), parado: T('Nuuk: cheirou o quente em você.', 'Nuuk: smelled the warmth on you.') })[nk]));
    notas.push(t(T('O preço: o frio não te toca, e o bronze sabe onde você está.', 'The price: the cold does not touch you, and the bronze knows where you are.')));
    // as escolhas principais (sem o nome das outras opções)
    const Q = (id, q, mapa) => { const o = st.escolhas[id]; return o && mapa[o] ? { id, opcao: o, q: t(q), a: t(mapa[o]) } : null; };
    const linhas = [
      Q('maior', T('O Maior', 'The Biggest'), { sim: T('“KRONK SER O MAIOR DE NOVO AGORA.”', '“KRONK BE THE BIGGEST AGAIN NOW.”'), nao: T('“KRONK SER SÓ KRONK.”', '“KRONK BE ONLY KRONK.”'), naosabe: T('“KRONK NUM SABER.”', '“KRONK NOT KNOW.”') }),
      Q('isca', T('O bicho deitado', 'The beast lying down'), { correr: T('A barriga correu.', 'The belly ran.'), fungar: T('O nariz ficou.', 'The nose stayed.') }),
      Q('promessa', T('O Assobio', 'The Whistle'), { melhor: T('Ela luta melhor.', 'She fights better.'), amassar: T('Amassar na próxima luta.', 'Crush her next fight.'), ja: T('Já é forte.', 'Already strong.') }),
      Q('pedaco', T('O melhor pedaço', 'The best piece'), { ikk: T('Pra Ikk.', 'For Ikk.'), gup: T('Pra Gup.', 'For Gup.'), velho: T('Pro velho.', 'For the old one.'), kronk: T('Pra barriga.', 'For the belly.') }),
      Q('lider', T('Quem manda', 'Who leads'), { apoiar: T('O velho.', 'The old one.'), liderar: T('Kronk.', 'Kronk.') }),
      Q('plano', T('Os cem passos', 'The hundred steps'), { concordar: T('Concordou.', 'Agreed.'), discordar: T('Kronk decide.', 'Kronk decides.') }),
      Q('ordem', T('Na praça', 'In the square'), { correr: T('“CORRER!”', '“RUN!”'), lutar: T('“LUTAR!”', '“FIGHT!”') }),
      Q('maldicao', T('A maldição', 'The curse'), { igual: T('Igual agora.', 'Same now.'), amassar: T('Amassar todo bronze.', 'Crush all the bronze.'), escolher: T('O que é maldição?', 'What is a curse?') }),
      Q('nuuk', T('Nuuk', 'Nuuk'), { cheirar: T('Cheirou de volta.', 'Smelled back.'), punho: T('Bateu o punho na neve.', 'Struck the snow.'), nome: T('“KRONK.”', '“KRONK.”'), parado: T('Ficou parado.', 'Stood still.') }),
      Q('suor', T('O suor de Kronk', 'Kronk’s sweat'), { suor: T('Suor frio. Pouco.', 'Cold sweat. Little.'), nada: T('Nenhum.', 'None.'), crias: T('Só as crias.', 'Only the cubs.') }),
    ].filter(Boolean);
    const narizL = st.nariz.map((id) => { const n = window.LIVRO.nariz[id]; return n ? t(n.nome) : null; }).filter(Boolean);
    return { frase, pilaresT: '', pilares: [], revela: null, notas, nariz: narizL, linhas };
  },
};

// {VELHO} e {AH} são resolvidos na hora, já no idioma da leitura.
// {AH}: “Aheryn” se ele disse o nome no Cap. IX; senão, “o velho da luz”.
window.LIVRO.subst = (s, st, tr) => {
  if (s.indexOf('{') < 0) return s;
  const nome = disseNome(st);
  return s.replace(/\{VELHO\}/g, tukkVivo(st) ? 'Tukk' : 'Rruk')
    .replace(/\{AH\}/g, nome ? 'Aheryn' : tr(AH_))
    .replace(/\{ah\}/g, nome ? 'Aheryn' : tr(AH));
};
