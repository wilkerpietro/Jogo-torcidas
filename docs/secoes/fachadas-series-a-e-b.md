## As fachadas das séries A e B pela foto da rua, e a Arena do Grêmio refeita por fora (28/12/2026)

**Pedidos do dono:** "pule o castelão e siga com as demais fachadas"; "veja mais detalhes da arena do gremio pra fazer melhor" (com quatro fotos).

**Como foi feito:** os 30 estádios que faltavam foram comparados lado a lado com o Street View, a foto e o jogo do mesmo ponto e com o mesmo ângulo. O que já tinha vindo das fotos do dono ficou como estava. As correções estão em `ferramentas/estadios/fachadas_rua.mjs`, que só a cena de dentro com quarteirão usa: nenhuma ficha mudou, então a cena de fora (da sessão dos arredores) também não.

**Arena do Grêmio.** Antes era uma parede de vidro lisa até o teto. Agora, pelas fotos e pelo contorno do satélite: a esplanada elevada a 8,4 m, de contorno irregular, com guarda-corpo, pilares em Y de pé amarelo por baixo e a rampa em caracol do nordeste; a tigela oval de vidro azul em lâminas, entre a cinta e o anel brancos; dali pra cima aberto, com as colunas brancas e a cobertura que avança; nas duas pontas, o letreiro e a cabine cinza. O dia de jogo sobe pra esplanada. Chaves novas: `piso` (a esplanada elevada), `casca` (a parede de fora) e `feira`, lidas por `dia_de_jogo.mjs`.

**Os outros 23:**

- **Muro do terreno que faltava:** Antônio Accioly (preto e vermelho, com a bilheteria e os portões), OBA (tijolo branco emoldurado de vermelho), Orlando Scarpelli (preto e branco), Ressacada (bloco azul de pilarete branco), Ilha do Retiro (preto, da bilheteria visitante), Arruda (caiado), São Januário (cinza de rodapé preto), Maião, Brinco de Ouro (com as marquises redondas), Barradão (com o prédio das bilheterias).
- **Parede que era lisa ou de cor chutada:** Moisés Lucarelli (o rodapé preto), Ressacada (o azul-rei), Couto Pereira (a pastilha e as vigas verdes da Mauá, os portões verdes da curva), Arruda (o cobogó), Independência, Jorjão (a bilheteria), Rei Pelé (o portal do nome, os tambores vermelhos e a marquise das lojas), Nilton Santos (o vidro verde da entrada, os tambores brancos das rampas e os mastros), Morumbi (as placas das arquibancadas).
- **Arena da Baixada:** a ficha tinha a parte de baixo de vidro preto com murais vermelhos; nas três fotos da rua, de maio de 2025, ela é um mosaico de placas claras. (Depois o dono disse que os murais ainda existem: eles voltaram na face da Buenos Aires; ver `entradas-no-comercio-e-fotos-do-dono.md`.)
- **Grade ou cerca:** Arena MRV, Fonte Nova, Maracanã, Mineirão, Nilton Santos. **Tapume:** Allianz Parque.

**Vistos e sem mudança:** Heriberto Hülse, Aflitos, Beira-Rio, Neo Química Arena e Mangueirão. **Arena Pantanal:** não há Street View da frente.

**Conferido:** 24 estádios (e as duas variantes do Maracanã) assados: chão único, marcadores na ilha maior, túneis ao alcance; a máscara e os marcadores são idênticos aos da rodada anterior, que passou nos testes (102 de 102 cenas). A Arena do Grêmio, o Antônio Accioly e o Nilton Santos foram testados de novo nas duas cenas.

**Ressalvas:** as fotos do Maracanã (duas), do Mineirão, do Morumbi e do Nilton Santos são velhas (2011 a 2014). O Heriberto Hülse e o Maião, na rua, aparecem antes da reforma; valem as fotos do dono.
