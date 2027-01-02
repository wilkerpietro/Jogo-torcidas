# O mapa único do Brasil, a prova visual de Fortaleza e as estradas

Estudo de 02/01/2027, a pedido do dono. Nada aqui entra no jogo que está no ar. O plano inteiro está em `docs/PLANO-MAPA-UNICO.md`.

## Os dados

- `mapa.json`: as 72 cidades. `X` é o meio de cada uma, em metros (x pro leste, y pro sul); `T`, o nível; `L`, as estradas; `fora`, o lado do estádio que fica fora da grade; `rotatorias`, o lugar, a cidade e as saídas (com o ângulo, 0 = leste, 90 = norte).
- `plantas.json`: a planta de cada cidade, com a casa dos estádios e das sedes na grade.
- `paradas.json`: o que aparece em cada estrada (tipo, lugar, entre quais cidades, lado), as pontes e, em `interdicao`, o desvio de cada estrada e se ela pode fechar de vez.
- `rios.json`: os 21 rios, `[nome, largura em metros, pontos]`, nas mesmas coordenadas.

## As regras que o dono deu

- Níveis: 5 = 11×11 quarteirões, 4 = 9×9, 3 = 6×6, 2 = 5×5, 1 = 3×3. O quarteirão tem 60 m, já com a rua.
- Estádio fora da grade nos níveis 1, 2 e 3; dentro da cidade nos níveis 4 e 5. Os estádios da mesma cidade ficam longe um do outro.
- Sedes de torcidas rivais em lados opostos da cidade.
- A rua da borda da cidade tem casa dos dois lados.
- Estrada quase sempre vazia: 53 paradas no Brasil todo (eram 160, o dono pediu 3 vezes menos), com 594 m ou mais entre duas.
- No encontro de duas estradas ou mais, uma rotatória: são 19, sempre a uns 45 m das casas.
- Cerca dos dois lados de toda estrada, a 12 m do eixo, fechando também em volta das paradas.

## As peças da estrada

`estrada_pecas.mjs` desenha cada uma na malha das casas (`../estadios/casas/`): pista, defensa, placas, outdoor, posto (e o abandonado), borracharia, churrascaria, casa de taipa, casa abandonada, capela, cruz, polícia, pedágio, pontes de concreto e de ferro, balsa, trilho, trem, passagem de nível, silos, eólica, torre de alta tensão, cerca, porteira, lavoura, mandacaru, caixa d'água e rotatória. O nome vai também em cima da cobertura, porque a câmera do jogo olha de cima.

`paradas_entraveis.mjs` tem os cinco lugares em que se entra (conveniência, borracharia, churrascaria, hotel, casa abandonada). Cada um tem uma planta só, que serve pro desenho e pro motor do assalto (`mapaDaParada`). `assalto_na_estrada.mjs` é a dinâmica (apontar, sacola, código do cofre, gravação) por cima do `cenario3d/js/assalto.js`, sem mexer nele. `node testar_assalto.mjs` assalta os cinco de ponta a ponta.

## O patrimônio da torcida

`patrimonio_no_mapa.mjs` traz pro mapa novo as sedes de nível 1 a 5, o bar, a loja, a subsede, a filial e a fábrica, com os modelos do mapa 3D (`cenario3d/js/sede3d.js` e `casas3d.js`) e os tamanhos deles. `comprar` escolhe a casa do bairro que some e devolve o ponto; `volta()` desfaz. `node testar_patrimonio.mjs` confere as regras.

## O mapa que se joga (`/mapa/`, a etapa 1)

A página é `mapa/index.html` e o código fica em `mapa/js/`. Nada vem pronto: a planta (`cidade.mjs` + `mapa/dados/fortaleza.mjs`) é uma conta que dá sempre a mesma cidade, e um operário (`obreiro.mjs`, com a obra em `obra.mjs`) monta cada quarteirão com o gerador de casas quando o jogador chega perto; o que fica longe sai da memória.

