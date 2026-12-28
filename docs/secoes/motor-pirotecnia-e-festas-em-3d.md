# A pirotecnia no jogo, a festa em 3D de volta e a briga que não acabava (28/12/2026)

**O pedido do dono**: aplicar `ferramentas/modelos/pedidos/pirotecnia_e_faixas.patch` e rodar `node ferramentas/montar.mjs`, com o aviso de que o mosaico, o bandeirão e os trapos em 3D não rodavam no jogo atual.

## O remendo

Juntei o ramo dos modelos (um commit à frente) e apliquei. O que ele faz está em `pirotecnia-e-faixas.md`.

**As faixas exatamente na frente do alambrado** (dono, no mesmo dia: "tá torto claramente, no castelão"; "tem que ficar exatamente à frente do alambrado"). Em `js/diajogo/combate.js`:
- `trechoLiso`: no Castelão o setor passa da quina, onde a linha do alambrado faz um degrau, e duas faixas emendadas saíam atravessadas na escada. O enchimento agora para onde a linha quebra, vira pro lado de fora ou não tem arquibancada.
- `trilhoNoAlambrado` e `desenharNoTrilho`: a faixa era desenhada num arco aproximado, 3 px longe do muro, e a fresta crescia na curva. Agora a borda de cima encosta na face do muro (a linha `frente` da cena) ponto a ponto, inclusive na curva. O lugar da faixa
  no jogo, de onde ela é tomada, não mudou.
- `cenaDaPirotecnia`: a fila de fumaça e de fogos usa o mesmo trecho contínuo e não passa mais da quina.

**O espaço da pirotecnia em todos os estádios** (dono, no mesmo dia: "em todos os estádios o espaço de pirotecnia está colocado?"). Não estava:
- Os três estádios genéricos (`estadio-10`, `-20`, `-40`), onde jogam os 248 clubes de fora do Brasil, não tinham as pontas do setor, e nada acendia. Agora valem as pontas da própria faixa.
- O Castelão com mando do Ceará e o do clássico (três variações `estadio-castelao@...`) têm a linha do muro velha, por dentro do gramado. A foto é a mesma da base, e o jogo passa a usar a linha da base (`linhaDaCena`).
- No Mineirão a faixa e a fila subiam pelo vão da escada, onde o muro entra na arquibancada. Esse pedaço não conta mais como frente.
- A fila é reta: na curva, ela para antes de cortar por dentro do campo.

**Conferido.** As 105 cenas de estádio têm o espaço nos 628 setores. Faixa da casa contra a foto, uma a uma, em 93 estádios: certas em 92; a Vila Belmiro é o caso abaixo. Na tela, com a pirotecnia acesa: Castelão e duas variações, Mineirão, Maracanã,
Vila Belmiro e o genérico de 40 mil. A fumaça fica entre o muro e o campo e não tapa as faixas.

## A festa em 3D voltou

**A causa.** Quem chamava `atualizar3d` (`festas_cena.js`) era o boneco antigo. O boneco novo (`bonecos3_cena.js`) não herdou a chamada, nem a pose de braços erguidos, e a festa caía no desenho plano.

**O que mudou.** O boneco novo chama a festa a cada quadro, passa a biblioteca 3D pra ela e tem a pose de volta. O mosaico, o mosaico 3D, o bandeirão, os trapos e o papel picado aparecem em 3D, como o dono pediu em 11/10/2026.

**Conferido** no Castelão, na montagem do jogo assistido, com cinco festas compradas: as 90 pessoas do setor de braços erguidos, sem erro no console.

## A briga nos arredores que não acabava

Apareceu na bateria. Não veio deste remendo.

**A causa.** Quem fugia pro portão empurrava o cordão da PM pra sempre, e a briga não acabava. As outras saídas já davam a volta na PM (regra de 24/08); a do portão, criada em 17/11, não.

**O que mudou** (`rotaDeFuga`, `desvioProPortao`, `separar`):
- A fuga pro portão dá a volta na PM.
- Quem fica 8 segundos sem sair do lugar, cercado por PM e grade, passa pela linha.

**Medido**, brigas nos arredores do Allianz Parque, sem desenho:

| | brigas | sem fim | nove em cada dez acabam em até |
|---|---|---|---|
| antes | 28 | 5 | 420 s (o limite do teste) |
| só com a volta na PM | 35 | 3 | 204 s |
| com as duas mudanças | 38 | 0 | 158 s |

## O que falta

- **Pra sessão dos estádios:**
  - Vila Belmiro: a linha `frente` da cena passa no meio das cadeiras, uns 30 px pra trás do muro da foto, e a faixa sai em cima delas.
  - Castelão: refazer as três variações (`@ceara`, `@fortaleza@ceara`, `@ceara@fortaleza`), que ficaram com a linha e os pontos das faixas de antes da base nova.
- O espaço é curto (menos de 80 px) em setores da Arena do Grêmio, do Allianz Parque, da Vila Belmiro e na visitante do Mineirão: a pirotecnia acende, mais apertada.
- A velocidade num celular de verdade, com a festa cheia.
- Uma briga no estádio até tomarem a faixa, vista na tela.
