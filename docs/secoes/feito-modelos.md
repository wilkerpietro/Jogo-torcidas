# O que a sessão dos demais modelos fez (25 a 28/12/2026)

Levantado em 28/12/2026 contra o ramo do jogo em 7d94fb16. "Sim" é o que o jogador encontra jogando ali, sem nada no endereço. As cenas de briga se abrem direto com `cenario3d/jogo.html?cena3d=NOME` e uma briga qualquer.

| O que foi feito | Commit ou arquivo | Onde se vê | No jogo? |
|---|---|---|---|
| Inventário do que era caixa e cilindro | 4eb93592, `modelos-inventario.md` | documento | não se aplica; cinco linhas envelheceram |
| Carros (13) e motos (3) | a3a6f1ec | nas ruas, praças e na pista: `rua-a`, `pista` | sim |
| Viatura da PM | a3a6f1ec | briga com ferido, de 26 a 36 s depois | sim (o motor ligou) |
| Van, micro-ônibus, caminhão, ambulância, ônibus do choque, viatura hatch, cavalo | a3a6f1ec | em lugar nenhum | não: nenhuma cena usa |
| Barracas, ambulantes e a porta do estádio (gradil, catraca, tenda de revista, banheiro) | a3a6f1ec, 7be808e0 | cenas de rua; em volta do estádio, na foto de dentro dele | sim nas ruas; em parte nos estádios (os 91 com quarteirão medido na ficha) |
| Faixa, bandeirão, bandeira, bateria, surdo, repique, sinalizador e guarda-chuva como peça | a3a6f1ec | em lugar nenhum | não: o boneco usa os dele |
| Rua a/b/c, praça a/b/c e pista refeitas | a3a6f1ec, 9bae8215 | `rua-a` … `praca-c`, `pista` | sim |
| Bairro popular: bar da lagoa, becos, pracinha, três de cada | 9537783d | `bairro-f2-a`, `bairro-f3-a`, `bairro-f4-a` (b, c) | sim |
| Bairro médio, bairro nobre, rua média, rua nobre, porta do CT, casa de piscina | 65808945, 9bae8215 | `bairro-m1-a`, `bairro-n1-a`, `rua-media-a`, `rua-nobre-a`, `ct-a`, `casa-piscina-a` | sim |
| Cavaletes e grades fechando a borda das cenas | 7be808e0, 9bae8215 | a ponta da rua em qualquer cena acima | sim |
| 43 peças de rua, praça e barraca | 7be808e0 | `praca-a`, `bairro-m2-a`, `bairro-n2-b` | sim, a maior parte |
| Quadra, campo e parquinho sem barraca em cima | 616790fb | `bairro-m1-a`, `bairro-n1-b` | sim |
| 49 peças pras frentes dos estádios | ed5fa25f | fachadas, na chegada e na foto de cima | em parte: portões numerados, placas, torres de luz e guichê não entraram |
| Festa de aniversário com peças modeladas | cda82487, `festa3d.js` | a festa anual da torcida | sim |
| 15 árvores e coqueiros | cda82487, c0781afc, 9823329a | todas as cenas de rua | sim, menos cinco (lista abaixo) |
| Copa das árvores acima da câmera | a070d9d6 | idem | sim |
| Praia (3) e metrô (3) como cena de briga | b97996c9 | sorteio de briga, em cidade com praia ou metrô; `bairro-praia-a`, `bairro-metro-a` | sim (o motor pôs no sorteio) |
| Cadeira normal (concha) e recolhível | b97996c9 | arquibancada dos estádios, na foto de dentro | sim, nas versões leves |
| Assento sem encosto | 37d6c518 | em lugar nenhum | não: falta o dono dizer em que estádio |
| Dentro do estádio: bancos, traves, placas do jogo, alambrados | b69ba377 | a beira do campo, na foto de dentro | em parte: placar eletrônico, cobertura de banco avulsa, corrimão avulso, rede e divisória não entraram |
| Gramado novo | 6954bee0, `gramado3d.js` | o campo de todos os estádios | sim (a sessão dos estádios encaixou) |
| Acabamento gasto nas peças | b28dcefd, d0c9efdf | de perto, em qualquer cena de rua; é discreto | sim |
| Praia com morro, prédio alto, posto de alvenaria, ducha | b28dcefd, d0c9efdf | `bairro-praia-a`, `-b`, `-c` | sim |
| Onda andando | b28dcefd, `ondas3d.js` | as três praias | sim (o motor ligou); de cima, na foto, não anda |
| Ponto de ônibus, placa de rua, medidor de luz, ar-condicionado de janela, carrinho de mate | b28dcefd, d0c9efdf | `bairro-metro-a` (ponto e placa), fachadas de rua (ar e medidor), `bairro-praia-a` | sim |
| Grade de janela | b28dcefd | em lugar nenhum | não: nenhuma cena usa |
| Fumaça, chafariz, cometas e bomba de cor | d6c39a91, 54d41617, `pirotecnia3d.js` | a partida, na entrada do time e no gol; dois itens na loja | não: ligado só no ramo do motor (412f5103), e ali sem o ajuste de encostar na arquibancada |
| Faixas da torcida emendadas no alambrado | d6c39a91, `pirotecnia_e_faixas.patch` | a partida e a briga no estádio | não: só no ramo do motor |
| Estádio por dentro em 3D | 132b505b, `estadio3d.js` | a partida | não: falta só a importação no `jogo2d.js` (`estadio_por_dentro_3d.patch`); o modo sem placa ficou pronto às 21:24 UTC |
| Conferidor dos espaços de pirotecnia | 54d41617 | ferramenta | não se aplica |
| Cadeiras sem ruído | 370d12d2, `cadeiras_sem_ruido.patch` | a foto dos estádios | não: pedido à sessão dos estádios, de hoje |

