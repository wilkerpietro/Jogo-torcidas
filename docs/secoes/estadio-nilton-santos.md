## Nilton Santos pelo satélite de perto e pelas fotos (25/12/2026)

**O pedido.** Os estádios de ficha genérica, começando pelos clubes das Séries A e B. Este é o do Botafogo.

**O que mudou.**
- **O pátio entre a pista e os degraus.** Nas laterais são 23 m (a ficha tinha as arquibancadas coladas na pista). O satélite com a sombra clareada mostra a
  primeira fileira. Embaixo fica o retângulo azul dos saltos; em cima, os bancos.
- **A pista** com as nove raias na medida, os bolsos azuis, a grama sintética e o escudo de 15 m atrás de cada gol (era um quadrado preto).
- **Os escudos das cadeiras** são escudos com a estrela dentro (eram estrelas soltas), nos dois laterais de cima.
- **Os fundos** acabam baixos, como nas fotos: por cima deles se vê a cidade.
- **Os quatro arcos** são retos em planta e soltam as escoras em V pra dentro e pra fora do telhado (estavam tombados pra dentro).
- **A fachada**, que era uma parede lisa: as galerias abertas de concreto, seis andares nos laterais e quatro nas pontas, as costelas e o térreo de janelinhas. As
  duas rampas redondas do oeste com o prédio no meio e as duas compridas das pontas, em anéis empilhados.

**No gerador**, uma chave nova e opcional: `arcos.escoras` (as pernas em V). Sem ela nada muda: o Barradão e a Arena MRV, assados com o gerador de antes e com o
de agora, saem iguais byte a byte.

**Conferido.** Assado sem nenhum alerta; teste das cenas com 0 falha, dentro e nos arredores.

**O que falta.** As alturas são estimadas. A cena de fora ainda é a da ficha antiga.

**Pra sessão dos arredores.** O meio do campo cai em (2,3; -14,1) do contorno do mapa, bem mais que nos outros: o `ajusteArredores` precisa de
`meioDoCampo: [2.3, -14.1]`. As entradas são as que o dono marcou.
