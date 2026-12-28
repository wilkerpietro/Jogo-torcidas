## Pedido à sessão dos estádios: um espaço de pirotecnia por escalão e pra visitante (28/12/2026)

**O pedido do dono.** "Mande cada estádio dedicar um espaço pra pirotecnia pra cada escalão e visitante."

**O que fazer.** Na cena de dentro de cada um dos 102 estádios, ao lado de `faixas`, a chave `pirotecnia` com os seis setores:

    pirotecnia: { mandante1: { de: [x, y], ate: [x, y], dir: [x, y], teto: 0 }, mandante2: …, mandante3: …, visitante1: …, visitante2: …, visitante3: … }

`de` e `ate` são as pontas da linha de fogos, em px da cena; `dir`, de tamanho 1, aponta pro campo; `teto`, em metros e opcional, diz que há cobertura em cima daquela linha.

**As regras do espaço**
- No chão, entre a arquibancada e a linha do campo, na frente do setor daquela torcida: de 1 a 6 m pra dentro da faixa, o mais encostado que der na arquibancada (o dono, no mesmo dia: "deixe a pirotecnia mais próxima à arquibancada"; antes este pedido dizia de 3 a 14 m).
- 12 m ou mais pra cada escalão da casa e 8 m ou mais pra cada visitante; 2 m ou mais entre um espaço e outro.
- Fora de trave, rede, banco de reservas, placa de publicidade, túnel, escada e posto da PM.
- As três visitantes hoje dividem o mesmo trecho nos 102, e em 31 sobra menos de 10 m pra cada (os piores: Vila Belmiro 2,0 m, Heriberto Hülse 2,9, São Januário 4,5, Alfredo Jaconi 5,0, Moisés Lucarelli 5,1). Onde não
  couber, os espaços podem passar da ponta do setor, na frente de arquibancada vazia ou da folga, nunca na frente da torcida da casa.
- Marcar o lugar no chão do modelo, discreto: um tapete escuro ou caixas de areia. Sem letreiro.

**Do lado de cá já está pronto.** `cenario3d/js/pirotecnia3d.js` usa o espaço dedicado quando a cena tem. Enquanto não tem, calcula na frente da faixa e reparte o trecho das visitantes (conferido nos 102, com as seis
torcidas: ninguém por cima de ninguém). Dá pra fazer aos poucos.

**Conferir**: `node ferramentas/pirotecnia/conferir_espacos.mjs [estadio-id ...]`.
