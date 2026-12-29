## A gente mais leve no computador sem placa, segunda parte (29/12/2026)

**O pedido** (da sessão principal, pela meta do dono de 15 quadros por segundo sem placa de vídeo): baixar o que a gente custa na arquibancada e na chegada, sem piorar quem está perto da câmera, com os anéis em todo mundo
e sem mudar o resultado das brigas. `combate.js` só ganhou um campo vazio na lista do construtor (`_ensaio`).

**Quadros por segundo**, alternando a versão de antes e a de agora, quatro rodadas por cena (médias):

| Cena | Antes | Agora |
|---|---|---|
| Arquibancada do Mineirão, 200 | 8,7 | 10,4 (+20%) |
| Chegada ao Castelão, 400 | 9,0 | 10,2 (+13%) |
| Arquibancada do Castelão, 200 | 9,2 | 9,8 (+5%) |

**A máquina desta medida é bem mais lenta que a da sessão principal**, que dava 14,1 no Mineirão com o código de antes. Vale a proporção, não o número. Entre rodadas iguais a variação passou de 20%, então o ganho do Castelão está dentro da oscilação.

**O desenho, com a cena congelada** (o mesmo quadro desenhado muitas vezes, esperando a placa acabar; oscila bem menos). O que a gente custa, sem o cenário:

| Cena | Antes | Agora | Triângulos de gente |
|---|---|---|---|
| Mineirão, 200 | 32 ms | 26 ms | 126 → 84 mil |
| Castelão, 200 | 30 ms | 21 ms | 117 → 78 mil |
| Chegada ao Castelão, 400 | 28 ms | 22 ms | 176 → 119 mil |

### O que mudou (`cenario3d/js/bonecos3_cena.js`, só com `cfg.album`, o modo sem placa)
- **Os PMs no álbum**, com o cassetete, o escudo e o cano da perna na mesma malha. Eram 5 peças e 4 objetos soltos cada um.
- **O álbum na chegada.** Já valia, mas quem estava longe virava estátua parada, em duas ou três peças (155 de 400). Agora anda, pelo álbum.
- **O segundo peso da malha**, com uns 190 triângulos em vez de uns 400, pra quem tem até 22 pontos de altura depois da nitidez. As poses são as mesmas; só a lista de triângulos é outra. De perto ele é tosco; não subir o limite sem olhar.
- **O ensaio.** Quem só existe longe passa por poses que ninguém perto faz, e o álbum nunca as teria. Até 6 pessoas por vez andam 2 s com o esqueleto de verdade e deixam as poses guardadas; enquanto isso as outras usam a fase
  mais parecida. Com isso os que iam em peças esperando pose caíram de uns 55 pra uns 27.
- **Só a linha da pose nova sobe pra placa** (`subirPoses`), em vez da textura inteira.
- **Os inteiros:** com mais de 60 na cena, o presidente usa a malha de longe (3.850 triângulos em vez de 5.750) e os outros, metade dela.
- **Os instrumentos numa peça só** (`numaPecaSo`): a madeira, o cromo e o couro viram cor no vértice.

### O que foi tentado e não valeu
- Trocar o esticador da imagem lisa pela cópia direta da placa (`blitFramebuffer`): 11,8 contra 12,6 ms.
- Não pintar o céu quando a câmera olha pra baixo: rende até 3 ms, e quase sempre aparece um pedaço dele.

### O que sobra
De um desenho de uns 65 a 80 ms nesta máquina, a gente é um terço. O resto é o cenário (15 a 20 ms no Mineirão, 22 a 25 no Castelão, 38 na chegada, com 290 ordens de desenho), o esticador (12) e o navegador. **Pra chegar aos 15 no Castelão,
o próximo passo é o cenário dele, não a gente.** Na chegada, as 290 ordens do cenário são o alvo mais claro.

**Testes:** o do álbum passou a cobrar PM no álbum com cassetete, anel em todo mundo e a malha leve de fato mais leve.

**Bateria:** 35 de 37 na rodada inteira. As duas: o teste do álbum cobrava o PM antes de ele entrar (era do teste; acertado, 2 de 2 depois) e a Vila Belmiro, por tempo esgotado na foto do próprio testador, com o palco já fechado; repetida, passou 3 de 3.
É a segunda vez que isso aparece (a outra foi no Mineirão, na mesma tarefa): vale a sessão dos arredores olhar a foto em `ferramentas/estadios/`, que espera 30 s por um elemento que já sumiu.
