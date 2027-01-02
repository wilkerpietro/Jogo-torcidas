# O mapa único do Brasil e a prova visual de Fortaleza

Estudo de 02/01/2027, a pedido do dono. Nada aqui entra no jogo que está no ar.

- `mapa.json`: as 72 cidades. `X` é o meio de cada uma, em metros (x pro leste, y pro sul); `T`, o nível; `L`, as estradas.
- `rios.json`: os 21 rios, `[nome, largura em metros, pontos]`, nas mesmas coordenadas.
- Níveis: 5 = 14×14 quarteirões, 4 = 9×9, 3 = 8×8, 2 = 5×5, 1 = 3×3. O quarteirão tem 60 m, já com a rua.
- Estádio fora da grade nos níveis 1 e 2; dentro da cidade nos outros.

## Refazer as imagens

`PASTA` é uma pasta de rascunho fora do repositório, com uma subpasta `geo`. Pôr nela o `reais.py` daqui.

1. Baixar em `geo/bioma250.png` a camada `CREN:lm_bioma_250` do IBGE (WMS de geoservicos.ibge.gov.br, EPSG:4674, bbox -75,-35,-33,7, 2000×2000, PNG transparente).
2. `PASTA=... python3 posicoes.py`, depois `biomas.py`, depois `mapa.py`: sai `brasil9.png`.
3. Fortaleza: servir a raiz do repositório na porta 8799, copiar os `fort_*.json` pra `PASTA` e rodar `PASTA=... node fortaleza.mjs fort_geral` (ou `fort_perto`, `fort_praia`).

Fonte dos biomas: IBGE, Biomas do Brasil 1:250.000. Os rios foram traçados à mão pelo curso de verdade e desviados das cidades.
