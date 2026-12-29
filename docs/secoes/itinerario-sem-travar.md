## O itinerário não trava enquanto a rua se monta (29/12/2026)

**O pedido.** Da sessão principal: a chegada adiantada fazia o itinerário travar de 2 a 3 s de cada vez no computador sem placa. Nenhuma parada devia passar de uns 100 ms, sem mudar a imagem e sem piorar a espera de quem abre a cena antes da hora.

**O que mudou.** Em vez de fatiar a montagem, ela saiu da página: roda numa segunda linha do navegador (um worker).
- `cenario3d/js/chegada_linha.js` (novo) roda o mesmo gerador, `montarNaHora`, e devolve tudo pronto: as contas da rua, as fotos já lidas e no tamanho, as alturas, o piso e os postes.
- `rua_junta3d.js` foi dividido: `contasDaRua` (a conta, que serve nos dois lugares) e `montarRua` (o envio pra memória de vídeo, na página, que devolve a vez a cada 8 ms enquanto ninguém espera a cena; com a cena aberta, vai de uma vez).
- O gerador não mudou. O que ele usa da página são só a tela solta dos letreiros e o carregador de fotos, trocados na segunda linha.
- A altura das casas de fora do mapa passou de lista por nome pra grade: levava 1,7 s no Allianz.
- **Se a segunda linha falhar**, a página monta sozinha, como antes.

O Castelão e o Maracanã, gravados, seguem pelo caminho de antes. Celular e placa de verdade também: nada disto é usado neles.

**Medido** nesta máquina, com o adiantamento rodando:

(em medição)

**Dois consertos de entregas anteriores**, achados na comparação das imagens, sem placa: o nome da rua no asfalto estava borrado (a foto comprida ia esticada pra pilha), e a faixa de pedestre e a pintura da rua sumiam a 45 m, por estarem marcadas como peça miúda.

**A imagem**: contra a rua solta, quatro câmeras na Vila e no Allianz, até 0,36 tom em 255 de diferença média.

**Conferido**: (em andamento: não juntar ainda)

**O que falta.** A maior parada que sobra é preparar o reflexo do céu, uns 50 ms seguidos numa chamada só. Num computador mais lento ela pode passar de 100.
