# Site do Dorgus FC

Site simples (HTML, CSS e JavaScript), sem WordPress. Um script em Python busca os dados na EA e guarda o histórico.

## Ver no computador
Abra `index.html` com dois cliques.

## Atualizar os dados
1. Instale o Python em python.org e marque "Add Python to PATH".
2. Nesta pasta, rode `python coletar.py`.
3. Se a busca direta falhar, rode `python -m pip install playwright` e tente de novo. O script passa a usar o Edge ou o Chrome já instalado.

## Colocar no ar com GitHub Pages
1. Crie um repositório vazio e público no GitHub.
2. Nesta pasta:
   ```
   git init -b main
   git add .
   git commit -m "Primeira versão do site"
   git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
   git push -u origin main
   ```
3. No GitHub: Settings > Pages > Deploy from a branch > main > / (root).

## Atualizar sozinho
Teste primeiro `atualizar.bat` (só atualiza os arquivos deste computador) e depois `atualizar.bat --publicar` (também envia os dados ao site). Confira `atualizar.log`: o código 0 indica sucesso.

Quando os dois testes passarem, `agendar.bat` cria ou substitui a tarefa Dorgus FC, que busca e publica a cada 5 horas, com o computador ligado e você logado. Atenção: a EA só entrega as 10 últimas partidas de cada tipo; se jogarem mais que isso entre duas buscas, as mais antigas ficam fora do histórico. A publicação só funciona com a pasta na branch `main` e envia apenas os dois arquivos de `dados/`. A tarefa roda escondida e, se o navegador for necessário, a janela dele abre fora da tela. Para saber se deu certo, veja o `atualizar.log`.

Para desligar: `schtasks /Delete /TN "Dorgus FC"`

## Arquivos
| Arquivo | Para que serve |
|---|---|
| `index.html`, `estilo.css`, `app.js` | A página |
| `coletar.py` | Busca na EA e soma ao histórico |
| `dados/clube.json` | Histórico. Não apague: a EA só entrega as 10 últimas partidas de cada tipo |
| `dados/clube.js` | Cópia do histórico que a página lê |

Página independente, sem afiliação com a Electronic Arts. O endereço de dados da EA não tem documentação oficial e pode mudar.
