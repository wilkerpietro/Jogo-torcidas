## Andar e lutar de gente (29/12/2026)

**O pedido do dono** (com dois vídeos de outro jogo): "Veja o movimento do boneco mais natural na caminhada e na dinâmica de luta". Dos vídeos
só se tirou o jeito e o tempo do movimento.

**O que estava errado** (visto em folhas de quadros a 10 por segundo, de lado):
- os clipes de andar e correr eram pedaços soltos da gravação (2,4 e 1,55 ciclos): a cada volta uma perna **pulava 78 graus**. Era o tranco na caminhada, em todo mundo;
- a inclinação na curva e na arrancada era calculada e o clipe apagava; parar era trocar de pose num quadro;
- todo soco era o mesmo clipe: corpo jogado pra trás, tronco parado, mão espalmada, a quase 2 m do rival;
- quem apanhava pulava pra trás num quadro (o empurrão do combate) e a reação era do corpo parado.

**O andar** (`cenario3d/js/movimentos3d.js`)
- `fecharLaco` acha o pedaço que tem um ciclo inteiro e emenda as pontas. Andar e correr ficam na mesma fase e se misturam pela velocidade; a passada anda pela distância, então o pé
  de apoio não escorrega; devagar, o passo encolhe. Continuam sendo as gravações do CMU que já tínhamos: não entrou clipe novo.
- Ombros contra o quadril, cabeça quieta; o corpo deita na curva, na arrancada e na freada.
- `corpoNoLugar` (`bonecos3_cena.js`): o corpo desenhado persegue o disco com uma mola de uns 0,2 s. São os passos curtos de arrancar e parar, e o passo atrás de quem apanha.

**A luta** (`bonecos3_cena.js`, "A LUTA DE GENTE")
- **Guarda** com os punhos no queixo, corpo de meio lado, um pé na frente, joelho dobrado. Volta pra ela depois de cada golpe.
- **Cada golpe** arma, estica e recolhe no relógio do desenho, com o tronco e o quadril girando e o pé da frente entrando. O soco arma e estica em 0,20 s, não nos 0,26 s da referência: o combate
  dá o impacto aos 0,15 s, e mais que isso o som sairia antes da mão. Nunca o mesmo golpe duas vezes seguidas.
- **A mão chega no rosto:** quem bate avança até a distância do braço (no máximo 1 m, só no desenho) e o punho, ou o pé, mira o alvo (`alcancar`).
- **Quem apanha** responde na hora do contato: cabeça, depois tronco, um braço abre, o pé de trás recua. No corpo, dobra em cima do golpe.
- **O último golpe** joga pra trás: os pés saem do chão, cai de costas em 0,42 s e desliza (1,25 m, menos se há parede).
- **A mão fechada:** o corpo não tem osso de dedo; `fecharAMao` dobra os dedos na malha quando o modelo chega. Vale pra todo mundo, o tempo todo.

**O que não mudou.** Dano, alcance, tempo e empurrão do combate: `combate.js` não foi tocado. O corpo desenhado fica até meio metro atrás do disco em plena corrida.

**Conferido.** Antes e depois de lado (andar, parar, luta, chute, queda) e na câmera do jogo, no bolo da briga. Sem placa de vídeo, na rua: 15,8 quadros/s contra 14,8 antes (empate, dentro da
variação). No bolo o desenho custa 1,57 ms por quadro contra 1,44.

**Falta.** Ver no iPhone e no PC do dono. Gesto de mão aberta (palma, empurrão) agora sai de mão fechada; de longe não se nota.
