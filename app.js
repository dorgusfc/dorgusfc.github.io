const $ = id => document.getElementById(id);
const D = window.DADOS, CONTEUDO = window.CONTEUDO;
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const virgula = n => n.toFixed(1).replace('.', ',');
const FUSO = 'America/Sao_Paulo';
const data = s => new Date(s * 1000).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: FUSO });
const hora = s => new Date(s * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: FUSO });
const quando = s => `${data(s)} às ${hora(s)}`;
const res = p => p.gp > p.gc ? 'V' : p.gp < p.gc ? 'D' : 'E';
const P = D.partidas, T = D.totais, ELENCO = D.elenco;
const normalizar = texto => texto.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const resultado = { V: 'Vitória', E: 'Empate', D: 'Derrota' };

/* Último jogo */
{
  const p = P[0], m = p.jog[0];
  const feito = m ? [m[2] && plural(m[2], 'gol', 'gols'), m[3] && plural(m[3], 'assistência', 'assistências')].filter(Boolean).join(', ') : '';
  $('ultimo').innerHTML = `<div class="placar-cab"><b>Último jogo</b><span>${esc(p.tipo)} · ${quando(p.quando)}</span></div>
    <div class="duelo"><div><img src="img/brasao.png" alt=""><b>Dorgus FC</b></div><div><div class="num">${p.gp} × ${p.gc}</div><strong>${resultado[res(p)]}</strong></div>
    <div><i aria-hidden="true">${esc([...p.adv][0].toUpperCase())}</i><b>${esc(p.adv)}</b></div></div>
    ${m ? `<p>Destaque: ${esc(m[0])}, nota ${virgula(m[1])}${feito ? ` (${feito})` : ''}</p>` : ''}
    <button type="button" class="ver-partida" data-i="0">Ver estatísticas da partida <span aria-hidden="true">→</span></button>`;
}

/* Campanha e líderes */
$('quando').textContent = `Atualizado em ${quando(D.atualizado)}.`;
// Cada busca bem-sucedida renova D.atualizado: mais de um dia parado indica que a atualização falhou.
if (Date.now() / 1000 - D.atualizado > 24 * 60 * 60) {
  $('antigo').textContent = `Dados desatualizados: a última busca na EA foi em ${quando(D.atualizado)}. Pode haver jogos mais novos.`;
  $('antigo').hidden = false;
}
const mediaGols = gols => T.jogos ? (gols / T.jogos).toFixed(2).replace('.', ',') : '—';
const aproveitamento = T.jogos ? virgula(100 * (3 * T.v + T.e) / (3 * T.jogos)) + '%' : '—';
// O leitor de tela lê sempre o valor final; só o número visível é animado.
const contador = n => `<span class="sr">${n}</span><span aria-hidden="true" data-conta="${n}">${n}</span>`;
$('totais').innerHTML = `<div class="ved"><div><b class="num">${contador(T.v)}</b><span>vitórias</span></div><div><b class="num">${T.e}</b><span>empates</span></div><div><b class="num">${T.d}</b><span>derrotas</span></div></div>
  <div class="barra" aria-hidden="true"><i style="flex:${T.v};background:var(--v)"></i><i style="flex:${T.e};background:var(--e)"></i><i style="flex:${T.d};background:var(--d)"></i></div>
  <dl class="nums">${[
    ['Jogos', contador(T.jogos)], ['Aproveitamento', aproveitamento], ['Saldo de gols', (T.gp > T.gc ? '+' : '') + (T.gp - T.gc)], ['Skill rating', T.sr],
    ['Gols marcados', contador(T.gp)], ['Gols sofridos', T.gc], ['Marcados por jogo', mediaGols(T.gp)], ['Sofridos por jogo', mediaGols(T.gc)]
  ].map(([a, b]) => `<div><dt>${a}</dt><dd class="num">${b}</dd></div>`).join('')}</dl>`;
