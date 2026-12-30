"""Busca os dados do Dorgus FC na EA e atualiza a pasta dados/.

Uso:
  python coletar.py              busca e salva
  python coletar.py --publicar   busca, salva e envia para o GitHub

A EA so entrega as 10 ultimas partidas de cada tipo. Por isso este script
guarda todas em dados/clube.json e nunca apaga as antigas.
"""
import json
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

CLUBE = "2315598"
BASE = "https://proclubs.ea.com/api/fc/"
PLAT = "platform=common-gen5"
TIPOS = {"leagueMatch": "Liga", "playoffMatch": "Playoff", "friendlyMatch": "Amistoso"}
POSICOES = {"goalkeeper": "Goleiro", "defender": "Defensor", "midfielder": "Meio-campo", "forward": "Atacante"}
PASTA = Path(__file__).resolve().parent
ARQUIVO = PASTA / "dados" / "clube.json"

ROTAS = {
    "totais": f"clubs/overallStats?{PLAT}&clubIds={CLUBE}",
    "elenco": f"members/stats?{PLAT}&clubId={CLUBE}",
    **{t: f"clubs/matches?{PLAT}&clubIds={CLUBE}&matchType={t}&maxResultCount=10" for t in TIPOS},
}


def buscar_direto():
    dados = {}
    for nome, rota in ROTAS.items():
        with urllib.request.urlopen(BASE + rota, timeout=15) as r:
            dados[nome] = json.load(r)
    return dados


def buscar_navegador():
    """Abre o Edge (ou o Chrome) e le os mesmos enderecos por ele."""
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        erro = None
        for canal in ("msedge", "chrome"):
            try:
                # A EA recusa o navegador invisivel; a janela normal abre fora da tela.
                nav = p.chromium.launch(channel=canal, headless=False, args=["--window-position=-32000,-32000"])
                break
            except Exception as e:
                erro = e
        else:
            raise erro
        try:
            pagina = nav.new_page()
            pagina.goto(BASE + ROTAS["totais"], timeout=45000)
            js = "async u => { const r = await fetch(u); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }"
            return {nome: pagina.evaluate(js, BASE + rota) for nome, rota in ROTAS.items()}
        finally:
            nav.close()


def buscar():
    try:
        return buscar_direto()
    except Exception as e:
        print(f"Busca direta falhou ({e}). Tentando pelo navegador...")
    # O navegador as vezes fecha no meio da leitura: vale uma segunda tentativa.
    for tentativa in (1, 2):
        try:
            return buscar_navegador()
        except ImportError:
            sys.exit("Instale o Playwright e rode de novo:  python -m pip install playwright")
        except Exception as e:
            # So a primeira linha: o resto do erro e detalhe interno do Playwright.
            motivo = (str(e).splitlines() or [type(e).__name__])[0]
            if tentativa == 1:
                print(f"O navegador falhou ({motivo}). Tentando de novo...")
                time.sleep(5)
    sys.exit(f"Nao foi possivel buscar os dados ({motivo}). Nada foi alterado.")


def converter_partida(m, tipo):
    nos = m["clubs"][CLUBE]
    outro, eles = next((i, c) for i, c in m["clubs"].items() if i != CLUBE)
    a = m.get("aggregate") or {}
    x, y = a.get(CLUBE, {}), a.get(outro, {})

    def par(k):
        return [int(x.get(k, 0)), int(y.get(k, 0))]

    def precisao(d):
        return round(100 * int(d.get("passesmade", 0)) / max(1, int(d.get("passattempts", 0))))

    jog = [
        [p["playername"], float(p["rating"]), int(p["goals"]), int(p["assists"]), int(p["mom"])]
        for p in m.get("players", {}).get(CLUBE, {}).values()
    ]
    return {
        "id": str(m["matchId"]),
        "quando": int(m["timestamp"]),
        "tipo": tipo,
        "adv": (eles.get("details") or {}).get("name") or "Adversário",
        "gp": int(nos["goals"]),
        "gc": int(eles["goals"]),
        "stats": [par("shots"), par("passesmade"), [precisao(x), precisao(y)], par("tacklesmade")],
        "jog": sorted(jog, key=lambda j: -j[1]),
    }


def converter_jogador(m):
    n = lambda k: int(float(m.get(k) or 0))
    return {
        "nome": m["name"],
        "pos": POSICOES.get(m.get("favoritePosition"), "Jogador"),
        "geral": n("proOverall"), "jogos": n("gamesPlayed"), "gols": n("goals"), "assist": n("assists"),
        "nota": float(m.get("ratingAve") or 0), "craque": n("manOfTheMatch"), "vit": n("winRate"),
        "passes": n("passSuccessRate"), "final": n("shotSuccessRate"), "desarmes": n("tacklesMade"),
    }


