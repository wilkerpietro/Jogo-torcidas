## A auditoria do código, terminada (25/12/2026)

O pedido do dono: "outra pra ir trabalhando no motor do jogo". A leitura em busca de defeitos, que tinha parado no meio, foi feita nos arquivos de gestão, mundo, feed e telas. Todo
defeito abaixo foi reproduzido no jogo ou conferido no código antes da correção.

**Dinheiro e gente**
- A caravana do segundo jogo fora da semana saía de graça: 11 de 27 viagens num ano simulado, de R$ 2.400 a R$ 3.500 cada. A tela já mostrava o custo; agora o caixa paga.
- O fechamento da semana punha professor de MMA, advogado e ônibus como "imprevisto" com o sinal trocado, e o caixa do relatório não era o do jogo.
- A caravana com ajuda do clube, ou bancada por ele, aparecia no relatório pelo valor cheio.
- A festa de aniversário marcada no próprio dia do aniversário cobrava e nunca acontecia. Agora acontece no dia seguinte.
- Abrir subsede em outra cidade podia mandar o presidente embora: o boneco do jogador sumia das cenas. Num save em que isso já aconteceu, ele volta.
- A panfletagem enchia a sede além do teto, contando a vaga das subsedes de fora.
- Quem já estava no teto continuava tomando vaga na fila de treino.

**O botão e o resultado**
- Atacar o bar anunciava relação −26 (−18 perdendo); o jogo tira 20 (17). A briga de bairro anunciava −2; tira 10, e mexe 4 na moral. A de rua escrevia −22; tira 18. O texto agora diz o que o jogo faz.
- "A briga vale até ±10 de prestígio" virou ±20, o teto desde 10/10/2026. "Vira sede: 50 membros" virou 60.
- Duas investidas no mesmo dia: a segunda batia na torcida da primeira.
- O clube oferecia bancar caravana em clássico na mesma cidade, onde não há estrada.
- Briga no jogo dos outros tirava ponto com o nosso clube como se fosse dia de jogo nosso.
- A janela de invadir a sede não tinha como voltar; com um membro só, travava o jogo.
- No portal, o cargo dos mais fortes não aparecia. A tabela do Patrimônio mostrava a loja rendendo menos do que rende.

**O futebol e as outras torcidas**
- Vencer a fase prévia da Sul-Americana valia "Título" pra quem joga com clube de fora. O campeão agora é o do torneio de verdade.
- Na fase final das ligas de fora, a tabela lia o placar da fase regular quando o confronto se repetia.
- Nas ligas de fora em turno único, um clube jogava as 19 rodadas em casa (vale a partir da próxima temporada do save).
- A força na virada do ano premiava os quatro primeiros só do Grupo A da Série D.
- Torcida do computador sem bar tinha o bar atacado (233 de 416 ataques em 140 dias), e o ataque à casa de piscina virava ataque ao bar.
- A final da Copa do Brasil podia ser em Buenos Aires; a da Conmebol saía na casa de um dos dois.
- "A treta do ano" contra nós saía com os nomes trocados. A Gazeta dizia "elimina" em jogo de ida e de grupo, e "o placar mais largo" quando não era.
- "Campeões do ano" punha liga de fora dentro do Brasil. A aliada feita durante o jogo nunca hospedava. O nosso eixo ignorava o limite de 3 membros em comum.
- Importar save por arquivo não trocava o clube que saiu do jogo.

**Na briga**: o líder ficava preso na quina do quiosque da praça C, e o 5 contra 5 dali nunca acabava (31 de 31 tentativas). Medido depois: 104 brigas em 13 cenas, todas terminaram.

### Pro dono escolher
1. **Promoção:** quem perde força pra sempre (sequela, ou o primeiro ano depois dos 35) nunca mais é promovido, porque a promoção pede o teto cheio do cargo. Manter, ou pedir o teto daquela pessoa?
2. **Invadir na marra sem material no armário deles:** a tela diz "só o cofre", mas na marra o cofre nunca vem, e a invasão sempre dá errado. Tirar a opção, ou deixar a vitória pegar o cofre?
3. **Equador:** o campeão é o líder da 1ª fase, e o documento de formatos diz que é o do hexagonal final. Qual vale?
4. **Clube de fora com dois jogos na mesma hora:** acontece em algumas semanas (a copa do país cai na semana da Conmebol). Corrigir pede novas datas pra copa do país.

### O que foi conferido
`node ferramentas/testar.mjs`: cada um dos dois primeiros defeitos de dinheiro e o do presidente ganhou um teste, que falhava antes. Os textos trocados foram conferidos pela leitura. A força da virada, o mando em turno
único, a Gazeta e o almanaque foram corrigidos pela leitura, com o ano simulado sem erro. Falta ler `combate.js`, `ponte.js` e `bonecos3*.js` linha a linha: a luta mexe neles, e é melhor depois da junção.
