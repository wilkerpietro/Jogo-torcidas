# O que a sessão do motor fez (25 a 28/12/2026)

Levantamento pedido pela sessão principal em 28/12/2026. "No jogo" quer dizer no ramo principal, em 7d94fb16, sem parâmetro no endereço. O jogo é `cenario3d/jogo.html`.

## O que se vê jogando

| O que foi feito | Commit ou arquivo | Onde se vê | No jogo? |
|---|---|---|---|
| O jogo abre mais leve: 3,4 MB até o menu, eram 8,9 | 6cbc807 | O menu; na aba de rede do navegador, os escudos descem só quando aparecem | sim (medido em 25/12) |
| A loja vendida por dívida entra uma vez no caixa, não duas | 38797c0 | O caixa, depois de 30 dias no vermelho com loja | sim |
| A caixa de 5 bombas tem os 15% de desconto do galpão | 38797c0 | A compra de bombas, com galpão: R$ 1.700 | sim |
| O botão de fugir da defesa diz o que o jogo cobra (Moral −15, Relação −13) | 38797c0 | O cartão de ataque ao bar ou à sede | sim (só o texto mudou) |
| A segunda viagem da semana é cobrada (R$ 2.400 a R$ 3.500) | c219277 | O caixa, em semana com dois jogos fora | sim |
| O relatório da semana fecha com o caixa | c219277 | O fechamento da semana | sim |
| A festa de aniversário marcada no próprio dia acontece, no dia seguinte | c219277 | Marcar a festa no dia do aniversário | sim |
| O presidente não vai mais embora quando abre subsede em outra cidade | c219277 | Abrir subsede e ver o presidente nas cenas | sim |
| Os botões de atacar bar, briga de bairro e briga de rua dizem o número certo | c219277 | Os cartões de ataque | sim |
| Clube de fora não ganha mais título falso na fase prévia da Sul-Americana | c219277 | A sala de títulos, jogando com clube de fora | sim |
| Mais uns 15 defeitos da auditoria (jornal, tabelas, almanaque, final em país errado) | c219277; a lista está no diário, "A auditoria do código, terminada" | Vários | sim |
| A briga na praça do quiosque termina: o líder ficava preso na quina | 1a705c5 | `?cena3d=praca-c`; no jogo, briga na praça | sim |
| Na chegada ao estádio, ninguém fica preso no gradil | 6cbc807, a2d93e1 | Dia de jogo, chegada ao estádio com torcida grande | sim, menos uma pessoa no Serra Dourada |
| O PRA CIMA não recolhe o bonde no próprio portão | a2d93e1 | Briga nos arredores do Ary de Oliveira e Souza | sim |
| O botão "Entrar pelo portão" cabe no celular em pé | a2d93e1 | Chegada ao estádio, no celular | sim |
| Goiás na Serrinha e Vila Nova no OBA; o Serra Dourada saiu dos dados | 4b13e7e | A agenda e a partida dos dois | sim; o mapa desenhado de Goiânia ainda mostra o estádio velho, sem nome |
| O surdo, a caixa e o repique modelados na mão da bateria | 4b13e7e | A bateria na arquibancada ou na concentração | sim |
| O Paysandu manda na Curuzu; o Re-Pa segue no Mangueirão | 6137cc7 | A agenda e a partida do Paysandu | sim |
| A briga abre sem depender do site de fora que recusava pedidos | 8e7d4ac, `js/lib/` | Qualquer briga | sim; só as letras vêm do Google |
| A briga com a PM no meio acaba | 8e7d4ac | Briga nos arredores do Alfredo Jaconi | sim |
| A praia e o metrô entram no sorteio das brigas de bairro | 67c1cec (o remendo é da sessão dos modelos) | Briga na praça em cidade com praia ou metrô; direto: `?cena3d=bairro-praia-a`, `?cena3d=bairro-metro-a` | sim |
| Sem 3D, a praia e o metrô abrem com a foto de cima, não com o fundo cinza | 67c1cec | As mesmas brigas, com o 3D desligado | sim |
| A onda da praia anda | 1ac25f7 (o remendo e o `ondas3d.js` são da sessão dos modelos) | `?cena3d=bairro-praia-a` | sim |
| O bonde que vem brigar dá a volta nas grades | b23dbe8 | Ataque nos arredores do Castelão ou do Maracanã | sim; onde o cordão da PM fecha tudo, ele ainda não chega |
| O 3D baixa a qualidade sozinho quando não anda | b23dbe8 | Briga em 3D num aparelho lento | sim, em celular e em PC com placa. No PC sem placa quem vale é o modo `processador`, da sessão principal |
| A fumaça, os chafarizes, os cometas e a bomba de cor no jogo assistido | d6c39a9 (da sessão dos modelos), ligado em 412f510 | Dia de jogo, a partida na arquibancada; mais, com "Fumaça colorida" ou "Show de fogos" da loja | **não**: só no meu ramo |
| As faixas enchem o alambrado, encostadas no muro, também na curva | 412f510 | A partida na arquibancada; veja o Castelão com o Fortaleza | **não**: só no meu ramo. Lá, falta a Vila Belmiro |
| O espaço da pirotecnia em todos os estádios, com os três genéricos, o Castelão do Ceará e o Mineirão | 7d5ca00 | A partida na arquibancada, com clube de fora do Brasil ou com o Ceará | **não**: só no meu ramo |
| O mosaico, o mosaico 3D, o bandeirão, os trapos e o papel picado de volta em 3D | 412f510 | A partida na arquibancada, com a festa comprada em "Festa na arquibancada" | **não**: só no meu ramo. No jogo de hoje saem planos |
| A briga nos arredores que não acabava: quem foge não empurra mais a PM pra sempre | 412f510 | Briga nos arredores do Allianz Parque | **não**: só no meu ramo |

