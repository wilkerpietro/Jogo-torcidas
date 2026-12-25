## Os defeitos conhecidos do livro (25/12/2026)

O pedido do dono: "outra pra ir trabalhando no motor do jogo". Os defeitos da lista do livro (parte V, capítulo 5) ainda existiam, todos.

| Defeito | Antes | Agora |
|---|---|---|
| Loja vendida por 30 dias no vermelho | entravam R$ 180 mil no caixa | entram os R$ 90 mil que a mensagem anuncia |
| Caixa de 5 bombas, com galpão | R$ 2.000, sem desconto | R$ 1.700, os 15% que o galpão promete |
| Botão de fugir da defesa | anunciava Moral −3, Relação −6 e "R$ 60 por invasor + 10% do caixa" | anuncia o que o jogo já fazia: Moral −15, Prestígio −3,5, Relação −13 e, no bar, até R$ 2.400 da gaveta + 22% do caixa |
| Chaves repetidas | doze, em sete arquivos, mais dois `case` repetidos em `feed.js` e uma função escrita duas vezes em `main.js` | nenhuma; ficou sempre a que já valia |
| Bloco morto `if(false && …)` do `feed.js` | nunca rodava | saiu |

**Pro dono saber:** fugir continua custando o mesmo que custava; o que mudou foi o texto, em português, espanhol e inglês, no cartão do feed e na linha do dia
de jogo. Se a ideia era fugir sair mais barato que descer e perder, é o número que tem de mudar, e isso é decisão dele: hoje os dois cartões
anunciam a mesma perda de moral e de prestígio, e quem foge só poupa os feridos e os presos.

**O que foi conferido.** `node ferramentas/testar.mjs regras`: as contas da loja e das bombas falhavam antes da correção e passam depois; a do botão compara os números
do texto com o que o jogo cobra. O grupo `pacote` acusava 16 problemas e hoje acusa nenhum.
