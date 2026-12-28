## O gramado: grama, corte, desgaste, cal e margem (28/12/2026)

**O pedido.** O dono viu a Fonte Nova com as peças de dentro e pediu pra "aprimorar o gramado também". Veio pela sessão dos estádios, que encaixa.

**Como usar.**

```js
import { gramado, chaoDoCampo } from '/cenario3d/js/gramado3d.js';
const g = await gramado(THREE, { comp: 105, larg: 68, corte: 'xadrez', estado: 'comum', margem: 5, tipoMargem: 'rala', linha: 0.15, sol: [sx, sz] });
```

Devolve um grupo em metros: origem no meio do campo, +X ao longo dele, y = 0 no chão. As camadas têm nome: `grama`, `falhas`, `linhas`, `margem` (`g.getObjectByName('falhas').visible = false` tira o desgaste).

| Opção | O que faz |
|---|---|
| `corte` | `atravessado`, `ao_longo`, `xadrez`, `diagonal` (com `angulo`), `circulos`, `liso`. `faixas`: quantas (sem isso, uma a cada 5,6 m) |
| `estado` | `arena` (impecável), `comum` (falha leve na pequena área e no meio), `castigado` (terra na pequena área, no meio e na frente dos bancos; grama seca) |
| `bancos` | −1 ou 1: de que lado (z) estão os bancos, pro desgaste da lateral |
| `margem`, `tipoMargem` | a largura (um número ou `{ n, s, l, o }`) e o chão: `grama`, `rala`, `terra`, `sintetica` |
| `linha` | a MEIA largura da cal: 0,06 é a de verdade; na vista de cima do jogo use de 0,15 a 0,30 |
| `sol` | `[x, z]`, de que lado vem a luz. **Passe o `x` e o `z` do `sol.position` de cada estádio**: com o lado errado a faixa enfraquece |
| `verde`, `forca`, `semente`, `passo` | a cor; quanto a faixa aparece; outras manchas; a malha (0,5 pra gravar, 1,5 no 3D do celular) |

`chaoDoCampo(THREE, { contorno, furos, tipo, y })` faz a margem de forma livre (canto redondo, pista), com os mesmos chãos.

**Como é feito.** O verde é um só. A faixa do corte é a normal da grama tombada pro lado em que a máquina andou: quem faz a diferença é a luz (mais um nada de brilho na cor, pra faixa não sumir quando o sol vem
de lado). Não há shader, só textura, cor por vértice e normal: por isso sai igual na imagem e no GLB. A textura da grama só tem detalhe miúdo e as manchas largas são calculadas no campo inteiro, então a
repetição não aparece.

**As texturas** (`cenario3d/img/texturas/gramado/`, feitas por `ferramentas/modelos/gramado.py`; nenhuma foto): `grama` cobre 4 m, `rala` e `terra` 12 m, `sintetica` 3 m, `cal` 8 m de linha; `falhas_comum` e
`falhas_castigado` cobrem o campo inteiro (12 px por metro). Cada campo usa de 220 a 650 KB delas.

**Conferido**
- De cima, a 10 px por metro, com a mesma luz da bancada dos estádios: os quatro cortes, os três estados e as quatro margens. Do nível do campo também.
- O peso na imagem, só do campo (1280 × 860, webp 80): 3 KB no liso de hoje, 11 KB no `arena`, uns 30 KB no `comum`.
- Exportado em GLB e aberto de novo: as camadas voltam com textura, cor e normal.
- Não foi posto em nenhum estádio: isso é da sessão dos estádios.

**O que falta ou limita**
- As falhas têm 12 px por metro: com a câmera colada no chão, a beira da terra fica borrada.
- O GLB leva as texturas em PNG e fica pesado (5 MB no teste com terra e sintética). Na cena 3D, melhor chamar a função do que carregar o GLB.
- O desenho das falhas é o mesmo em todo campo (só espelha com `bancos`). Medir os quadros no celular.
