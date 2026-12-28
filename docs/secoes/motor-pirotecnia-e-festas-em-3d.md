# A pirotecnia no jogo, a festa em 3D de volta e a briga que não acabava (28/12/2026)

**O pedido do dono**: aplicar `ferramentas/modelos/pedidos/pirotecnia_e_faixas.patch` e rodar `node ferramentas/montar.mjs`, com o aviso de que o mosaico, o bandeirão e os trapos em 3D não rodavam no jogo atual.

## O remendo

Juntei o ramo dos modelos (um commit à frente) e apliquei. O que ele faz está em `pirotecnia-e-faixas.md`.

**As faixas exatamente na frente do alambrado** (dono, no mesmo dia: "tá torto claramente, no castelão"; "tem que ficar exatamente à frente do alambrado"). Em `js/diajogo/combate.js`:
- `trechoLiso`: no Castelão o setor passa da quina, onde a linha do alambrado faz um degrau, e duas faixas emendadas saíam atravessadas na escada. O enchimento agora para onde a linha quebra, vira pro lado de fora ou não tem arquibancada.
- `trilhoNoAlambrado` e `desenharNoTrilho`: a faixa era desenhada num arco aproximado, 3 px longe do muro, e a fresta crescia na curva. Agora a borda de cima encosta na face do muro (a linha `frente` da cena) ponto a ponto, inclusive na curva. O lugar da faixa
  no jogo, de onde ela é tomada, não mudou.
- `cenaDaPirotecnia`: a fila de fumaça e de fogos usa o mesmo trecho contínuo e não passa mais da quina.

**Conferido.** Na tela, de perto: Castelão, Barradão, Allianz Parque, Mineirão e Beira-Rio. Por conta, em 93 estádios: nenhuma faixa por cima da outra.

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

- **Pra sessão dos modelos** (`pirotecnia3d.js`): a fumaça tapa as faixas enquanto dura.
- A velocidade num celular de verdade, com a festa cheia.
- Uma briga no estádio até tomarem a faixa, vista na tela.
