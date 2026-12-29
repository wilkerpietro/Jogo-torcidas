## A sede por dentro e a festa de aniversário em 3D (29/12/2026)

**O pedido.** O dono: "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso". Faltavam a sede por dentro (a invasão, a furtiva e a reunião da diretoria), a festa de aniversário e o `bar` com outro alvo.

**Como ficou.** O modelo das duas já existia, usado só na vista de cima (`sede3d_cena.js`, `festa3d.js`). O novo `cenario3d/js/salao3d.js` leva o mesmo modelo pro palco da briga: câmera, comandos e boneco são os de lá. Máscara e pontos de nascimento não mudaram.
- **A escala.** Estas cenas têm 24 px por metro, e as outras 13: `esc` aumenta junto o boneco e a distância da câmera (`metro()` em `briga3d.js`; nas outras cenas vale 1).
- **A sede** aparece sem telhado, com a parede cortada a 2,17 m. As portas das salas batem, tremem e caem como antes, sem a grade de ferro que ficava por cima.
- **A furtiva** é noite fechada, com o poste da calçada aceso.
- **A reunião** se vê do portão pra dentro. O balão segue quem fala: o palco ganhou `projetar`, que também serve pra reunião na praça, onde o balão usava a conta da vista de cima.
- **A festa** é à noite, vista do meio do povo, olhando pro palco. Sem briga não tem anel no pé; se a briga da festa estoura, os anéis voltam.
- **Em volta** o chão segue e há fileiras de casas, pra não aparecer o fim da cena.
- **O bar** com outro alvo (reunião, casa, cobrança...) luta no bar em 3D; com alvo subsede, na subsede.

**Aviso ao motor.** Mexi em `briga3d.js` (a porta, `trocarCenario`, `seguir`, `clima`, `projetar`) e em uma linha de `gradesDeFerro` (`bonecos3_cena.js`).

**Conferido** abrindo pelas funções do jogo, sem placa, uma cena por vez (quadros por segundo; meta 15):
- invasão da sede: nível 1, 19 a 20; nível 3, 18; furtiva no nível 5, 19 a 20; reunião na sede, 18; reunião na praça, 17; festa, 13 a 14.
- Com placa e na tela do celular deitado, vistas em imagem. O iPhone de verdade não foi medido.
- Uma invasão corrida até o fim: levaram o material e a cena fechou. A briga da festa estourada de propósito.
- Testes: brigas 6 de 6, pacote, páginas e cenas 15 de 15.

**Falta**
- A festa fica pouco abaixo dos 15 quadros: são 126 pessoas.
- As fotos `sede-1` a `sede-5` seguem na vista de cima, mas são só a reserva se o modelo da sede falhar.
- **O estádio de fora do Brasil ainda abre de cima.** Os clubes brasileiros têm todos estádio em 3D, mas 248 dos 356 clubes do jogo são de outros países (Libertadores e Sul-Americana) e caem em `estadio-10`, `estadio-20` ou `estadio-40`, que não têm ficha. **Pedido à sessão dos estádios:** três estádios genéricos, de 10, 20 e 40 mil lugares, em `fichas/`. Com a ficha, a partida e a briga abrem em 3D sem mais nada.
