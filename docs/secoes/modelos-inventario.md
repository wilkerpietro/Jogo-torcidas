## O inventário dos demais modelos (25/12/2026)

**O pedido.** O dono abriu quatro sessões; esta cuida de tudo que se modela e não é estádio nem arredores. Primeiro passo: a lista do que existe, do que o
jogador mais vê pro que menos vê. A coluna "hoje" foi conferida no código e nas imagens do jogo.

**Fora da lista**: o que está pronto no ramo `claude/luta-dinamica` e ainda não foi juntado (bar, subsede, sede, tretas, emboscadas de posto e estrada, lojas do
assalto, com o ônibus, o caminhão e a bomba de `pesadas.py`, os panos de `panos.py`).

### As peças

| # | peça | onde aparece | hoje | situação |
|---|---|---|---|---|
| 1 | Viatura da PM | em toda briga com ferido (chega de 26 a 36 s depois) | três retângulos pintados no canvas (`desenharPM2`, jogo.js); no palco 3D não existe | **pronta**; falta o motor aplicar o remendo |
| 2 | Carro comum e moto | rua a/b/c, praça a/b/c, pista; tretas e bar do outro ramo | um carro só, de caixa e trapézio, em 7 cores; a moto são três caixas | **pronto** (13 carros, 3 motos) |
| 3 | Ambulante e barraca | todo arredor de estádio, a pista | cinco carrinhos simples no `estadio_lowpoly.mjs`; na pista, guarda-sol e isopor | **pronto**; falta entrar nos arredores |
| 4 | Gradil, catraca, tenda de revista, cone, banheiro químico, caçamba | arredores e porta do estádio | gradil de barras; cone e caçamba em `casas/rua.mjs`; o resto não existe | **pronto**; falta entrar nos arredores |
| 5 | Choque, van, micro-ônibus, caminhão, base móvel, cavalaria | arredores, briga com a tropa de choque | a tropa vem a pé, sem veículo; cavalo não existe | **pronto**; falta entrar nos arredores |
| 6 | Ônibus da torcida e da caravana | emboscadas (outro ramo), chegada da visitante | caixa com faixa (`pesadas.py`) | **pronto**; falta entrar nas emboscadas do outro ramo |
| 7 | Faixa, bandeirão, bandeira de bambu, bateria, sinalizador, guarda-chuva | arquibancada, sede, bar, festa | desenho no canvas; surdo e bambu simples em `panos.py` | **pronto** como peça; falta entrar na mão dos bonecos |
| 8 | Ambulância | nenhum lugar ainda | só na cidade 3D de teste | **pronta** |
| 9 | Mobiliário (mesa de plástico, cadeira, engradado, lixeira, saco de lixo, orelhão, placa) | rua, praça, pista, bar | caixas e tubos (`pecas.py`) | **pronto** |
| 10 | Árvore, coqueiro, moita | todas as cenas de rua | copa de cartões, boa; tronco reto | **prontas**: 15 peças, nas cenas de rua |

### As cenas

| # | cena | quando abre | hoje | situação |
|---|---|---|---|---|
| 1 | Rua a/b/c, praça a/b/c, pista | a briga mais comum | Blender, com foto; o miolo do quarteirão é um tapete de laje cinza, visto de cima | **pronto** |
| 2 | Bairro popular: `bairro-f2` (bar da lagoa), `f3` (becos), `f4` (pracinha) | briga de bairro em zona popular | foto gerada, uma de cada | **pronto** |
| 3 | Bairro médio: `m1` (quadra), `m1-rua`, `m2` (praça do lago), `m3` (quiosque) | briga de bairro em zona média | idem | **prontas** |
| 4 | Rua de classe média e rua nobre (`rua-media`, `rua-nobre`) | a rua conforme o bairro | foto gerada | **prontas** |
| 5 | Bairro nobre: `n1`, `n2`, `n3`, `n3-bar` | briga de bairro em zona nobre | foto gerada | **prontas** |
| 6 | Porta do CT (`ct`) | pressão no clube | foto gerada | **prontas** |
| 7 | Casa de piscina (`casa-piscina`) e a festa da praia | assalto à casa, festa | foto gerada; `veraneio3d.js` | **prontas** |
| 8 | Festa de aniversário | uma vez por ano | `festa3d.js`, em 3D | **pronta**: peças modeladas |
| 9 | Praia e metrô | só na cidade 3D de teste, fora do jogo oficial | `praia3d.js`, `metro3d.js` | **prontas** como cena de briga; falta o motor pôr no sorteio |

**A ordem de trabalho**: veículos e polícia (peças 1, 2, 5, 6, 8), a porta do estádio (3, 4), os adereços (7), as cenas de bairro (2 a 7) e, no fim, praia e metrô.