def juntar(antigo, bruto):
    """Soma o que chegou agora ao historico. Devolve (dados, novas, faltando)."""
    t = next(c for c in bruto["totais"] if str(c["clubId"]) == CLUBE)
    totais = {
        "v": int(t["wins"]), "e": int(t["ties"]), "d": int(t["losses"]), "jogos": int(t["gamesPlayed"]),
        "gp": int(t["goals"]), "gc": int(t["goalsAgainst"]), "sr": int(t["skillRating"]),
    }
    partidas = {p["id"]: p for p in antigo.get("partidas", [])}
    # As partidas do historico inicial nao tinham o codigo da EA: casa por adversario e minuto.
    iniciais = {(p["adv"], p["quando"] // 60): i for i, p in partidas.items() if i.startswith("h")}
    novas = []
    for chave, nome in TIPOS.items():
        for m in bruto[chave] or []:
            p = converter_partida(m, nome)
            velho = iniciais.get((p["adv"], p["quando"] // 60))
            if velho:
                partidas.pop(velho, None)
            elif p["id"] not in partidas:
                novas.append(p)
            partidas[p["id"]] = p
    antes = antigo.get("totais", {}).get("jogos")
    oficiais = sum(p["tipo"] != "Amistoso" for p in novas)
    faltando = max(0, totais["jogos"] - antes - oficiais) if antes is not None else 0
    dados = {
        "atualizado": int(time.time()),
        "totais": totais,
        "elenco": [j for j in map(converter_jogador, bruto["elenco"]["members"]) if j["jogos"]],
        "partidas": sorted(partidas.values(), key=lambda p: -p["quando"]),
    }
    if not dados["elenco"]:
        raise ValueError("A EA devolveu o elenco vazio")
    return dados, novas, faltando


def salvar(dados):
    ARQUIVO.parent.mkdir(exist_ok=True)
    texto = json.dumps(dados, ensure_ascii=False, separators=(",", ":"))
    for caminho, conteudo in ((ARQUIVO, texto), (ARQUIVO.with_suffix(".js"), f"window.DADOS={texto};\n")):
        tmp = caminho.with_name(caminho.name + ".tmp")
        tmp.write_text(conteudo, encoding="utf-8")
        tmp.replace(caminho)


def publicar():
    arquivos = ("dados/clube.json", "dados/clube.js")
    msg_dados, msg_juncao = "Atualiza dados do clube", "Junta o GitHub aos dados do clube"

    def git(*a):
        return subprocess.run(["git", *a], cwd=PASTA).returncode

    def ler(*a):
        r = subprocess.run(["git", *a], cwd=PASTA, capture_output=True, encoding="utf-8", errors="replace")
        return r.returncode, r.stdout.strip()

    def parar(motivo):
        sys.exit(f"Nao publiquei: {motivo} Os dados estao salvos neste computador.")

    branch = ler("branch", "--show-current")[1]
    if branch != "main":
        parar(f"a pasta esta na branch '{branch}', e nao na main.")
    if ler("rev-parse", "-q", "--verify", "MERGE_HEAD")[0] == 0:
        parar("ha uma juncao (merge) do Git pela metade.")
    if git("fetch", "origin", "main"):
        parar("nao consegui falar com o GitHub.")

    # git push envia todos os commits pendentes. So passam os que este script criou:
    # os de dados e, depois de um envio que falhou, a juncao feita por ele.
    codigo, pendentes = ler("rev-list", "origin/main..HEAD")
    if codigo:
        parar("nao consegui comparar com o GitHub.")
    for c in pendentes.split():
        pais, assunto = ler("show", "-s", "--format=%P%n%s", c)[1].split("\n", 1)
        juncao = len(pais.split()) > 1
        # --cc lista, numa juncao, so o que foi mudado a mao alem das duas partes.
        mudou = ler("diff-tree", "--no-commit-id", "--name-only", "-r", "--cc", c)[1].splitlines()
        if juncao:
            permitido = assunto == msg_juncao and not mudou
        else:
            permitido = assunto == msg_dados and set(mudou) <= set(arquivos)
        if not permitido:
            parar(f"o commit {c[:7]} ainda nao foi enviado e nao e uma atualizacao automatica.")

    if git("add", *arquivos):
        parar("o Git nao conseguiu separar os dados.")
    if git("diff", "--cached", "--quiet", "--", *arquivos):
        if git("commit", "-m", msg_dados, "--", *arquivos):
            parar("o commit falhou. Confira se o Git tem nome e e-mail configurados.")

    # Junta o que ha de novo no GitHub. Sem rebase nem force: o historico nao muda.
    if git("merge", "--ff", "-m", msg_juncao, "origin/main"):
        ler("merge", "--abort")  # se houve conflito, volta ao que era
        parar("nao consegui juntar com o que esta no GitHub.")
    if git("push", "origin", "main"):
        parar("o envio ao GitHub falhou. Tento de novo na proxima vez.")


def main():
    antigo = json.loads(ARQUIVO.read_text(encoding="utf-8")) if ARQUIVO.exists() else {}
    dados, novas, faltando = juntar(antigo, buscar())
    salvar(dados)
    print(f"{len(novas)} partida(s) nova(s). {len(dados['partidas'])} guardadas, {dados['totais']['jogos']} no total da EA.")
    if faltando:
        print(f"ATENCAO: {faltando} partida(s) ficaram de fora. Rode a busca com mais frequencia.")
    if "--publicar" in sys.argv:
        publicar()


if __name__ == "__main__":
    main()
