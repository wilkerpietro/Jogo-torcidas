## A briga da arquibancada na hora e na luz da partida (29/12/2026)

**De onde veio.** Visto ao medir o Castelão: a briga que sai da partida abria com a luz das 18h, mesmo em jogo das 21h30. Só passar a hora deixava a arquibancada quase preta, porque a luz da briga é a das ruas à noite.

**O que mudou**

1. **A hora.** `abrirBrigaNoEstadio` (`js/main.js`) passa a hora da bola, a mesma da partida assistida (`horaDaPartida`). O relógio da briga parte dela: 21:30, 21:31. Não soma os minutos de jogo já corridos.
2. **Uma luz só.** `luzDoJogo` (`cenario3d/js/estadio3d.js`) diz o céu, a névoa, a claridade e o sol (ou os refletores) de cada hora. A partida e a briga leem de lá. À noite, a partir das 18h24: gramado e degrau claros, céu escuro. Vale desde a espera "Montando a cena…".
3. **Sem o tom de cinema.** As ruas usam uma curva de cor que a partida não tem; com ela as cores nunca batiam. Dentro do estádio ela sai, e volta sozinha na próxima cena de rua. O céu de foto também dá lugar ao da partida.
4. **Três diferenças do material leve (sem placa), só dentro do estádio** (`deProcessador(m, 'exato')`, no `briga3d.js`, e `pintarCantos`):
   - ele somava um pouco de claro a toda cor;
   - a peça de duas faces vista por trás recebia a luz do lado errado, e o forro do Castelão saía claro;
   - a cadeira era iluminada sem levar em conta para onde está virada, e saía cinza.

A briga que abre na rua porque o estádio não deixa brigar dentro (`soFora`) também recebe a hora, e usa a noite das ruas, com postes.

**A velocidade** (`?semplaca=1`, 1280 x 720, 200 pessoas, versões alternadas; a máquina oscila uns 10%)

| | No ar | Agora |
|---|---|---|
| Castelão, jogo das 16h | 15,3 (4 medidas) | 16,7 (3) |
| Castelão, jogo das 21h30 | o mesmo 15,3: abria sempre de tarde | 15,2 (6) |
| Mineirão, jogo das 16h | 15,5 (3) | 16,5 (3) |

**Conferido**
- **Partida ao lado da briga, mesma câmera:** Barradão e Arruda (sem cobertura no setor), Castelão e Mineirão (cobertos), às 16h, 18h30 e 21h30, sem placa. O muro, o gramado, as cadeiras, o forro e o céu batem. O que muda é o público, que abre a roda.
- **Com placa:** Castelão às 21h30 e Barradão às 16h. **Celular, imitado aqui:** Arruda às 21h30. Falta ver num aparelho.
- **Saindo do estádio pra uma briga de rua,** o céu, a névoa e o tom da rua voltam.
- **Teste novo em `brigas`:** "a briga da arquibancada na luz da partida", às 16h e às 21h30. Exige a mesma hora e a mesma cor do gramado, da mureta e do céu nas duas cenas. Com os arquivos de antes, falha.
- `testar.mjs brigas entrada pacote`: 20 de 20. `testar_cena.mjs` por dentro: 4 de 4. O carimbo não foi mexido.

**Pra decidir depois.** O relógio da briga mostra a hora em que o jogo começou, não a do minuto em que a torcida desceu. Se somar os minutos, um jogo das 18h passaria a noite no meio e a luz mudaria: a partida teria que mudar junto.