- `mundo.mjs` põe e tira os quarteirões (no máximo três desenhos cada). `furo.mjs` abre o buraco em volta do jogador quando um prédio o tapa. `pecas_mapa.mjs` junta os carros num desenho por modelo e, sem placa de vídeo, troca cada árvore por uma foto tirada do ângulo da câmera.
- `barreira.mjs` é o que barra; `gente.mjs`, `carros.mjs`, `sedes.mjs`, `estadio.mjs`, `recados.mjs` e `mapinha.mjs` são o que o nome diz; `jogo.mjs` junta tudo.
- `dia_de_jogo.mjs` calcula o cordão (o caminho do visitante, as grades, a polícia e os cavaletes) pra qualquer cidade e estádio; `grade.mjs` desenha a grade.
- `setores.mjs` divide a arquibancada (um setor por porta), desenha as grades e diz qual módulo caiu; o lugar do visitante vem de `visitante`, em `D.estadios`, igual ao `jogo.visitante` da ficha.
- As ruas duplicadas: `avenidas.py` escolhe, pras 72 cidades, e grava em `plantas.json` (rodar depois do `plantas.py`). No mapa, a avenida é a rua comum com uma faixa a mais de 10,7 m entre os dois quarteirões (`AVENIDA`, em `cidade.mjs`); `cu`/`cv` dão o meio do quarteirão e `linhaU`/`linhaV` o eixo da rua, já com ela.
- `camadas.mjs` faz a folha de texturas das casas (`mapa/img/camadas.webp`). Refazer quando mudar `SUPERFICIES`.
- `assar_estadios.mjs` fotografa o estádio de cima e escolhe as peças da fachada que a câmera do mapa vê. Depois dele, rodar `assar_dentro.mjs` (os degraus e as cadeiras, com as contas lidas do `cenario3d/js/estadio3d.js`) e `volta_dos_estadios.mjs`, que põe a feira, a grade e as três entradas.
- `testar_mapa.mjs` é o robô: monta a cidade toda, anda a esmo, entra nas sedes, dá a volta de carro, passa pelas três entradas de cada estádio, prova que a parte atrás da grade é isolada, briga e confere o telefone.
- Na página: `?semplaca=1` liga o modo sem placa (ele liga sozinho quando precisa), `?fps=1` mostra os quadros, `?em=u,v` começa noutro lugar, `?jogo=pv` (ou `?jogo=`, vazio) troca o jogo do dia.

## Cuidados

O chão tem de ser em ladrilhos (100 m): um polígono de quilômetros erra a profundidade e engole a pista.

## Refazer as imagens

`PASTA` é uma pasta de rascunho fora do repositório, com uma subpasta `geo`. Pôr nela o `reais.py` daqui. Servir a raiz do repositório na porta 8799.

1. Baixar em `geo/bioma250.png` a camada `CREN:lm_bioma_250` do IBGE (WMS de geoservicos.ibge.gov.br, EPSG:4674, bbox -75,-35,-33,7, 2000×2000, PNG transparente).
2. `node rivais.mjs $PASTA/rivais.json` tira do jogo as torcidas, os clubes e os rivais.
3. Com `PASTA=...` na frente: `python3 posicoes.py`, `biomas.py`, `mapa.py` (saem `brasil10.png`, `brasil-estradas.png` e `brasil-interdicao.png`), `plantas.py` e `folha_das_plantas.py` (sai `plantas-cidades.png`).
4. Fortaleza: copiar os `fort_*.json` pra `PASTA` e rodar `node fortaleza.mjs fort_geral` (ou `fort_perto`, `fort_praia`, `fort_comprou`); `python3 etiquetas.py` põe os nomes.
5. Estradas: gravar em `PASTA` cada câmera de `estrada_cameras.json` num arquivo com o nome dela e rodar `node estrada.mjs e_folha` (ou `e_sertao`, `e_ponte`, `e_serra`, `e_cerrado`, `e_rotatoria`, `e_longa`, `e_entraveis`, `e_torcida`). A `e_entraveis` abre a página do jogo, porque usa os bonecos dele.

Fonte dos biomas: IBGE, Biomas do Brasil 1:250.000. Os rios foram traçados à mão pelo curso de verdade e desviados das cidades.
