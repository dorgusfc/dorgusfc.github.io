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
};
