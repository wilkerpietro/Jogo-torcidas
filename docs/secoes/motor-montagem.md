## A fonte do jogo e o gerador do pacote (25/12/2026)

O pedido do dono: "outra pra ir trabalhando no motor do jogo". O primeiro item: `cenario3d/js/jogo.js` e `jogo_casca.js` eram gerados por um
`montar.sh` que não está no repositório.

**O que se achou.** O pacote é a lista de `<script>` do `index.html`, na ordem, com um cabeçalho `/* ===== arquivo ===== */` por arquivo;
`css/jogo.css` é a mesma coisa com as folhas de estilo. Desde 13/11/2026 as mudanças do jogo vinham sendo feitas direto no pacote, e a fonte (`js/`,
`dados/`, `css/`) ficou pra trás: 32 arquivos de código e 5 de estilo diferentes. Remontar a partir dela apagaria a briga em três comandos, a invasão
da sede, a reunião com o clube, o tutorial e o resto de novembro e dezembro.

**O que mudou.**
- `ferramentas/montar.mjs`: monta os três arquivos; `--conferir` só diz se estão em dia; `--desmontar` faz o caminho de volta (o que foi editado no
  pacote vai pra fonte).
- A fonte recebeu o que estava no pacote. Quatro arquivos só existiam dentro dele e viraram arquivo: `dados/i18n/assalto.js`, `rua.js`,
  `graficos.js` e `js/ui/graficos.js`.
- **Daqui pra frente se edita `js/`, `dados/`, `css/` e `index.html`, e se roda `node ferramentas/montar.mjs`.** O pacote não se edita.
- O script do `index.html` com `data-fora-do-pacote` não entra no pacote (o Three.js e o boneco antigos, da página `index.html?2d`).

**A prova.** O pacote remontado contra o que estava no ar: `jogo.js` muda no cabeçalho, ganha 36 linhas em branco e dois `;` entre arquivos (a emenda
agora é uma só pra todos); `jogo.css` perde 2 linhas em branco; a casca é igual, fora o cabeçalho. Nenhuma linha de código mudou. Abertas sem erro no
console: `cenario3d/jogo.html`, `index.html?2d`, `arredores.html`, `briga3d.html`, `bonecos.html` e `vitrine-torcidas.html`.

**Pra quem junta os ramos.** Ramo que mexeu no `jogo.js` (é o caso do `claude/luta-dinamica`): junte, resolva o que houver no `jogo.js`, rode
`node ferramentas/montar.mjs --desmontar` e depois `node ferramentas/montar.mjs`.

**O que falta.** `dados/imagens_jogo.js`, `dados/boneco_glb.js` e `dados/escudos_embutidos.js`, em `cenario3d/`, também vinham do `montar.sh` e ainda não têm gerador.
O capítulo 4.1 da parte V do livro ainda fala do `montar.sh` que falta.
