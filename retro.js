/* Retrospectiva por ano. Usa as funções e os dados que o app.js já preparou. */
{
  const ANOS = window.ANOS, TEXTOS = CONTEUDO.retro;
  const anoDe = s => Number(new Date(s * 1000).toLocaleDateString('en-CA', { timeZone: FUSO }).slice(0, 4));
  const fechados = Object.keys(ANOS).map(Number).sort();
  const anoAtual = fechados[fechados.length - 1] + 1;
  const anos = [...fechados, anoAtual];
  let ano = fechados[fechados.length - 1];

  const frase = (tipo, troca = {}) => {
    const lista = TEXTOS[tipo];
    const pronta = lista[(RODADA + ano) % lista.length].replace(/\{(\w+)\}/g, (tudo, k) => troca[k] ?? tudo);
    return pronta.charAt(0).toUpperCase() + pronta.slice(1);
  };

  // Ano fechado: o que está guardado. Ano em andamento: o total de agora menos o fechamento anterior.
  function numeros(a) {
    if (ANOS[a]) return ANOS[a];
    const base = ANOS[a - 1];
    const menos = (agora, antes) => Object.fromEntries(Object.keys(agora).map(k => [k, agora[k] - (antes?.[k] ?? 0)]));
    return {
      totais: menos(T, base.totais),
      // Nota média e porcentagem não dá para separar por ano a partir de um acumulado.
      elenco: ELENCO.map(j => {
        const antes = base.elenco.find(x => x.nome === j.nome);
        return { nome: j.nome, ...Object.fromEntries(['jogos', 'gols', 'assist', 'craque', 'desarmes'].map(k => [k, j[k] - (antes?.[k] ?? 0)])) };
      }).filter(j => j.jogos > 0),
    };
  }

  const PERGUNTAS = [
    ['artilheiro', 'Quem foi o artilheiro?', 'gols', v => plural(v, 'gol', 'gols')],
    ['garcom', 'Quem mais deu assistência?', 'assist', v => plural(v, 'assistência', 'assistências')],
    ['craque', 'Quem foi mais vezes craque do jogo?', 'craque', v => plural(v, 'vez', 'vezes')],
    ['jogos', 'Quem não largou o controle?', 'jogos', v => plural(v, 'jogo', 'jogos')],
    ['nota', 'Quem teve a melhor nota média?', 'nota', v => `nota ${virgula(v)}`],
    ['torto', 'Quem teve a mira mais torta?', 'final', v => `${v}% de finalizações certas`, true],
    ['ladrao', 'Quem mais roubou bola?', 'desarmes', v => plural(v, 'desarme', 'desarmes')],
  ];

  function perguntas(elenco) {
    return PERGUNTAS.flatMap(([tipo, titulo, campo, texto, menor]) => {
      // Média e porcentagem só com 10 jogos ou mais, como no resto do site.
      const media = campo === 'nota' || campo === 'final';
      const validos = elenco.filter(j => j[campo] !== undefined && (!media || j.jogos >= 10));
      if (validos.length < 2) return [];
      const ordem = [...validos].sort((a, b) => (menor ? a[campo] - b[campo] : b[campo] - a[campo]) || a.nome.localeCompare(b.nome, 'pt-BR'));
      const alvo = ordem[0][campo];
      if (!menor && !alvo) return [];
      const certos = ordem.filter(j => j[campo] === alvo).map(j => j.nome);
      // Três opções: o vencedor e os dois seguintes, em ordem alfabética para não entregar a resposta.
      const opcoes = [certos[0], ...ordem.filter(j => !certos.includes(j.nome)).slice(0, 2).map(j => j.nome)].sort((a, b) => a.localeCompare(b, 'pt-BR'));
      return [{ titulo, opcoes, certos, resposta: certos.join(' e '), comentario: frase(tipo, { nome: certos.join(' e '), v: texto(alvo) }) }];
    });
  }

  let cartas = [], acertos = 0, respondidas = 0, resumo = '';

  function placar() {
    $('retro-placar').textContent = !cartas.length ? '' : respondidas < cartas.length
      ? `${respondidas} de ${cartas.length} respondidas, ${plural(acertos, 'acerto', 'acertos')}.`
      : frase(acertos > cartas.length / 2 ? 'fimBom' : 'fimRuim', { v: `${acertos} de ${cartas.length}` });
  }

  function revelar(i, palpite) {
    const c = cartas[i], li = $('retro-cartas').children[i];
    if (li.classList.contains('aberta')) return;
    const certo = c.certos.includes(palpite);
    li.classList.add('aberta');
    if (palpite) { respondidas++; if (certo) acertos++; li.classList.add(certo ? 'certa' : 'errada'); }
    for (const b of li.querySelectorAll('button')) {
      b.disabled = true;
      if (c.certos.includes(b.dataset.nome)) b.classList.add('ok');
      if (b.dataset.nome === palpite) b.setAttribute('aria-pressed', 'true');
    }
    li.querySelector('.revela').innerHTML = `${palpite ? `<em>${esc(frase(certo ? 'acertou' : 'errou'))}</em>` : ''}<strong>${esc(c.resposta)}</strong><p>${esc(c.comentario)}</p>`;
    placar();
  }

  function mostrar() {
    const dados = numeros(ano), t = dados.totais;
    for (const b of $('retro-anos').children) b.setAttribute('aria-pressed', Number(b.dataset.ano) === ano);
    const andamento = !ANOS[ano];
    const vazio = andamento && t.jogos <= 0;
    $('retro-acoes').hidden = vazio;
    acertos = 0; respondidas = 0;
    if (vazio) {
      cartas = [];
      $('retro-resumo').innerHTML = `<p class="retro-frase">${esc(frase('vazio', { ano }))}</p>`;
      $('retro-cartas').innerHTML = $('retro-jogos').textContent = '';
      placar();
      return;
    }
    const aproveitamento = virgula(100 * (3 * t.v + t.e) / (3 * t.jogos)) + '%';
    resumo = `Dorgus FC em ${ano}${andamento ? ' (até agora)' : ''}: ${plural(t.jogos, 'jogo', 'jogos')}, ${plural(t.v, 'vitória', 'vitórias')}, ${plural(t.e, 'empate', 'empates')}, ${plural(t.d, 'derrota', 'derrotas')} e ${plural(t.gp, 'gol', 'gols')}.`;
    $('retro-resumo').innerHTML = `<dl class="nums">${[['Jogos', t.jogos], ['Vitórias', t.v], ['Empates', t.e], ['Derrotas', t.d], ['Gols marcados', t.gp], ['Gols sofridos', t.gc], ['Aproveitamento', aproveitamento]]
      .map(([a, b]) => `<div><dt>${a}</dt><dd class="num">${b}</dd></div>`).join('')}</dl><p class="retro-frase">${esc(frase(t.v > t.d ? 'campanhaBoa' : 'campanhaRuim', { v: plural(t.v, 'vitória', 'vitórias'), d: plural(t.d, 'derrota', 'derrotas'), gc: plural(t.gc, 'gol sofrido', 'gols sofridos') }))}</p>`;

    cartas = perguntas(dados.elenco);
    $('retro-cartas').innerHTML = cartas.map((c, i) => `<li><h3>${c.titulo}</h3><div role="group" aria-label="${c.titulo}">${c.opcoes.map(n => `<button type="button" data-i="${i}" data-nome="${esc(n)}">${esc(n)}</button>`).join('')}</div><div class="revela" role="status"></div></li>`).join('');

    // Placares extremos só existem para os jogos que o site conseguiu guardar (a EA devolve poucos).
    const jogos = P.filter(p => anoDe(p.quando) === ano);
    const saldo = [...jogos].sort((a, b) => (b.gp - b.gc) - (a.gp - a.gc));
    const itens = [];
    const partida = (titulo, tipo, p) => itens.push(`<li><span>${titulo}</span><strong class="num">${p.gp} × ${p.gc}</strong><b>${esc(p.adv)}, ${data(p.quando)}</b><p>${esc(frase(tipo, { adv: p.adv }))}</p></li>`);
    if (jogos.length && saldo[0].gp > saldo[0].gc) partida('Maior passeio', 'goleada', saldo[0]);
    if (jogos.length && saldo[jogos.length - 1].gc > saldo[jogos.length - 1].gp) partida('Maior vexame', 'vexame', saldo[jogos.length - 1]);
    $('retro-jogos').innerHTML = itens.length ? `<ul>${itens.join('')}</ul><p class="sub">Entre os ${jogos.length} jogos de ${ano} que o site guardou, desde ${data(Math.min(...jogos.map(p => p.quando)))}.</p>` : '';
    placar();
  }

  $('retro-anos').innerHTML = anos.map(a => `<button type="button" data-ano="${a}">${a}${ANOS[a] ? '' : ' (em andamento)'}</button>`).join('');
  $('retro-anos').onclick = e => { const b = e.target.closest('button'); if (b) { ano = Number(b.dataset.ano); mostrar(); } };
  $('retro-cartas').onclick = e => { const b = e.target.closest('button'); if (b) revelar(Number(b.dataset.i), b.dataset.nome); };
  $('retro-tudo').onclick = () => { cartas.forEach((c, i) => revelar(i)); if (!respondidas) $('retro-placar').textContent = ''; };
  $('retro-refazer').onclick = mostrar;
  $('retro-enviar').onclick = () => {
    const texto = `${resumo}\nAdivinhe quem foi o artilheiro: https://dorgusfc.github.io/#retro`;
    // No celular abre o menu de compartilhar; no computador, o WhatsApp com a mensagem pronta.
    if (navigator.share) navigator.share({ text: texto }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
  };
  mostrar();
}

/* Marca no menu a seção que está na tela. */
if ('IntersectionObserver' in window) {
  const links = [...document.querySelectorAll('nav a[href^="#"]')].slice(1);
  const olho = new IntersectionObserver(entradas => {
    for (const e of entradas) if (e.isIntersecting) for (const a of links) {
      if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }
  }, { rootMargin: '-30% 0px -60% 0px' });
  for (const s of document.querySelectorAll('main .sec, header#topo')) olho.observe(s);
}
