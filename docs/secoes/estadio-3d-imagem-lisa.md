## Estádio em 3D: a imagem sem blocos no computador sem placa (29/12/2026)

**O pedido.** O dono: "tente deixar sem esse ruído mas mantendo toda essa quantidade de fps". O Chrome do Windows sem placa estica a tela pequena repetindo o ponto, e o estádio por dentro saía em blocos.

**O que mudou** (`estadio3d.js`, só no modo sem placa)
- A tela tem sempre o tamanho de verdade, contando o zoom do Windows (até 1,5).
- O fundo guardado é desenhado com o dobro dos pontos e encolhido. Só custa quando a câmera anda, e a torcida de longe fica mais limpa.
- Quando falta fôlego, só o que se mexe sai menor (85%, depois 62%), num quadro à parte, com a profundidade do fundo, esticado liso por cima.
- Não usei o `esticador3d.js` aqui: ele reduziria também o fundo, que já vem pronto e nítido. A regra é a mesma (o navegador não estica nada). A briga na arquibancada usa o esticador, pelo `briga3d.js`.

**Conferido** no Barradão sem placa, tela de 888 x 638, no alívio máximo: junto da torcida 18 quadros por segundo, campo 21, com fumaça 15 a 17, com zoom de 125% 15. Sem alívio: 14 e 18. Pacote e páginas, 8 de 8. Imagens com fumaça e com a câmera girando.

**Falta.** Ver no Chrome do Windows: aqui os blocos não aparecem, porque o do Linux alisa. A bandeira nova (`bandeiras.js`) já entra na bandeira tomada e atualiza sozinha; o `panoPreso` da briga ainda não é usado no estádio.
