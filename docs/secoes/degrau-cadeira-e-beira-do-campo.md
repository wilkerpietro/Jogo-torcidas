## O degrau de concreto, a cadeira de verdade e a beira do campo (28/12/2026)

**Pedidos do dono:** "a parte da arquibancada sempre tem cor de concreto, somente as cadeiras que tem essas cores que estão aplicadas na arquibancada"; "aplique as peças de dentro do estádio nas fichas, pela chave pecas [...] Comece por um estádio só e me mostre antes de fazer os outros".

O primeiro foi a Arena Fonte Nova. O dono viu e respondeu: "ficou bonito, mas faça o prompt pra sessão demais modelos pra pedir pra aprimorar o gramado também, mas paralelamente faça os outros estádios". O pedido do gramado foi pra sessão dos modelos no mesmo dia.

**Nos outros estádios:** `comDentro(ficha)`, em `dentro.mjs`, mede a sobra entre a linha e a beira do primeiro anel e põe só o que cabe, sem encostar em bloco nenhum. A caixa que fazia de banco vira o banco de verdade, no mesmo lugar; o banco já desenhado em detalhe fica. `beira: false` na ficha desliga; `beira: { bancos, lado, tunel, placas, trave }` ajusta. O alambrado do chão virou peça: de vidro onde a ficha pede `corTela`, de tela nos demais.

**Escolhas minhas, sem foto:** a lista `GRANDES` (as séries A e B e as arenas) leva placa de LED, banco coberto e túnel onde couber; os demais, placa inclinada, banco simples e trave de rede caída. Onde a ficha não tinha banco nenhum, entram dois do lado de baixo.

**Degrau pintado e sem cadeira:** a pintura ficou, porque ali a cor é do próprio degrau. O dono foi perguntado e não respondeu sobre isso.

**De fora:** só a Serra Dourada (o Castelão, o Bezerrão e o Serejão entraram depois: `castelao-bezerrao-serejao.md`).

**No gerador (vale pra todos quando forem regravados):**

- Onde há cadeira, o degrau e o espelho são sempre de concreto. `pisoPintado` e `corEspelho` não valem mais debaixo de cadeira; `corDegrau`, só se for de tom de concreto.
- A cadeira é a peça da sessão dos modelos: a recolhível nas 13 arenas da lista `RECOLHIVEIS` (escolha pelo tipo do estádio, sem conferir uma a uma), a concha nas demais. `cadeiras: 'concha' | 'recolhivel'` na ficha ou no trecho manda mais. Uma cadeira a cada 0,8 m, pouco maior que a real, pra se ler de cima; na curva, quantas couberem na célula. A recolhível entra aberta: fechada, vista de cima, ela some e a arena fica sem cor.
- `corrimaos: true`: a peça `corrimao_escada` a cada três degraus de cada escada.
- A trave das peças troca a caixa branca antiga. O travessão ganha largura, senão some visto de cima.
- A escada ganhou o espelho do meio degrau, que faltava.

**`ferramentas/estadios/dentro.mjs`:** `beiraDoCampo({ muro, bancos, cores, placas })` devolve as peças pra chave `pecas` (traves, bancos, mesa do árbitro, túnel, placas do nosso jogo, câmeras, maca, bandeirinhas); `guardaCorpo(contorno, a0, a1, y)`, o vidro da frente dos anéis. `dentro: true` na peça põe ela no nível do gramado.

**No assado:** `SO_CIMA=1` tira só a imagem do jogo, sem as fotos de conferência. Vários lotes podem correr ao mesmo tempo, porque a gravação relê o arquivo e troca só os estádios do lote. O `THREE_LOCAL` saiu.

**O peso:** as cadeiras só pesam na hora de gravar, porque o jogo mostra a imagem pronta. O conjunto das imagens de dentro foi de 27,8 pra 30,1 MB.

**Conferido:** 88 estádios e as duas variantes do Maracanã regravados. A máscara e os marcadores das 102 cenas são idênticos aos de antes, que passaram nos testes. Testados de novo nas duas cenas, sem falha: Fonte Nova, Vila Belmiro, Presidente Vargas, Mineirão, Morumbi, Romeirão, Junco, Lacerdão, Curuzu, Mangueirão, Maracanã, Grêmio e Barradão; Morumbi e Romeirão dão o aviso "assento nos arredores não bate" até a cena de fora ser regravada. Já vinham de antes: na Vila Belmiro o chão tem duas partes, e na Ulrico Mursa e no Presidente Vargas o bonde nasce a menos de 1,1 m da beira do lance.

**Falta:** encaixar o gramado novo quando a sessão dos modelos entregar; medir a velocidade no celular.