// Sobem de zero até o valor exato, uma única vez, quando a campanha aparece na tela.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const numeros = [...$('totais').querySelectorAll('[data-conta]')];
  const mostrar = parte => numeros.forEach(e => { e.textContent = Math.round(e.dataset.conta * parte); });
  mostrar(0);
  const olho = new IntersectionObserver(([secao]) => {
    if (!secao.isIntersecting) return;
    olho.disconnect();
    let inicio;
    const passo = agora => {
      inicio ??= agora;
      const feito = Math.min((agora - inicio) / 900, 1);
      mostrar(1 - (1 - feito) ** 3);
      if (feito < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }, { threshold: .25 });
  olho.observe($('totais'));
}
const ultimos = P.slice(0, 5);
$('serie').textContent = `Últimos ${plural(ultimos.length, 'jogo registrado', 'jogos registrados')}`;
$('forma').innerHTML = ultimos.map((p, i) => {
  const descricao = esc(`${resultado[res(p)]} · ${p.gp} × ${p.gc} · ${p.adv} · ${p.tipo}`);
  const marca = p.tipo === 'Amistoso' ? '*' : '';
  return `<li><button type="button" class="r ${res(p)}" data-i="${i}" title="${descricao}" aria-label="Abrir jogo: ${descricao}">${res(p)}${marca}</button></li>`;
}).reverse().join('');
$('legenda-amistoso').hidden = !ultimos.some(p => p.tipo === 'Amistoso');
{
  const maior = (k, lista = ELENCO) => [...lista].sort((a, b) => b[k] - a[k])[0];
  const regulares = ELENCO.filter(j => j.jogos >= 10);
  const g = maior('gols'), a = maior('assist'), n = maior('nota', regulares.length ? regulares : ELENCO), c = maior('craque');
  $('lideres').innerHTML = [[g.gols, g, 'gols, artilheiro'], [a.assist, a, 'assistências, garçom'], [virgula(n.nota), n, 'melhor nota média, com 10 jogos ou mais'], [c.craque, c, 'vezes craque do jogo']]
    .map(([v, j, t]) => `<li><b class="num">${v}</b><strong>${esc(j.nome)}</strong><span>${t}</span></li>`).join('');
}

/* Fase atual: últimos 12 jogos */
{
  const U = P.slice(0, 12), conta = r => U.filter(p => res(p) === r).length;
  const v = conta('V');
  $('fase').textContent = `${plural(v, 'vitória', 'vitórias')} nos últimos ${U.length} jogos registrados`;
  const gols = U.reduce((s, p) => s + p.gp, 0), sofridos = U.reduce((s, p) => s + p.gc, 0);
  $('fase2').textContent = `Mais ${plural(conta('E'), 'empate', 'empates')} e ${plural(conta('D'), 'derrota', 'derrotas')}, com ${plural(gols, 'gol feito', 'gols feitos')} e ${plural(sofridos, 'sofrido', 'sofridos')}. Toque em uma coluna para abrir o jogo.`;
  $('graf').style.setProperty('--mu', Math.max(1, ...U.map(p => p.gp)));
  $('graf').style.setProperty('--mc', Math.max(1, ...U.map(p => p.gc)));
  $('graf').innerHTML = U.map((p, i) => `<button type="button" class="${res(p)}" data-i="${i}" aria-label="Dorgus ${p.gp} a ${p.gc} ${esc(p.adv)}, abrir jogo"><span>${p.gp}<i style="height:calc(var(--g)*${p.gp})"></i></span><hr><span><i style="height:calc(var(--g)*${p.gc})"></i>${p.gc}</span></button>`).reverse().join('');
}

/* Lista de jogos */
const NOMES = ['Finalizações', 'Passes certos', 'Precisão de passe', 'Desarmes'];
function sumula(p) {
  const estatisticas = p.stats.map(([clube, rival], i) => {
    const unidade = i === 2 ? '%' : '';
    const total = clube + rival;
    return `<li><div><b>${clube}${unidade}</b><span>${NOMES[i]}</span><b>${rival}${unidade}</b></div>
      <div class="faixa-stat" aria-hidden="true"><i style="width:${total ? 100 * clube / total : 0}%"></i><i style="width:${total ? 100 * rival / total : 0}%"></i></div></li>`;
  }).join('');
  const jogadores = p.jog.map(([nome, nota, gols, assist, craque]) => `<tr>
    <th scope="row">${esc(nome)}${craque ? '<small>Craque do jogo</small>' : ''}</th>
    <td>${gols}</td><td>${assist}</td><td><b>${virgula(nota)}</b></td></tr>`).join('');
  return `<div class="det sumula"><div class="sumula-cab">
    <div><small>${esc(p.tipo)} · ${quando(p.quando)}</small><h3>Dorgus FC × ${esc(p.adv)}</h3></div>
    <div class="sumula-placar"><strong>${p.gp} × ${p.gc}</strong><span>${resultado[res(p)]}</span></div></div>
    <section><h4>Estatísticas da partida</h4><p class="equipes-stat"><b>Dorgus FC</b><b>${esc(p.adv)}</b></p><ul class="stats-jogo">${estatisticas}</ul></section>
    <section><h4>Atuações do Dorgus</h4><table class="notas-jogo"><thead><tr><th>Jogador</th><th>Gols</th><th><abbr title="Assistências" aria-label="Assistências">Ast.</abbr></th><th>Nota</th></tr></thead>
    <tbody>${jogadores}</tbody></table></section></div>`;
}
$('lista').innerHTML = P.map((p, i) => `<details class="jogo" id="jogo-${i}" data-t="${p.tipo}"><summary><span class="r ${res(p)}">${res(p)}</span><span class="num">${p.gp} × ${p.gc}</span><b>${esc(p.adv)}</b><small>${p.tipo}, ${quando(p.quando)}</small></summary>
  ${sumula(p)}</details>`).join('');
const amistosos = P.filter(p => p.tipo === 'Amistoso').length;
const cobertura = `${P.length - amistosos} de ${T.jogos} jogos oficiais e ${plural(amistosos, 'amistoso', 'amistosos')} no histórico.`;
$('cobertura').textContent = cobertura;
let tipo = '', limite = 6;
$('filtros').innerHTML = ['', ...new Set(P.map(p => p.tipo))].map(t => `<button type="button" data-t="${t}">${t || 'Todos'} (${t ? P.filter(p => p.tipo === t).length : P.length})</button>`).join('');
function lista() {
  let n = 0;
  const busca = normalizar($('adversario').value);
  for (const d of $('lista').children) {
    const serve = (!tipo || d.dataset.t === tipo) && normalizar(d.querySelector('summary b').textContent).includes(busca);
    d.hidden = !serve || n >= limite;
    if (serve) n++;
  }
  for (const b of $('filtros').children) b.setAttribute('aria-pressed', b.dataset.t === tipo);
  $('historico').textContent = n ? `Exibindo ${Math.min(n, limite)} de ${plural(n, 'jogo', 'jogos')}.` : 'Nenhum jogo encontrado.';
  $('mais').hidden = n <= limite;
  $('mais').textContent = `Ver mais ${Math.min(12, n - limite)}`;
}
$('filtros').onclick = e => { const b = e.target.closest('button'); if (b) { tipo = b.dataset.t; limite = 6; lista(); } };
$('adversario').oninput = () => { limite = 6; lista(); };
$('mais').onclick = () => { limite += 12; lista(); };
function abrirJogo(e) {
  const b = e.target.closest('button');
  if (!b) return;
  $('adversario').value = '';
  tipo = ''; limite = Math.max(limite, 12); lista();
  const d = $('jogo-' + b.dataset.i);
  d.open = true; d.scrollIntoView(); d.firstElementChild.focus({ preventScroll: true });
}
$('graf').onclick = abrirJogo;
$('forma').onclick = abrirJogo;
$('ultimo').onclick = abrirJogo;
lista();

/* Elenco */
const CAMPOS = { gols: 'Gols', assist: 'Assistências', mgols: 'Gols por jogo', massist: 'Assistências por jogo', nota:'Nota', craque: 'Craque do jogo', jogos: 'Jogos', vit: 'Vitórias', passes: 'Passes certos', final: 'Finalizações certas', desarmes: 'Desarmes', geral: 'Geral' };
const TAXA = ['vit', 'passes', 'final'];
let campo = 'gols';
const POR_JOGO = ['mgols', 'massist'];
for (const j of ELENCO) { j.mgols = j.gols / j.jogos; j.massist = j.assist / j.jogos; }
const valor = (j, k) => k === 'nota' ? virgula(j[k]) : POR_JOGO.includes(k) ? j[k].toFixed(2).replace('.', ',') : j[k] + (TAXA.includes(k) ? '%' : '');
$('metricas').innerHTML = Object.entries(CAMPOS).map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('');
// Os comentários mudam de rodada a cada 5 horas, contadas pelo horário da última busca.
const RODADA = Math.floor(D.atualizado / (5 * 60 * 60));
function comentario(j) {
  // Entram a frase fixa do jogador e as dos números em que ele é o primeiro ou o último do elenco.
  const frases = [CONTEUDO.comentarios[j.nome]];
  for (const k of Object.keys(CONTEUDO.lider)) {
    // Média e porcentagem só valem a partir de 10 jogos, como no ranking.
    const media = k === 'nota' || TAXA.includes(k);
    if (media && j.jogos < 10) continue;
    const numeros = ELENCO.filter(x => !media || x.jogos >= 10).map(x => x[k]);
    const maior = Math.max(...numeros), menor = Math.min(...numeros);
    if (maior === menor) continue;
    if (j[k] === maior) frases.push(CONTEUDO.lider[k].replace('{v}', valor(j, k)));
    if (j[k] === menor) frases.push(CONTEUDO.lanterna[k].replace('{v}', valor(j, k)));
  }
  const validas = frases.filter(Boolean);
  if (!validas.length) return '';
  const texto = validas[RODADA % validas.length].replace(/\{(\w+)\}/g, (tudo, k) => k in CAMPOS ? valor(j, k) : tudo);
  return `<blockquote>${esc(texto)}</blockquote>`;
}
function recentes(nome) {
  const notas = P.flatMap(p => p.jog.filter(j => j[0] === nome).map(j => [j[1], p])).slice(0, 8).reverse();
  return notas.length ? `<div class="rec"><p>Notas nos últimos ${plural(notas.length, 'jogo registrado', 'jogos registrados')}, a mais recente à direita</p><ol>${notas.map(([n, p]) => `<li class="num ${n >= 8 ? 'bom' : n < 6.5 ? 'ruim' : ''}" title="${esc(p.adv)}, ${data(p.quando)}">${virgula(n)}</li>`).join('')}</ol></div>` : '';
}
function buscarJogador() {
  const busca = normalizar($('jogador').value);
  let n = 0;
  for (const linha of $('rank').children) {
    linha.hidden = !normalizar(linha.querySelector('strong').textContent).includes(busca);
    if (!linha.hidden) n++;
  }
  $('encontrados').textContent = !busca ? '' : n ? plural(n, 'jogador encontrado', 'jogadores encontrados') : 'Nenhum jogador encontrado.';
}
$('jogador').oninput = buscarJogador;
// O foco dentro do toque é o que faz o teclado do celular abrir.
$('ir-busca').onclick = () => { $('jogador').scrollIntoView({ block: 'center' }); $('jogador').focus({ preventScroll: true }); };
function ranking() {
  const media = campo === 'nota' || TAXA.includes(campo) || POR_JOGO.includes(campo), pouco = j => media && j.jogos < 10;
  const topo = Math.max(...ELENCO.map(j => j[campo])) || 1;
  $('rank').innerHTML = [...ELENCO].sort((a, b) => pouco(a) - pouco(b) || b[campo] - a[campo]).map(j => `<details class="jog"><summary><span><strong>${esc(j.nome)}</strong><small>${j.pos}${pouco(j) ? `, só ${plural(j.jogos, 'jogo', 'jogos')}` : ''}</small></span><span class="bar"><i style="width:${j[campo] / topo * 97}%;${pouco(j) ? 'opacity:.3' : ''}"></i></span><span class="num">${valor(j, campo)}</span></summary>
    ${comentario(j)}<dl>${Object.entries(CAMPOS).map(([k, t]) => `<div><dt>${t}</dt><dd class="num">${valor(j, k)}</dd></div>`).join('')}</dl>${recentes(j.nome)}</details>`).join('');
  $('aviso').textContent = media ? 'Quem tem menos de 10 jogos fica no fim da lista.' : '';
  for (const b of $('metricas').children) b.setAttribute('aria-pressed', b.dataset.k === campo);
  buscarJogador();
}
$('metricas').onclick = e => { const b = e.target.closest('button'); if (b) { campo = b.dataset.k; ranking(); } };
ranking();

/* Cartões por camisa */
{
  const camisas = CONTEUDO.camisas.filter(c => ELENCO.some(j => j.nome === c.id));
  const mostrar = i => {
    const c = camisas[i], j = ELENCO.find(x => x.nome === c.id);
    [...$('camisas').children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    $('camisa').innerHTML = `<div class="camisa">${c.foto ? `<img src="${esc(c.foto)}" alt="${esc(c.nome)} com a camisa do Dorgus FC" loading="lazy">` : `<span class="numerao num" aria-hidden="true">${c.numero}</span>`}<div><p>${esc(c.funcao)}</p><h3>${esc(c.nome)}</h3><p>Camisa ${c.numero}${c.nome === c.id ? '' : `, no jogo ${esc(c.id)}`}</p><dl>${['jogos', 'gols', 'assist', 'nota', 'passes', 'desarmes'].map(k => `<div><dt>${CAMPOS[k]}</dt><dd class="num">${valor(j, k)}</dd></div>`).join('')}</dl></div></div>`;
  };
  $('camisas').innerHTML = camisas.map((c, i) => `<button type="button" data-i="${i}">${c.numero} ${esc(c.nome)}</button>`).join('');
  $('camisas').onclick = e => { const b = e.target.closest('button'); if (b) mostrar(Number(b.dataset.i)); };
  if (camisas.length) mostrar(0);

  /* Time em campo: entra um por um, respira e acompanha o ponteiro. */
  const time = $('time'), comFoto = camisas.map((c, i) => [c, i]).filter(([c]) => c.foto);
  time.innerHTML = comFoto.map(([c, i], n) => `<button type="button" data-i="${i}" style="--i:${n}" aria-label="${c.numero}, ${esc(c.nome)}: ver ficha"><span class="corpo"><img src="${esc(c.foto)}" alt="" loading="lazy"></span><span class="placa" aria-hidden="true"><b class="num">${c.numero}</b>${esc(c.nome)}</span></button>`).join('');
  time.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    mostrar(Number(b.dataset.i));
    $('camisa').scrollIntoView({ block: 'nearest' });
  };
  const entrar = () => { time.classList.remove('entrou'); void time.offsetWidth; time.classList.add('entrou'); };
  $('entrar-de-novo').onclick = entrar;
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (parado || !('IntersectionObserver' in window)) $('entrar-de-novo').hidden = true;
  else {
    time.classList.add('espera');
    const olho = new IntersectionObserver(([s]) => { if (s.isIntersecting) { olho.disconnect(); entrar(); } }, { threshold: .35 });
    olho.observe(time);
    // Profundidade: cada jogador anda um pouco diferente conforme o mouse passa.
    time.onpointermove = e => {
      if (e.pointerType !== 'mouse') return;
      const r = time.getBoundingClientRect();
      time.style.setProperty('--x', ((e.clientX - r.left) / r.width - .5).toFixed(3));
    };
    time.onpointerleave = () => time.style.setProperty('--x', 0);
  }
}

/* Tabela de números */
{
  const colunas = [['geral', 'Geral'], ['jogos', 'Jogos'], ['gols', 'Gols'], ['assist', 'Assist.'], ['nota', 'Nota'], ['craque', 'Craque'], ['vit', 'Vitórias'], ['passes', 'Passes'], ['final', 'Finaliz.'], ['desarmes', 'Desarmes']];
  let ordem = 'jogos';
  const tabela = () => {
    $('numeros').tHead.innerHTML = `<tr><th scope="col">Jogador</th>${colunas.map(([k, t]) => `<th scope="col"${k === ordem ? ' aria-sort="descending"' : ''}><button type="button" data-k="${k}">${t}</button></th>`).join('')}</tr>`;
    $('numeros').tBodies[0].innerHTML = [...ELENCO].sort((a, b) => b[ordem] - a[ordem] || b.jogos - a.jogos).map(j => `<tr><th scope="row">${esc(j.nome)}<small>${j.pos}</small></th>${colunas.map(([k]) => `<td class="num">${valor(j, k)}</td>`).join('')}</tr>`).join('');
  };
  $('numeros').tHead.onclick = e => { const b = e.target.closest('button'); if (b) { ordem = b.dataset.k; tabela(); $('numeros').tHead.querySelector(`[data-k="${ordem}"]`).focus(); } };
  tabela();
}

/* Pódio e comparação */
const regularesPorNota = ELENCO.filter(j => j.jogos >= 10)
  .sort((a, b) => b.nota - a.nota || b.jogos - a.jogos || a.nome.localeCompare(b.nome, 'pt-BR'));
$('podio').innerHTML = regularesPorNota.slice(0, 3).map((j, i) => `
  <li><span class="posto">${i + 1}º</span><div><strong>${esc(j.nome)}</strong>
    <small>${esc(j.pos)} · ${j.jogos} jogos</small></div><b class="num">${valor(j, 'nota')}</b></li>`).join('');
if (!regularesPorNota.length) $('podio').insertAdjacentHTML('afterend', '<p>Nenhum jogador chegou a dez jogos.</p>');

if (ELENCO.length >= 2) {
  const primeiro = $('jogador-a'), segundo = $('jogador-b');
  const opcoes = ELENCO.map((j, i) => `<option value="${i}">${esc(j.nome)}</option>`).join('');
  primeiro.innerHTML = segundo.innerHTML = opcoes;
  primeiro.value = ELENCO.indexOf(regularesPorNota[0] || ELENCO[0]);
  segundo.value = ELENCO.indexOf(regularesPorNota[1] || ELENCO.find(j => j !== ELENCO[primeiro.value]));

  function comparar() {
    const a = ELENCO[primeiro.value], b = ELENCO[segundo.value];
    for (const opcao of primeiro.options) opcao.disabled = opcao.value === segundo.value;
    for (const opcao of segundo.options) opcao.disabled = opcao.value === primeiro.value;
    const linhas = [['Posição', esc(a.pos), esc(b.pos)], ...Object.entries(CAMPOS)
      .map(([k, titulo]) => [titulo, valor(a, k), valor(b, k)])];
    $('comparacao-valores').innerHTML = linhas.map(([titulo, esquerda, direita]) =>
      `<tr><th scope="row">${titulo}</th><td>${esquerda}</td><td>${direita}</td></tr>`).join('');
    $('zoeira').textContent = zoeira();
  }

  // A frase depende da dupla (a ordem não importa) e da rodada, sempre com um número em que os dois diferem.
  function zoeira() {
    const [i, j] = [Number(primeiro.value), Number(segundo.value)].sort((x, y) => x - y);
    const diferentes = Object.keys(CONTEUDO.duelos).filter(k => k in CAMPOS && ELENCO[i][k] !== ELENCO[j][k]);
    const k = diferentes[(i + j + i * j + RODADA) % diferentes.length] || 'empate';
    const [melhor, pior] = k !== 'empate' && ELENCO[j][k] > ELENCO[i][k] ? [ELENCO[j], ELENCO[i]] : [ELENCO[i], ELENCO[j]];
    const troca = { melhor: melhor.nome, pior: pior.nome, v1: k === 'empate' ? '' : valor(melhor, k), v2: k === 'empate' ? '' : valor(pior, k) };
    return CONTEUDO.duelos[k].replace(/\{(\w+)\}/g, (tudo, c) => troca[c] ?? tudo);
  }
  primeiro.onchange = segundo.onchange = comparar;
  comparar();
} else {
  $('comparacao').hidden = true;
  $('comparacao-vazia').hidden = false;
}

/* Resenha da última noite */
{
  // A noite vai do jogo mais recente para trás, até aparecer uma pausa de mais de 2 horas.
  let fim = 1;
  while (fim < P.length && P[fim - 1].quando - P[fim].quando <= 2 * 60 * 60) fim++;
  const noite = P.slice(0, fim), conta = r => noite.filter(p => res(p) === r).length;
  const frase = (tipo, troca) => {
    const lista = CONTEUDO.resenha[tipo];
    return lista[RODADA % lista.length].replace(/\{(\w+)\}/g, (tudo, k) => troca[k] ?? tudo);
  };
  const v = conta('V'), d = conta('D');
  // A noite pode passar da meia-noite: mostra o primeiro e o último jogo com data e hora.
  const periodo = fim > 1 ? `De ${quando(noite[fim - 1].quando)} a ${quando(noite[0].quando)}` : quando(noite[0].quando);
  $('resenha-resumo').textContent = `${periodo}: ${plural(noite.length, 'jogo registrado', 'jogos registrados')}, ${plural(v, 'vitória', 'vitórias')}, ${plural(conta('E'), 'empate', 'empates')} e ${plural(d, 'derrota', 'derrotas')}. ${frase(v > d ? 'noiteBoa' : v < d ? 'noiteRuim' : 'noiteIgual', {})}`;

  const soma = {};
  for (const p of noite) for (const [nome, nota, gols, assist] of p.jog) {
    const x = soma[nome] ??= { nome, jogos: 0, nota: 0, gols: 0, assist: 0 };
    x.jogos++; x.nota += nota; x.gols += gols; x.assist += assist;
  }
  const todos = Object.values(soma);
  // Para melhor e pior, só quem jogou pelo menos um terço da noite.
  const porNota = todos.filter(x => x.jogos >= Math.ceil(noite.length / 3)).sort((a, b) => b.nota / b.jogos - a.nota / a.jogos);
  const maior = k => [...todos].sort((a, b) => b[k] - a[k] || a.jogos - b.jogos)[0];
  const itens = [];
  const jogador = (titulo, tipo, x, valorDele) => itens.push([titulo, x.nome, frase(tipo, { nome: x.nome, v: valorDele, jogos: x.jogos })]);
  if (porNota.length) jogador('Craque da noite', 'melhor', porNota[0], virgula(porNota[0].nota / porNota[0].jogos));
  if (porNota.length > 1) { const x = porNota[porNota.length - 1]; jogador('Bagre da noite', 'pior', x, virgula(x.nota / x.jogos)); }
  if (todos.length && maior('gols').gols > 1) jogador('Artilheiro', 'artilheiro', maior('gols'), maior('gols').gols);
  if (todos.length && maior('assist').assist > 1) jogador('Garçom', 'garcom', maior('assist'), maior('assist').assist);
  const saldo = [...noite].sort((a, b) => (b.gp - b.gc) - (a.gp - a.gc));
  const partida = (titulo, tipo, p) => itens.push([titulo, p.adv, frase(tipo, { placar: `${p.gp} × ${p.gc}`, adv: p.adv })]);
  if (saldo[0].gp - saldo[0].gc >= 3) partida('Passeio', 'goleada', saldo[0]);
  if (saldo[fim - 1].gc - saldo[fim - 1].gp >= 3) partida('Vexame', 'vexame', saldo[fim - 1]);
  $('resenha-lista').innerHTML = itens.map(([titulo, quem, texto]) => `<li><span>${titulo}</span><strong>${esc(quem)}</strong><p>${esc(texto)}</p></li>`).join('');
}

/* Lances */
{
  const youtube = l => (l.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/) || [])[1];
  const lances = CONTEUDO.lances.filter(l => /^https:\/\//.test(l.link));
  $('videos').innerHTML = lances.length
    ? `<ul class="videos">${lances.map(l => {
        const id = youtube(l.link);
        return `<li><a href="${esc(l.link)}" target="_blank" rel="noopener"${id ? ` data-yt="${id}"` : ''}><span class="tela"${id ? ` style="background-image:url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)"` : ''}><i aria-hidden="true"></i></span><b>${esc(l.titulo)}</b></a><small>${esc(l.jogador || '')}</small></li>`;
      }).join('')}</ul>`
    : `<div class="vazio"><span class="tela"><i aria-hidden="true"></i></span><div><b>O primeiro lance entra em breve</b><p>Enquanto isso, a resenha continua no TikTok e no YouTube.</p><div class="redes"><a class="btn" href="https://www.tiktok.com/@dorgusfc">TikTok</a><a class="btn" href="https://www.youtube.com/@dorgusfc">YouTube</a></div></div></div>`;
  // Vídeo do YouTube toca na própria página; os outros abrem no aplicativo deles.
  $('videos').onclick = e => {
    const a = e.target.closest('[data-yt]');
    if (!a) return;
    e.preventDefault();
    const f = document.createElement('iframe');
    f.className = 'tela';
    f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1`;
    f.title = a.textContent;
    f.allow = 'autoplay; fullscreen';
    a.querySelector('.tela').replaceWith(f);
    a.removeAttribute('data-yt');
  };
}

/* Ficha de quem quer jogar */
$('ficha').onsubmit = e => {
  e.preventDefault();
  const linhas = [...new FormData(e.target)].filter(([, v]) => v.trim()).map(([k, v]) => `*${k}:* ${v.trim()}`);
  const link = document.createElement('a');
  link.href = `https://wa.me/${CONTEUDO.whatsapp}?text=${encodeURIComponent('Quero jogar no Dorgus FC!\n\n' + linhas.join('\n'))}`;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'toque aqui para abrir';
  $('ficha-ok').replaceChildren('Mensagem pronta. Falta só enviar no WhatsApp. Se ele não abriu, ', link, '.');
  link.click();
};
