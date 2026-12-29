## O motor depois da luta: assalto, botes, hora do jogo e a chegada sem ninguém preso (29/12/2026)

O pedido: a fila que a sessão principal passou ao motor em 28/12, com o que dava pra fazer sem o dono (`PENDENCIAS.md`, Motor).

### O que mudou pra quem joga

- **O jogo da noite é de noite.** A arquibancada não recebia a hora da partida, e o estádio por dentro abria sempre de dia. Agora recebe (`horaDaPartida`, em `js/main.js`): às 21:30 o estádio está escuro e o relógio marca certo. A bateria ganhou um teste disso.
- **Ninguém mais fica preso na chegada.** Com 670 pessoas, dois defeitos seguravam a cena até o prazo de 151 s:
  - Uma pessoa dava de frente com um policial parado bem na linha dela, e um empurrava o outro. Era o preso do Serra Dourada. Quatro segundos sem sair do lugar, e ela passa. O Serra Dourada foi de 151 pra 42 s.
  - Duas pessoas eram empurradas pra um beco mais estreito que o corpo, no Mangueirão com mando do Paysandu. Agora voltam andando pra onde há caminho (`sairDoRecanto`). De 151 pra 62 s.
  - Medido nos 102 mapas de arredores: ninguém preso em nenhum, e o mais demorado leva 96 s.
- **A bandeira de bambu** na mão da torcida tem a vara modelada, com os nós, no lugar do cano liso. O pano continua o que balança. O surdo, a caixa e o repique já eram os modelados desde 25/12.

### O assalto, jogado até o fim

Um jogador automático jogou a cena de verdade nas 18 lojas, pela porta do jogo:
- **Saindo com o dinheiro:** as 18 fecham, e o valor do relatório é o que entra no caixa (banco, R$ 41.667 de 50 mil; joalheria, 20 mil).
- **Pego:** nas 6 lojas, o líder cai, de 2 a 8 vão presos de verdade e não entra nada.
- **Abortado:** ninguém cai, ninguém leva nada.

Nenhum defeito achado.

### O empate e o ataque em jogo da praça

Vistos na tela, até o relatório:
- **Empate:** "EMPATE NA PISTA". Prestígio e moral não mudam; só a relação com a rival cai.
- **Jogo da praça** (São Paulo × Botafogo/SP, contra a Dragões da Real): abre no Morumbi, e o relatório fecha.

### Os seis botes, com forças iguais

20 contra 20, cada um dos nossos com um igual do outro lado, uma bomba pra cada, ruas A, B e C e praças A, B e C. O jogador simulado dá um golpe a cada 2 s, chama e joga a bomba. São 779 brigas:

| Bote | Vitórias | Margem |
|---|---|---|
| Todo mundo junto | 68% | ±8 |
| Bomba primeiro | 55% | ±9 |
| Duas pontas | 49% | ±9 |
| Tocaia | 44% | ±9 |
| Pegar a rabeira | 40% | ±10 |
| Esquina | 37% | ±8 |

- **Nenhum ganha ou perde quase sempre. Mas os cinco botes elaborados ganham menos que ir todo mundo junto.**
- A pontaria do jogador pesa mais que o bote: quem quase não bate ganha 2% indo junto; quem aperta BATER sem parar ganha 93%, com qualquer bote.
- A rabeira não cabe nas ruas A e B e vira "junto". Na rua C, ela e a esquina ganharam 2 de 21 cada uma.
- O simulado não é gente: não escolhe a hora do sinal nem foge da bomba. Vale pra comparar um bote com o outro.

**Proposta, sem mexer no jogo.** Ensaiei só no teste um susto maior no rival (esquina 3,4; rabeira 2,4; tocaia 3,0; pontas 3,8): a rabeira foi a 51%, as pontas a 55%, a tocaia a 46% e a esquina a 41%, com 80 a 121 brigas cada. Ajuda pouco. Pra que valha a pena armar o bote, o caminho mais direto é o
ganho de força de quem ataca de surpresa durar mais. **Pro dono decidir:** o bote elaborado deve ganhar mais que ir todo mundo junto?

### O que falta

- **O público da partida.** O jogo não calcula quanta gente vai a uma partida; o "Público previsto" que existe é o do show na sede. Não há dado pra entregar à sessão dos modelos. Criar essa conta é função nova: **proposta** de sair da capacidade do estádio, da fase dos dois times e do tamanho do jogo.
- Um celular de verdade e o PC do dono.
- Ler linha a linha `combate.js`, `ponte.js` e `bonecos3*.js`.
