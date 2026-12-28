## Acabamento gasto, fundo da praia e peças de calçada (28/12/2026)

**O pedido.** O dono mandou quatro imagens de outro projeto e perguntou se dava pra extrair os modelos. De imagem não dá, e o projeto não é nosso até ele dizer que é. Ficou combinado fazer os nossos, na ordem
("Pode ir fazendo na ordem"): o acabamento, o fundo da praia, as peças que faltavam. Nada foi copiado: nem modelo, nem nome, nem letreiro.

**1. O acabamento** (todas as peças do catálogo, sem remodelar nenhuma)
- **Seis texturas de 512 px, feitas aqui e divididas por todas** (`ferramentas/modelos/desgaste.py`, em `cenario3d/img/texturas/pecas/`): tinta lascada, zinco com ferrugem, ferro preto enferrujado, madeira com veio,
  concreto escorrido, lona empoeirada. Somam 100 KB. A cor continua a pedida: a textura multiplica e o material se corrige pela média dela.
- **A sombra de canto**: cada peça guarda o quanto cada canto está encoberto (1 byte por vértice).
- Carro, plástico, vidro e as cadeiras `_leve` ficam lisos. O que cada material usa está em `TEXTURAS`, no `materiais.py`.
- As peças passaram de 9,4 para uns 12 MB no total (só baixa a que se usa).

**2. O fundo da praia**: morro e ilha nas três cenas (`morro`, no `bairro.py`), e prédio alto na orla. A neblina do jogo faz a distância.

**3. Oito peças** (`ferramentas/modelos/calcada.py`): `ponto_onibus`, `placa_rua`, `medidor_luz`, `grade_janela`, `ar_janela`, `posto_praia`, `ducha`, `carrinho_mate`. O ar-condicionado e o medidor já saem nas
fachadas das cenas, aqui e ali. As de parede têm a parede em x = 0 e já saem na altura de uso.

**Pedido pra sessão do motor: a onda.** `git apply ferramentas/modelos/pedidos/ondas_da_praia.patch` (três linhas no `briga3d.js`, que chamam o `cenario3d/js/ondas3d.js`). Sem ele o mar continua parado. Testado com
o patch: nas três praias a espuma anda pra areia, some e volta, sem erro no console.

**Pra sessão dos estádios**: as peças agora têm `color` e, quase todas, `uv` e `map`. Traga juntos `pecas.webp`, `texturas/pecas/`, `pecas3d.js` e `dados/pecas3d/`. A folha de letreiros cresceu pra 2048 × 2304.

**Conferido.** As 52 cenas assadas de novo e as 58 versões abertas no jogo, sem erro. A ficha de combate só mudou em três (praia a e c, metrô a: o posto e o ponto de ônibus ocupam chão); duas brigas simuladas em cada uma terminam e ninguém fica preso. Os modelos das cenas passaram de 83 pra 100 MB no total, por volta de 0,3 MB por cena.

**Falta.** Do que a referência tem e nós não: interior de loja com a porta que abre, gente sentada (é do boneco) e versão leve de cada peça. Medir os quadros no celular.
