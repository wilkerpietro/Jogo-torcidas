## O peso do jogo até o menu (25/12/2026)

O pedido do dono: "outra pra ir trabalhando no motor do jogo". O quinto item: quanto o jogo baixa, no celular, e o que cortar.

| Baixado (comprimido, como o GitHub Pages entrega) | Antes | Depois |
|---|---|---|
| Aberto no menu | 8,9 MB | 3,4 MB |
| Começando uma partida | 9,0 MB | 3,5 MB |
| Até a primeira briga em 3D | 11,4 MB | 5,4 MB |

A cena sorteada na primeira briga muda (de 1,6 a 2,1 MB nas duas medidas), e isso responde por meio megabyte da última linha.

**O que mudou.** Os 277 escudos, as fotos das cidades, as bandeiras e as logos iam num arquivo só, baixado inteiro antes do menu. São cópias exatas do que já está em `img/`, e agora cada imagem é buscada
quando aparece (`TO.imagem`, em `js/nucleo.js`). Os scripts passaram a baixar juntos, em vez de um esperar o outro, e o boneco e o palco 3D continuam descendo depois do menu, sem segurar a tela.
O arquivo grande (`dados/imagens_jogo.js`) fica no repositório porque a página de teste da cidade 3D ainda usa.

**O custo da briga por quadro** (só a conta, sem o desenho, nesta máquina): 100 contra 100 na rua, 2,8 ms; 670 pessoas chegando na Vila Belmiro, 3,2 ms; 300 contra 300 lá, 6,4 ms, com picos de 15. Não há laço que valha mexer agora:
o maior gasto é decidir quem bate em quem, e essa parte já foi enxugada em setembro.

**Conferido:** o jogo aberto, a troca de sete painéis e a ficha de São Paulo, sem imagem quebrada e sem pedido que falhe.

**Dá pra cortar mais, depois de juntar o ramo da luta:** tirar os comentários do pacote (de 1,5 para 1,1 MB) e baixar o espanhol e o inglês só pra quem usa (0,2 MB). Hoje os comentários precisam ficar, porque é o pacote que
devolve à fonte as mudanças da luta. **Medida que falta:** o tempo até o menu num celular de verdade.
