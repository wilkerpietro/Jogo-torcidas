## A praia e o metrô no sorteio (28/12/2026)

O pedido da sessão dos modelos: aplicar o remendo que põe as seis cenas novas no sorteio das brigas de bairro. Aplicado como veio.

**Quando caem.** Contado em todos os bairros do jogo: a praia, em 42 dos 973, só na briga da praça e só em cidade com praia (11 cidades); o metrô, em 138, na briga da praça e na da turma de bobeira, só em cidade com metrô (31). Cada bairro tem sempre a mesma cena.

**Um conserto junto.** Pra quem desliga o 3D, ou tem um aparelho em que ele não sobe, as duas abriam num fundo cinza: não há foto antiga delas. Agora abre a foto de cima da primeira variação, com o chão certo.

**Conferido.** As duas em 3D e em 2D, sem erro e com todo mundo no chão; entraram no `testar.mjs`, no grupo das brigas.

## Os quadros por segundo no celular (28/12/2026)

O pedido, a todas as sessões: medir a briga no celular, depois das árvores novas. **Só deu pra medir num celular simulado**, numa máquina sem placa de vídeo: ela diz quanto trabalho a cena dá, e não quantos quadros por segundo um aparelho faz.

Briga de 20 contra 20, tela de iPhone 13, antes e depois das árvores:

| Cena | Triângulos por quadro | Chamadas de desenho | Arquivo |
|---|---|---|---|
| Rua A | 397 mil → 455 mil | 274 → 273 | 1,2 → 1,5 MB |
| Praça A | 545 mil → 597 mil | 287 → 287 | 1,7 → 2,0 MB |
| Bar da lagoa A | 294 mil → 336 mil | 288 → 295 | 0,9 → 1,1 MB |
| Bairro nobre A | 307 mil → 400 mil | 258 → 266 | 0,7 → 1,3 MB |

As árvores somam de 10% a 30% de triângulos e quase nenhuma chamada. A diferença no trabalho do processador ficou dentro do erro da medida. O que mais pesa é a sombra: com `?qualidade=baixa`, o bairro nobre cai de 396 mil pra 210 mil triângulos e de 260 pra 126 chamadas.

**Pra medir num celular de verdade:** abrir o jogo com `?quadros=1` no fim do endereço (`.../cenario3d/jogo.html?quadros=1`). No canto de cima aparecem os quadros por segundo, a cena, a média e o pior segundo. Junto com `&cena3d=bairro-n1-a` ele escolhe a variação. Abaixo de 30 na média, o
primeiro corte é desligar a sombra sozinho no aparelho lento. Não mexi nisso sem a medida.
