## Árvores, coqueiros e moitas (28/12/2026)

**O pedido.** "Siga com a festa de aniversário e as árvores e coqueiros."

**O que mudou.** Quinze peças novas no catálogo (`ferramentas/modelos/arvores.py`). O tronco entorta e abre em galhos que afinam. A copa é folha recortada em volta da ponta de cada galho, e a luz
bate nela como num volume.

| Peça | Altura × largura da copa (m) | Triângulos | Onde cabe |
|---|---|---|---|
| `oiti` | 6,7 × 6 | ~870 | calçada |
| `castanhola` | 7,7 × 9 | ~2.500 | calçada, praça, praia |
| `mangueira` | 9,9 × 11 | ~1.400 | praça, quintal grande |
| `flamboyant` | 7,7 × 11 | ~1.300 | praça |
| `ipe_amarelo`, `ipe_rosa` | 8,4 × 6,5 | ~920 | calçada, praça |
| `arvore_magra` | 5,5 × 4,8 | ~570 | calçada estreita |
| `arvore_quintal` | 5,6 × 5 | ~480 | fundos: a leve |
| `arvore_ripas` | 3,3 × 2,7 | ~760 | muda nova, com o cercado |
| `coqueiro_anao`, `coqueiro`, `coqueiro_alto` | 5,3, 10 e 14,8 de altura | 1.700 a 2.600 | praia, canteiro, lagoa |
| `bananeira` | 3,7 × 3 | ~1.000 | quintal, beira de canal |
| `moita`, `moita_florida` | 1,2 × 2 | 180 | canteiro |

**Nas cenas.** `arvore`, `arvore_grande` e `palmeira` do `ferramentas/blender/pecas.py` agora plantam essas, na altura e no raio que a cena pedia. A espécie sai do lugar (a mesma rua dá sempre as mesmas).
O sorteio da cena anda o mesmo tanto de antes: só as árvores mudam.

**Pras outras sessões**
- **Arredores**: o `arredores.py` usa as mesmas três funções. Na próxima vez que uma cena for assada, as árvores dela trocam. Quem quiser uma espécie certa num ponto chama
  `P.por_peca(K, M, 'mangueira', x, y, rumo, esc=(planta, altura))`.
- **Estádios**: na chave `pecas`, pelo nome. Pra ver as de rua, basta trazer `pecas.webp`, `pecas3d.js` e `dados/pecas3d/` juntos (a folha de texturas mudou de novo).

**A copa acima da câmera.** A câmera da briga anda a 3,95 m do chão. Na primeira leva a copa descia até uns 3 m e a folha tampava o jogador em cinco cenas. Agora, nas cenas, ela começa em 4,3 m e o
tronco estica junto (`_podada`, no `pecas.py`), como árvore de rua podada. As dos quintais ficam como são.

**Conferido.** As 46 cenas refeitas no Blender e as 52 versões abertas no jogo, sem erro no console. A ficha de combate (máscara, alturas, pontos) é idêntica à de antes nas 52. Quatro brigas simuladas,
duas vezes cada: todas terminam e ninguém fica preso. A noite foi vista em quatro cenas, com a versão de copa baixa.

**Peso.** Os modelos das cenas somam 73 MB; eram 58. É o preço da copa nova, uns 0,3 MB por cena pra quem joga.

**Falta.** Medir os quadros no celular.
