## Presidente Vargas no padrão novo dos arredores: o passo 1, pelo satélite (25/12/2026)

**O pedido.** "Agora os arredores são somente próximos ao estádio nas ruas imediatamente próximas", com o contorno e a cauda da Vila Belmiro como "o padrão
que eu quero pros demais", e "primeiro o formato das casas". O PV é o primeiro da fila.

**Como ficou**
- **O contorno**: a Marechal Deodoro, a Paulino Nogueira e a Costa Sousa, com a primeira fileira de casas, a boca da Padre Francisco Pinto e da Professor José
  Mendes e o cruzamento do ginásio. A **cauda** é a Costa Sousa até perto da Avenida dos Expedicionários (uns 85 m depois do Setor Amarelo): a visitante sai
  dali. A casa sai do oeste da Marechal (entra no Setor Azul) e das duas pontas da Paulino Nogueira (Setor Laranja). Eram 420 × 320 m de bairro; o que se
  vê e se pisa agora são uns 57 mil m².
- **O dono não marcou o PV na prancheta**: as entradas são as três dos setores, em arco, onde já estavam. As marcas ficam na ficha (`marcas`), e o portão pode levar o
  nome de verdade (`nomes`, novo em `arredores_marcas.mjs`).
- **O estádio andou**: o círculo central do satélite está em (-2,85, 0,28) do mapa; o bairro inteiro anda isso (`meioDoCampo`). Na conferência lado a lado, a arquibancada,
  as ruas, as faixas de pedestre e os telhados caem no mesmo lugar do satélite.
- **As casas**: os telhados e a planta das casas das três ruas, os muros do terreno, as três entradas em arco, o Ginásio Aécio de Borba e a Federação. A fonte está em
  `arredores/fontes/estadio-presidente-vargas/`.
- **O chão**: as calçadas dos dois lados, a pintura (PEDESTRE, ESCOLA, setas, faixas, as proibições em amarelo), a praça do sul e as palmeiras, do satélite de 7 cm.
- **No cardápio**: o telhado do **lote torto** (`telhado.giro`): a frente da casa segue a calçada e o telhado segue o lote. As quadras da Marechal Deodoro são assim.

**Estimado, até as fotos da rua**: a altura das casas, as cores das paredes, os pisos das calçadas e o lugar dos postes. As casas ainda estão sem janela, porta e muro.

**Conferido**: a cena assa com 0 falha e "caminho até o portão: todos". No jogo (`testar_cena.mjs`), 0 com falha: entraram 20 de 20 da casa e 54 de 55 da visitante. A Vila
Belmiro e o Brinco de Ouro dão a mesma conferência de antes do telhado novo. Na cena de dentro, as ruas e os prédios do fundo andaram os mesmos 2,85 m.

**Falta**: os passos 2 a 7 pelas fotos do Street View (a cota do dia acabou) e as duas rodadas de foto contra jogo.