## O que não se vê jogando

| O que foi feito | Commit ou arquivo | Onde se confere | No jogo? |
|---|---|---|---|
| O gerador do pacote; o código do jogo voltou a ser editado na fonte | dd80aaf, `ferramentas/montar.mjs` | `node ferramentas/montar.mjs --conferir` | sim (ferramenta) |
| Os testes num comando só, em uns 3 minutos | 38797c0, `ferramentas/testar.mjs` | `node ferramentas/testar.mjs` | sim (ferramenta) |
| O estádio que o jogo escreve é o da cena que abre, conferido em todos os clubes | 6137cc7 | `node ferramentas/testar.mjs regras` | sim (teste) |
| Uma cena de estádio em 3D não derruba mais as outras brigas | a2d93e1 | Os arredores do Castelão abrem em 3D | sim |
| O medidor de quadros por segundo | 67c1cec | `?quadros=1` | em parte: só com o parâmetro, de propósito |
| O livro do jogo explica como o pacote é montado | 4b13e7e, `docs/LIVRO-DO-JOGO.md` | O livro | sim (documento) |
| A junção de teste do ramo da luta | 6b6225a; no diário, "O ramo da luta: a junção de teste" | Foi feita numa cópia que não subiu | não: espera o sim do dono, e o resultado ficou velho |

## O que foi trocado ou desfeito depois

- **A rota com as grades:** a sessão principal fez a dela no mesmo dia (e685c40) e juntou as duas em b91ae66. O jogo tem a versão junta.
- **A queda da qualidade** ganhou por cima o modo `processador`, da sessão principal (e7dd518). Os meus níveis continuam pra celular e PC com placa.
- **O Paysandu na Curuzu** trocou uma ordem do dono de novembro (os dois no Mangueirão), com o sim dele em 26/12.
- **A primeira versão das faixas no Castelão**, com duas atravessadas na escada, foi corrigida antes de subir.