## As peças do catálogo

**Como foi contado.** Nas 52 cenas, rodei os geradores anotando cada peça posta (6 mil e tantas colocações). Nos estádios, vale o que as fichas pedem, com o quarteirão: não conferi foto por foto se cada imagem publicada já é a da
ficha de agora. Na festa, na borda dos arredores e na viatura, pelo código.

- **Existem 281. Alguma cena usa 208**: 131 nas ruas, 114 nos estádios, 17 na festa (há repetição entre elas).
- **Ninguém usa 73** (o `soltas-modelos.md` dizia umas 47, por uma busca de nome no código: valem estas):
  - **veículos e polícia**: `ambulancia`, `caminhao`, `cavalo`, `choque_onibus`, `furgao`, `micro`, `van`, `viatura_hatch`;
  - **torcida**: `bandeira`, `bandeira_estampa`, `bandeirao`, `bateria`, `faixa`, `guarda_chuva`, `megafone`, `repique`, `sinalizador`, `surdo`, `trofeu`;
  - **estádio**: `alambrado_barra`, `cobertura_banco`, `corrimao`, `divisoria_setor`, `guiche`, `placa_arquibancada`, `placa_bilheteria`, `placa_entrada`, `placa_imprensa`, `placa_portao_1` a `placa_portao_8`, `placa_saida`, `placa_socios`,
    `placar_eletronico`, `portao_alambrado`, `quebra_onda`, `rede_protecao`, `torre_concreto`, `torre_luz`, `torre_trelica`;
  - **cadeiras**: `assento_baixo`, `assento_baixo_leve`, `cadeira_concha`, `cadeira_recolhivel_aberta`, `cadeira_recolhivel_fechada`, `cadeira_recolhivel_fechada_leve`;
  - **fachada e rua**: `bicicletario_baixo`, `braco_luz`, `caixa`, `caixa_dagua`, `concertina`, `grade_janela`, `marquise_telha`, `mesa_bistro`, `placa_pare`, `porta_enrolar`, `porta_enrolar_aberta`, `semaforo`, `toldo_lona`;
  - **verde e praia**: `arvore_gola`, `arvore_ripas`, `bambus`, `bananeira`, `coqueiro_anao`, `moita`, `moita_florida`, `chuveirao`, `posto_salva`.

## Feito e depois trocado

- `posto_salva` (de madeira) e `chuveirao` deram lugar ao posto de alvenaria e à ducha.
- A primeira posição da pirotecnia, mais pra dentro do campo, foi trocada por uma encostada na arquibancada.
- Uma letra nova pras faixas foi começada e largada antes de entrar: o dono queria as artes dele, só emendadas.
- As cenas de rua foram publicadas quatro vezes; vale a de d0c9efdf.
