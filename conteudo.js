/* Textos que você edita à mão. Não precisa mexer no resto do site. */
window.CONTEUDO = {
  // Número que recebe os pedidos: 55 + DDD + número, só dígitos.
  whatsapp: '5598988437013',

  // Cada vídeo: { titulo: '', jogador: '', link: '' }. O link pode ser do YouTube, TikTok ou Instagram.
  lances: [],

  // Um comentário por jogador, com o nome igual ao do jogo.
  // {gols}, {assist}, {jogos}, {nota}, {final}, {passes}, {desarmes}, {craque} e {vit} viram o número atual.
  comentarios: {
    SLZ_SHOTOR9: '{gols} gols, com {final} de acerto nas finalizações. O resto das bolas segue em órbita.',
    Jmpsimas_11: '{assist} assistências. Com {final} de acerto nas finalizações, passar a bola é um serviço à comunidade.',
    zTadashi6453: 'Nota média {nota}. Carrega tanto o time que devia cobrar frete.',
    vergarakkj: 'Acerta {final} das finalizações. As outras ele jura que eram cruzamento.',
    Doribull: '{desarmes} desarmes e {gols} gols. Rouba a bola de todo mundo, menos do goleiro.',
    PedroLDS10: '{jogos} jogos e {vit} de vitórias. O RH já marcou uma conversa.',
    DL23CM: '{jogos} jogos. É a figurinha mais rara do álbum.',
  },

  // Zoeira do comparador: uma frase por número. {melhor} e {pior} são os nomes; {v1} é o número
  // de quem ficou na frente e {v2} o de quem ficou atrás.
  duelos: {
    gols: 'Gols: {v1} a {v2}. {pior} só participou.',
    assist: 'Assistências: {v1} a {v2}. {pior} não solta a bola.',
    nota: 'Nota: {v1} a {v2}. {pior} ficou de recuperação.',
    craque: 'Craque do jogo: {v1} a {v2}. {pior}, cadê você?',
    jogos: 'Jogos: {v1} a {v2}. {pior} é estagiário.',
    vit: 'Vitórias: {v1} a {v2}. {pior} dá azar.',
    passes: 'Passes: {v1} a {v2}. {pior} toca pro adversário.',
    final: 'Chutes certos: {v1} a {v2}. {pior} mira na arquibancada.',
    desarmes: 'Desarmes: {v1} a {v2}. {pior} só olha.',
    empate: 'Empate. Os dois são ruins igual.',
  },

  // Frases que entram sozinhas no comentário de cada jogador, trocando a cada 5 horas.
  // "lider" é para quem tem o maior número do elenco; "lanterna", para quem tem o menor.
  // {v} é o número do jogador.
  lider: {
    gols: '{v} gols. Alguém avisa que o time tem mais gente.',
    assist: '{v} assistências. Garçom do ano, sem gorjeta.',
    nota: 'Nota {v}. O melhor, e vai lembrar disso o dia todo.',
    craque: 'Craque do jogo {v} vezes. O ego não cabe no vestiário.',
    jogos: '{v} jogos. Alguém precisa sair de casa.',
    vit: '{v} de vitórias. Amuleto ou carona?',
    passes: '{v} de passes certos. Toca até quando devia chutar.',
    final: '{v} dos chutes no alvo. Exibido.',
    desarmes: '{v} desarmes. Rouba até a paciência.',
  },
  lanterna: {
    gols: 'Só {v} gols. O goleiro adversário agradece.',
    assist: 'Assistências: {v}. Passe é lenda.',
    nota: 'Nota {v}. Passou raspando.',
    craque: 'Craque do jogo: {v}. O troféu segue esperando.',
    jogos: '{v} jogos. Visita mais que joga.',
    vit: '{v} de vitórias. Traz o azar na mochila.',
    passes: '{v} de passes certos. O resto é presente.',
    final: '{v} dos chutes no alvo. A torcida se abaixa.',
    desarmes: 'Desarmes: {v}. Marca à distância.',
  },

  // Cartões do elenco. "id" é o nome no jogo; "foto" é o caminho da imagem ou vazio.
  camisas: [
    { numero: 3, nome: 'Doribull', id: 'Doribull', funcao: 'Volante', foto: 'img/jogador-doribull.webp' },
    { numero: 7, nome: 'Vergara', id: 'vergarakkj', funcao: 'Volante', foto: 'img/jogador-vergara.webp' },
    { numero: 9, nome: 'Cabral', id: 'SLZ_SHOTOR9', funcao: 'Centroavante', foto: 'img/jogador-cabral.webp' },
    { numero: 10, nome: 'João Marcelo', id: 'Jmpsimas_11', funcao: 'Meia armador', foto: 'img/jogador-joao.webp' },
    { numero: 11, nome: 'Tadashi', id: 'zTadashi6453', funcao: 'Atacante (ala)', foto: 'img/jogador-tadashi.webp' },
    { numero: 17, nome: 'Pedro', id: 'PedroLDS10', funcao: 'Atacante', foto: 'img/jogador-pedro-final.webp' },
  ],

  // Retrospectiva por ano. {nome} é o jogador, {v} o número dele, {adv} o adversário e {ano} o ano.
  retro: {
    campanhaBoa: ['{v} e {d}. Deu positivo, e ninguém estava esperando.', 'Mais ganhou que perdeu. Guardem esse print, pode não repetir.'],
    campanhaRuim: ['{d}. A diretoria prefere chamar de aprendizado.', '{gc}. A defesa é um conceito, não uma prática.'],
    artilheiro: ['{v}. Fominha com estatística para se defender.', '{v}. Passou a bola uma vez, sem querer.'],
    garcom: ['{v}. Serviu o ano inteiro e não viu um centavo.', '{v}. Os gols dos outros têm dono, e não é o artilheiro.'],
    craque: ['Craque do jogo {v}. Já pediu aumento e camisa autografada por ele mesmo.', 'O melhor em campo {v}. Humildade não entrou na conta.'],
    jogos: ['{v}. A família mandou um abraço.', '{v}. O sol é só uma lenda para essa pessoa.'],
    nota: ['{v}. A média da sala inteira sobe quando entra.', '{v}. Joga bem e ainda faz questão de lembrar.'],
    torto: ['{v}. Os pombos do estádio pedem proteção.', 'Só {v}. A trave nem se sente ameaçada.'],
    ladrao: ['{v}. Se fosse na rua, dava boletim.', '{v}. Não deixa nem o companheiro ficar com a bola.'],
    goleada: ['O {adv} entrou para jogar e saiu para pensar na vida.', 'Passeio. O {adv} ainda procura a bola.'],
    vexame: ['Contra o {adv}. Vamos fingir que caiu a conexão.', 'O {adv} mandou agradecer pela colaboração.'],
    acertou: ['Acertou. Milagre.', 'Na mosca. Coisa que o ataque nem sempre faz.'],
    errou: ['Errou feio.', 'Palpite de quem só olha o próprio número.'],
    fimBom: ['{v} acertos. Você acompanha o clube mais do que devia.', '{v}. Ou é o analista, ou trapaceou.'],
    fimRuim: ['{v} acertos. Você joga neste time mesmo?', '{v}. Nem o goleiro adversário conhece tão pouco.'],
    vazio: ['{ano} ainda está zerado. Aproveitem, é o único momento sem derrota.', 'Nenhum jogo em {ano} até agora. O melhor começo da história do clube.'],
  },

  // Narração da jogada animada: as seis primeiras na ordem dos toques; "gol" alterna.
  jogada: {
    lances: ['Doribull sai jogando. Milagre: sem falta.', 'Vergara recebe e finge que já sabia o que fazer.', 'Pedro domina. A torcida prende a respiração.', 'Tadashi carrega. Alguém avisa que pode soltar.', 'João Marcelo levanta a cabeça. O garçom está servindo.', 'Cabral na cara do gol. Reza, torcida.'],
    gol: ['GOL do Cabral. Seis jogadores e só um vai lembrar de quem foi o passe.', 'É gol! Printem, que isso é raro ensaiado assim.'],
  },

  // Resenha da última noite: o site escolhe uma frase de cada lista e troca a cada 5 horas.
  // {nome} é o jogador, {v} o número dele, {jogos} os jogos dele na noite, {placar} e {adv} o jogo.
  resenha: {
    noiteBoa: ['Noite boa. Podem se achar até o próximo jogo.', 'Ganharam mais do que perderam. Alguém chame a imprensa.'],
    noiteRuim: ['Noite para apagar do histórico. Pena que o site não apaga.', 'O time entrou em campo. Essa é a parte positiva.'],
    noiteIgual: ['Ficou no zero a zero moral. Ninguém ri, ninguém chora.', 'Saldo da noite: nem festa, nem velório.'],
    melhor: ['Nota {v}. Carregou o time e ainda vai cobrar o frete.', 'Nota {v}. Jogou como se alguém estivesse pagando.'],
    pior: ['Nota {v}. A comissão técnica quer uma palavrinha.', 'Nota {v}. Esteve em campo, segundo testemunhas.'],
    artilheiro: ['{v} gols em {jogos} jogos. O resto do time só assistiu.', '{v} gols. A bola já pede ordem de restrição.'],
    garcom: ['{v} assistências. Serviu a noite inteira, sem gorjeta.', '{v} assistências. Alguém tinha que trabalhar.'],
    goleada: ['{placar} no {adv}. Isso não foi jogo, foi abuso.', '{placar} no {adv}. O adversário já mudou de nome.'],
    vexame: ['{placar} contra {adv}. Não falaremos sobre isso. Mentira, falaremos.', '{placar} contra {adv}. O goleiro pede sigilo.'],
  },
};
