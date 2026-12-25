## O ramo da luta: a junção de teste (25/12/2026)

O pedido do dono: que a sessão do motor cuidasse do motor do jogo. Este item é olhar o ramo `claude/luta-dinamica` (54 commits, 21 a 23/12) sem juntar:
a junção foi feita numa cópia local, com o ramo do jogo e o do motor de 25/12, e não subiu.

**O que conflita.** Sem preparo, o git acusa 43 arquivos. Quase tudo é o carimbo `?v=`, que mudou nos dois lados. Com o carimbo igualado, sobram 12 trechos em 10
arquivos, e nenhum é briga de regra:

| Arquivo | O que fazer |
|---|---|
| `cidade3d.html`, `planta.html`, `estrada3d.js` | ficar com a linha da luta (importa `quantosOnibus`) |
| `jogo.html`, `jogo2d.js`, `briga3d.js` (3 trechos) | ficar com a luta (carregam os arquivos novos: roupas, barras de vida, modo leve, horizonte) |
| os três `bonecos3*.js` | ficar com a farda nova da luta, sem o `corBone` e o `barba` repetidos |
| `jogo.js` | ficar com o do motor (é o bloco morto que saiu) |

**A receita.** (1) no ramo da luta, trocar o carimbo pelo do ramo do jogo; (2) juntar e resolver como na tabela; (3) `node ferramentas/montar.mjs --desmontar` e
`node ferramentas/montar.mjs`, porque a luta editou o pacote e a fonte hoje é `js/`; (4) `node ferramentas/testar.mjs`.

**Depois desta junção** o motor mudou mais em `combate.js`, `briga3d.js` e `jogo2d.js` (a chegada nos arredores, o peso): podem aparecer mais dois ou três trechos, resolvidos do mesmo jeito. No
`briga3d.js`, a linha `assentos` certa é a do motor; no `jogo2d.js`, as roupas da luta entram na lista que baixa junto.

**O que quebra.** Nada do que os testes veem: na cópia junta passaram o pacote, as regras, as páginas, o ano simulado, as cenas e os 20 tipos de briga. A única diferença é que a
briga agora abre perguntando como vai ser o bote e fica parada até a resposta; o teste aprendeu a apertar "Começar". O grupo `estadios` não foi rodado na cópia.

**O que falta pra ele entrar no jogo.**
- **A resposta do dono** sobre a dificuldade da emboscada no posto. O diário do ramo deixa outra pergunta aberta: a bomba primeiro venceu 21 de 24 brigas de teste e as duas pontas, 6 de 24.
- **O peso.** O ramo traz 88 MB de arquivos novos, quase tudo cenário do Blender (26 cenas de 2 a 4 MB). Cada briga baixa só a cena dela, mas as roupas (`uniformes.js`, 0,6 MB,
  e mais três arquivos) entram na abertura do jogo pra todo mundo. Dá pra adiar as roupas pra primeira cena.
- **O celular de verdade**: a sessão da luta mediu 69 ms por quadro no modo leve numa máquina sem placa de vídeo; falta jogar num celular.

**Conselho:** juntar logo. É trabalho pronto e testado, e cada semana que o ramo fica fora o `jogo.js` dos dois se afasta mais.
