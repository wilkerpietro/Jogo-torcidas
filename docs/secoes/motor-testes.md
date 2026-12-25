## Um comando só pra testar o jogo (25/12/2026)

O pedido do dono: "outra pra ir trabalhando no motor do jogo". O segundo item: o repositório quase não tinha teste.

`node ferramentas/testar.mjs` sobe o servidor dele, roda tudo em paralelo e sai com erro se algo falhar. Leva uns 3 minutos nesta máquina (4 núcleos, sem
placa de vídeo). `node ferramentas/testar.mjs regras brigas` roda só esses grupos; `--lista` mostra os testes.

| Grupo | O que confere |
|---|---|
| `pacote` | o `jogo.js`, a casca e o `jogo.css` são o que a fonte dá; nenhuma chave repetida, `case` repetido ou nome que não existe |
| `regras` | as contas que já quebraram uma vez: cada defeito corrigido ganha uma aqui |
| `paginas` | o jogo e as cinco páginas de teste abrem sem erro no console |
| `ano` | um ano inteiro, quieto e respondendo com botão sorteado, com três torcidas: sem erro, e o caixa entre −400 mil e 6 milhões |
| `cenas` | as cenas de briga de rua e uma amostra dos estádios, 30 contra 30, sem desenho: ninguém nasce fora do chão, a briga termina; e a chegada de 670 pessoas em 4 ou 5 estádios (`--todas` faz todos) |
| `brigas` | 20 tipos de briga pela porta que o jogo usa: abre, anda, termina, o relatório fecha e o relógio volta |
| `estadios` | a chegada nos arredores e a arquibancada em dois estádios (`ferramentas/estadios/testar_cena.mjs`) |

**Defeito achado no caminho.** `TO.tela.escolherTorcida`, a porta que os testes usam pra escolher a torcida, apontava pra tela da liga desde que a seleção
virou uma tela por passo (13/11/2026). `simular_mundo.js`, `qualidade/numeros.js` e `qualidade/colher.js` estavam quebrados por isso. O `simular_mundo.js`
foi rodado de novo: 90 dias em 3 segundos. Os outros dois usam a mesma porta e não foram rodados.

**O que o teste não vê:** se a briga é boa de jogar, se a imagem está bonita e o celular de verdade.
