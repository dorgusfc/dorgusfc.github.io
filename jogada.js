/* Jogada ensaiada: animação em SVG com o rosto de cada jogador num boneco. Não é um lance real. */
{
  const palco = $('jogada');
  // Onde está a cabeça em cada foto: largura e altura da imagem, topo e as laterais da cabeça.
  const CABECAS = {
    Doribull: [1000, 1150, 14, 386, 641], vergarakkj: [1000, 1150, 9, 381, 631], SLZ_SHOTOR9: [1000, 1150, 20, 308, 563],
    Jmpsimas_11: [1000, 1150, 10, 383, 625], zTadashi6453: [1000, 1150, 17, 378, 616], PedroLDS10: [1193, 1318, 5, 417, 780],
  };
  // Caminho de cada um: [segundo, x, y dos pés].
  const ROTAS = {
    Doribull: [[0, 80, 385], [1, 120, 385], [3, 220, 400], [8, 380, 405], [10.2, 610, 420]],
    vergarakkj: [[0, 200, 455], [2.4, 330, 455], [6, 460, 458], [8.6, 580, 458], [10.2, 700, 455]],
    PedroLDS10: [[0, 320, 300], [3.4, 470, 300], [8, 620, 300], [10.2, 700, 318]],
    zTadashi6453: [[0, 420, 425], [4.9, 630, 430], [8.6, 720, 440], [10.2, 800, 450]],
    Jmpsimas_11: [[0, 270, 345], [4, 450, 350], [6.4, 590, 370], [8.6, 670, 375], [10.2, 760, 372]],
    SLZ_SHOTOR9: [[0, 560, 360], [6, 690, 325], [7.6, 800, 355], [8.4, 810, 358], [10.2, 855, 400]],
  };
  // Passes: quem toca, quem recebe, quando sai e quando chega. O último é o chute.
  const PASSES = [['Doribull', 'vergarakkj', 1, 1.6], ['vergarakkj', 'PedroLDS10', 2.4, 3.1], ['PedroLDS10', 'zTadashi6453', 3.9, 4.6],
    ['zTadashi6453', 'Jmpsimas_11', 5.3, 6], ['Jmpsimas_11', 'SLZ_SHOTOR9', 6.6, 7.4]];
  const CHUTE = 8.1, GOL = 8.55, FIM = 12;
  const camisas = CONTEUDO.camisas.filter(c => c.foto && CABECAS[c.id] && ROTAS[c.id]);
  if (camisas.length === Object.keys(ROTAS).length) {
    const escala = y => .68 + (y - 270) / 180 * .34;
    function onde(rota, t) {
      let i = rota.findIndex(p => p[0] > t);
      if (i === 0) return [rota[0][1], rota[0][2], 0];
      if (i < 0) { const u = rota[rota.length - 1]; return [u[1], u[2], 0]; }
      const [t0, x0, y0] = rota[i - 1], [t1, x1, y1] = rota[i], k = (t - t0) / (t1 - t0);
      return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, Math.hypot(x1 - x0, y1 - y0) / (t1 - t0)];
    }

    const cabeca = (c, i) => {
      const [w, h, topo, a, b] = CABECAS[c.id], cx = (a + b) / 2, rx = (b - a) * .56, ry = (b - a) * .7, cy = topo + ry - 6;
      return `<clipPath id="rosto${i}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>
        <svg x="-26" y="-180" width="52" height="65" viewBox="${cx - rx} ${cy - ry} ${rx * 2} ${ry * 2}" overflow="visible"><image href="${esc(c.foto)}" width="${w}" height="${h}" clip-path="url(#rosto${i})"/></svg>`;
    };
    const boneco = (id, camisa, calcao, numero, rosto) => `<g data-id="${id}"><ellipse cx="0" cy="2" rx="30" ry="7" fill="#0006"/>
      <g class="perna"><path d="M-9 -64V-6" stroke="#c99a78" stroke-width="11"/><path d="M-9 -34V-6" stroke="#fff" stroke-width="12"/><path d="M-13 -3h15" stroke="#111" stroke-width="9" stroke-linecap="round"/></g>
      <g class="perna"><path d="M9 -64V-6" stroke="#c99a78" stroke-width="11"/><path d="M9 -34V-6" stroke="#fff" stroke-width="12"/><path d="M5 -3h15" stroke="#111" stroke-width="9" stroke-linecap="round"/></g>
      <path d="M-19 -72h38l3 24h-18l-4-12-4 12h-18z" fill="${calcao}"/>
      <g class="braco"><path d="M-21 -112l-7 40" stroke="${camisa}" stroke-width="10" stroke-linecap="round"/></g>
      <g class="braco"><path d="M21 -112l7 40" stroke="${camisa}" stroke-width="10" stroke-linecap="round"/></g>
      <path d="M-24 -119q24 -10 48 0l-5 50h-38z" fill="${camisa}"/>
      <path d="M-13 -119l-6 48M2 -122l-6 51M17 -119l-6 48" stroke="#0a0e1c" stroke-width="1.6" opacity=".35" fill="none"/>
      <text y="-82" text-anchor="middle" font-size="24" fill="#0a0e1c" style="font:italic 700 24px var(--t)">${numero}</text>${rosto}</g>`;

    const torcida = Array.from({ length: 150 }, (_, i) => `<circle cx="${(i * 67) % 1000}" cy="${92 + (i * 29) % 100}" r="5" fill="${['#f6ae0c', '#ffffff', '#5a6688', '#8fa4ff'][i % 4]}" opacity=".45"/>`).join('');
    const faixas = Array.from({ length: 10 }, (_, i) => `<rect x="${i * 100}" y="205" width="100" height="275" fill="${i % 2 ? '#16663f' : '#1a7348'}"/>`).join('');
    palco.innerHTML = `<svg id="campo" role="img" aria-label="Animação: Doribull, Vergara, Pedro, Tadashi e João Marcelo trocam passes e Cabral faz o gol." preserveAspectRatio="xMidYMid slice">
      <rect width="1000" height="205" fill="#0b1433"/>${torcida}<rect y="188" width="1000" height="17" fill="#f6ae0c"/><text x="500" y="201" text-anchor="middle" style="font:italic 700 15px var(--t);letter-spacing:6px" fill="#0a0e1c">DORGUS FC</text>
      ${faixas}<path d="M0 238H1000M500 238V480M940 238V480M830 270h110M830 450h110M830 270V450" stroke="#fff9" stroke-width="3" fill="none"/><ellipse cx="500" cy="360" rx="85" ry="55" stroke="#fff9" stroke-width="3" fill="none"/>
      <path d="M940 225h45v200h-45z" fill="#fff1" stroke="#fff" stroke-width="5"/><path d="M952 228v194M964 228v194M975 228v194M943 250h40M943 280h40M943 310h40M943 340h40M943 370h40M943 400h40" stroke="#fff5" stroke-width="1"/>
      <g id="atores">${camisas.map((c, i) => boneco(c.id, '#f4f5f8', '#0a0e1c', c.numero, cabeca(c, i))).join('')}
      ${['rival1', 'rival2', 'goleiro'].map(id => boneco(id, id === 'goleiro' ? '#35c47c' : '#c0392b', '#3a3f52', id === 'goleiro' ? 1 : '', '<circle cy="-141" r="21" fill="#b98a68"/><path d="M-21-146a21 21 0 0 1 42 0z" fill="#2b2118"/>')).join('')}
      <g data-id="bola"><circle r="11" fill="#fff" stroke="#0a0e1c" stroke-width="2"/><path d="M0-5l5 4-2 6h-6l-2-6z" fill="#0a0e1c"/></g></g>
      <text id="grito" x="500" y="150" text-anchor="middle" style="font:italic 700 110px var(--t)" fill="#f6ae0c" stroke="#0a0e1c" stroke-width="7" paint-order="stroke" opacity="0">GOOOL!</text></svg>
      <p id="narra" aria-hidden="true"></p>`;

    const campo = $('campo'), atores = $('atores');
    const ator = Object.fromEntries([...atores.children].map(g => [g.dataset.id, g]));
    const RIVAIS = { rival1: [[0, 500, 405], [2.6, 370, 415], [4.4, 500, 400], [12, 520, 400]], rival2: [[0, 760, 300], [3.6, 590, 270], [6.4, 780, 292], [12, 800, 290]], goleiro: [[0, 905, 345], [7, 905, 352], [8.1, 905, 372], [12, 905, 372]] };

    function pose(t) {
      const pos = {};
      for (const [id, rota] of Object.entries({ ...ROTAS, ...RIVAIS })) {
        let [x, y, vel] = onde(rota, t);
        const s = escala(y), nosso = id in ROTAS;
        let pulo = 0, gira = 0;
        const passo = vel > 5 ? Math.sin(t * 13 + x / 40) * Math.min(32, vel / 4) : 0;
        let pernas = [passo, -passo], bracos = [-passo * .8, passo * .8];
        const chutou = PASSES.some(p => p[0] === id && t >= p[2] - .15 && t < p[2] + .25) || (id === 'SLZ_SHOTOR9' && t >= CHUTE - .2 && t < CHUTE + .3);
        if (chutou) pernas = [8, -55];
        if (nosso && t > GOL + .3) { pulo = Math.abs(Math.sin(t * 6 + x)) * 24; bracos = [145, -145]; }
        if (id === 'goleiro' && t > CHUTE + .1) { const k = Math.min(1, (t - CHUTE - .1) / .45); gira = 62 * k; pulo = 10 * k; bracos = [165, -165]; }
        const g = ator[id];
        g.setAttribute('transform', `translate(${x} ${y - pulo}) scale(${s}) rotate(${gira} 0 -60)`);
        g.querySelectorAll('.perna').forEach((p, i) => p.setAttribute('transform', `rotate(${pernas[i]} ${i ? 9 : -9} -64)`));
        g.querySelectorAll('.braco').forEach((p, i) => p.setAttribute('transform', `rotate(${bracos[i]} ${i ? 21 : -21} -112)`));
        pos[id] = [x, y, s];
      }
      // A bola: nos pés de quem está com ela, voando no passe, ou no fundo da rede.
      const pe = (id, quando) => { const [x, y] = onde(ROTAS[id], quando); return [x + 30 * escala(y), y - 9]; };
      let dono = 'Doribull', bola;
      for (const [de, para, sai, chega] of PASSES) {
        if (t >= chega) dono = para;
        else if (t >= sai) {
          const k = (t - sai) / (chega - sai), a = pe(de, sai), b = pe(para, chega);
          bola = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(Math.PI * k) * 55];
          break;
        }
      }
      if (t >= CHUTE) {
        const k = Math.min(1, (t - CHUTE) / (GOL - CHUTE)), a = pe('SLZ_SHOTOR9', CHUTE), b = [962, 262];
        bola = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(Math.PI * k) * 30];
        if (t > GOL) bola = [962, Math.min(405, 262 + (t - GOL) * (t - GOL) * 420)];
      }
      bola ||= pe(dono, t);
      ator.bola.setAttribute('transform', `translate(${bola[0]} ${bola[1]}) rotate(${bola[0] * 4})`);
      // Quem está mais embaixo no campo aparece na frente.
      [...atores.children].filter(g => g !== ator.bola).sort((a, b) => pos[a.dataset.id][1] - pos[b.dataset.id][1]).forEach(g => atores.appendChild(g));
      atores.appendChild(ator.bola);

      $('grito').setAttribute('opacity', t > GOL ? Math.min(1, (t - GOL) * 4) : 0);
      const textos = CONTEUDO.jogada;
      const indice = t > GOL ? 6 : t > CHUTE - .5 ? 5 : PASSES.filter(p => t >= p[3]).length;
      const texto = indice === 6 ? textos.gol[RODADA % textos.gol.length] : textos.lances[indice];
      if ($('narra').textContent !== texto) $('narra').textContent = texto;
      // Em tela estreita a câmera segue a bola, para os bonecos não ficarem minúsculos.
      const estreito = palco.clientWidth < 600, largura = estreito ? 520 : 1000;
      const x = estreito ? Math.max(0, Math.min(1000 - largura, bola[0] - largura / 2)) : 0;
      camera = camera === null || !estreito ? x : camera + (x - camera) * .12;
      campo.setAttribute('viewBox', `${camera} 60 ${largura} 420`);
      $('grito').setAttribute('x', camera + largura / 2);
    }

    let camera = null, quadro = 0;
    function jogar() {
      cancelAnimationFrame(quadro);
      camera = null;
      let inicio;
      const passo = agora => {
        inicio ??= agora;
        const t = (agora - inicio) / 1000;
        pose(Math.min(t, FIM));
        if (t < FIM) quadro = requestAnimationFrame(passo);
      };
      quadro = requestAnimationFrame(passo);
    }
    pose(0);
    $('jogar-de-novo').onclick = jogar;
    // Começa sozinha uma vez, quando aparece na tela, só para quem não desligou as animações.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
      const olho = new IntersectionObserver(([s]) => { if (s.isIntersecting) { olho.disconnect(); jogar(); } }, { threshold: .5 });
      olho.observe(palco);
    }
  } else $('jogada-bloco').hidden = true;
}
