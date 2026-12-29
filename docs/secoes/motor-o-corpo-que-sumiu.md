## O presidente sem corpo no iPhone (29/12/2026)

**O caso** (dono, 28/12, print do iPhone): "Boneco transparente do nada". Praça, umas 134 pessoas nossas, PM no meio; do presidente só o nome, a barra e o anel, sem corpo e sem sombra.

**A causa não foi achada.** Não reproduziu no Chromium. O que segue é o que se testou, os dois defeitos achados no caminho, e o que falta pra saber.

**Descartado**, na versão do print (a9a8004f), tela de celular, 194 bonecos. Onde diz "pontos", contou-se o que o corpo pinta, com e sem ele:

| Suspeita | O que se fez | Deu |
|---|---|---|
| Pose ou osso inválido, corpo longe do anel, malha vazia, corpo desligado, material apagado | 8 brigas até o fim, passo de tempo de 0 a 0,1 s, conferindo **todos** os bonecos a cada quadro (os ossos da multidão, a cada 5) | nenhum caso. Só 2 quedas dele nestas; as 85 da sessão principal cobrem o resto |
| Nível gráfico caindo no meio da briga | a função de verdade, de alta até a mínima | pontos normais |
| Contexto da placa perdido e devolvido | duas vezes seguidas | volta |
| Malha descartada em uso | a dele, e depois a de todos | volta no quadro seguinte |
| Roupa refeita no meio da cena | 4 vezes | volta |
| Troca de quem é líder, ida e volta | uma vez | normal |
| Alguma coisa invisível na frente dele | leitura: o passe de fundo só escreve distância, mas não roda no celular e deixa de fora o que abre; o recorte de parede e copa não entra nos bonecos | não é |

**Defeito 1: a malha dele saía da fila em uso.** A fila guarda 400 malhas e tirava a mais antiga por ordem de chegada. O presidente é sempre o primeiro, e cada briga dessas põe umas 135: umas duas brigas
depois, a dele era descartada enquanto aparecia. Só acontece com ele e só depois de algumas brigas, como no print. No Chromium ela volta sozinha; **se no iPhone não volta, não sei**. É o melhor suspeito que
sobrou, não uma causa provada. Agora quem é usado de novo vai pro fim da fila.

**Defeito 2: a `provaDeVida` refazia à toa.** Com ele atrás de um prédio, o boneco era refeito 2 vezes a cada 20 s, com e sem placa (6 a 16 ms no quadro em que refaz, medido aqui). Agora, antes de refazer, há uma
pergunta a mais: o corpo desenhado sem olhar quem está na frente e sem pintar nada. Se conta ponto, está só tapado. E se a placa nunca responde (o contexto que caiu e voltou), a pergunta é refeita.

**Teste novo** em `ferramentas/testar.mjs`, "o corpo do presidente": tapado não refaz, sumido de verdade refaz, a malha em uso não sai da fila. No código de antes as partes da malha e do tapado falham.

**Bateria:** 30 de 31 numa rodada; a que falhou foi o Mineirão, por tempo esgotado na foto do próprio teste (o palco já tinha fechado). Repetido 4 vezes, passou nas 4.

**Se acontecer de novo:** ele deve voltar em um ou dois segundos. Vale perguntar ao dono se voltou sozinho, em que briga da sessão foi e se ele tinha trocado de aplicativo antes.
