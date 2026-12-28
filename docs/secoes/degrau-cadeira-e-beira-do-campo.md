## O degrau de concreto, a cadeira de verdade e a beira do campo (28/12/2026)

**Pedidos do dono:** "a parte da arquibancada sempre tem cor de concreto, somente as cadeiras que tem essas cores que estão aplicadas na arquibancada"; "aplique as peças de dentro do estádio nas fichas, pela chave pecas [...] Comece por um estádio só e me mostre antes de fazer os outros".

**Feito num estádio só, a Arena Fonte Nova**, à espera do sim do dono pros outros.

**No gerador (vale pra todos quando forem regravados):**

- Onde há cadeira, o degrau e o espelho são sempre de concreto. `pisoPintado` e `corEspelho` não valem mais debaixo de cadeira; `corDegrau`, só se for de tom de concreto.
- A cadeira é a peça da sessão dos modelos: a recolhível nas 13 arenas da lista `RECOLHIVEIS` (escolha pelo tipo do estádio, sem conferir uma a uma), a concha nas demais. `cadeiras: 'concha' | 'recolhivel'` na ficha ou no trecho manda mais. A recolhível entra aberta: fechada, vista de cima, ela some e a arena fica sem cor.
- `corrimaos: true`: a peça `corrimao_escada` a cada três degraus de cada escada.
- A trave das peças troca a caixa branca antiga. O travessão ganha largura, senão some visto de cima.
- A escada ganhou o espelho do meio degrau, que faltava.

**`ferramentas/estadios/dentro.mjs`:** `beiraDoCampo({ muro, bancos, cores, placas })` devolve as peças pra chave `pecas` (traves, bancos, mesa do árbitro, túnel, placas do nosso jogo, câmeras, maca, bandeirinhas); `guardaCorpo(contorno, a0, a1, y)`, o vidro da frente dos anéis. `dentro: true` na peça põe ela no nível do gramado.

**No assado:** `SO_CIMA=1` tira só a imagem do jogo, sem as fotos de conferência. Vários lotes podem correr ao mesmo tempo, porque a gravação relê o arquivo e troca só os estádios do lote. O `THREE_LOCAL` saiu.

**O peso:** as cadeiras só pesam na hora de gravar, porque o jogo mostra a imagem pronta. Mas a imagem da Fonte Nova foi de 268 pra 500 KB: com cada cadeira separada há mais detalhe. Em todos os estádios seriam uns 15 a 20 MB a mais no jogo, estimados por este.

**Conferido:** a máscara e os marcadores das 102 cenas são idênticos; a Fonte Nova passou nas duas cenas.

**Falta:** o sim do dono; o que fazer com os degraus pintados sem cadeira (Lacerdão, Rei Pelé, Junco...); nos estádios de alambrado, trocar o desenhado pelas peças `alambrado_*`. A velocidade no celular não foi medida.
