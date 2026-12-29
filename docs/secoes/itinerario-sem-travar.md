## O itinerário não trava enquanto a rua se monta (29/12/2026)

**O pedido.** Da sessão principal: a chegada adiantada fazia o itinerário travar de 2 a 3 s de cada vez no computador sem placa. Nenhuma parada devia passar de uns 100 ms, sem mudar a imagem e sem piorar a espera de quem abre a cena antes da hora.

**O que mudou.** Em vez de fatiar a montagem, ela saiu da página: roda numa segunda linha do navegador (um worker).
- `cenario3d/js/chegada_linha.js` (novo) roda o mesmo gerador, `montarNaHora`, e devolve tudo pronto: as contas da rua, as fotos já lidas e no tamanho, as alturas, o piso e os postes.
- `rua_junta3d.js` foi dividido: `contasDaRua` (a conta, que serve nos dois lugares) e `montarRua` (o envio pra memória de vídeo, na página, que devolve a vez a cada 8 ms enquanto ninguém espera a cena; com a cena aberta, vai de uma vez).
- O gerador não mudou. O que ele usa da página são só a tela solta dos letreiros e o carregador de fotos, trocados na segunda linha.
- A altura das casas de fora do mapa passou de lista por nome pra grade: levava 1,7 s no Allianz.
- **Se a segunda linha falhar**, a página monta sozinha, como antes.

O Castelão e o Maracanã, gravados, também se abrem lá: travavam mais de 1 s. Celular e placa de verdade seguem pelo caminho de antes: nada disto é usado neles.

**Medido** nesta máquina, com o adiantamento rodando:

| | Maior parada, antes → agora | Tempo até a rua ficar pronta, antes → agora |
|---|---|---|
| Serrinha | 1.305 → 41 ms | 2,4 → 2,4 s |
| Vila Belmiro | 2.083 → 43 ms | 6,1 → 6,4 s |
| Allianz Parque | 3.508 → 60 ms | 8,0 → 7,2 s |
| São Januário | 1.410 → 96 ms | 4,0 → 4,0 s |
| Castelão (gravado) | 1.187 → 82 ms | 1,6 → 1,5 s |
| Maracanã (gravado) | 1.384 → 43 ms | 1,8 → 2,1 s |

Os 97 estádios montados em sequência: todos vieram da segunda linha, e a pior parada foi de 107 ms. Quem abre a cena sem esperar não perde: Serrinha 4,7 → 4,6 s, Vila 8,6 → 7,9, Allianz 11,0 → 8,8 (uma medida de cada, em horas diferentes).

**Dois consertos de entregas anteriores**, achados na comparação das imagens, sem placa: o nome da rua no asfalto estava borrado (a foto comprida ia esticada pra pilha), e a faixa de pedestre e a pintura da rua sumiam a 45 m, por estarem marcadas como peça miúda.

**A imagem**: contra a rua solta, quatro câmeras na Vila, no Allianz, no Castelão e no Maracanã, até 0,49 tom em 255 de diferença média.

**Conferido**: `pacote`, `cenas` e `brigas`, 27 de 27, com dois testes novos: a página não para enquanto a chegada se monta (com folga pra máquina cheia), e sem a segunda linha a página monta sozinha.

**O que falta.** A maior parada que sobra é preparar o reflexo do céu, uns 50 ms seguidos numa chamada só. Num computador mais lento ela pode passar de 100.
