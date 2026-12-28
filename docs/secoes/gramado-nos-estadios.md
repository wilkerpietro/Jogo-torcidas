## O gramado novo nos estádios (28/12/2026)

**Pedido do dono:** "O gramado está pronto no ramo claude/torcidas-modelos, commit 6954bee0 [...] Não esqueça de passar a direção do sol de cada estádio, senão as faixas do corte enfraquecem. Comece pela Fonte Nova e me mostre antes de fazer os outros."

**Feito na Arena Fonte Nova, à espera do sim do dono pros outros.** Nas duas fotos de dentro que ele mandou, o corte é em faixas atravessadas, suaves, e a grama para antes da arquibancada, num passeio claro de concreto. O gramado ficou assim: corte `atravessado`, estado `arena`, margem de grama até uns 2,3 m do pé da arquibancada (medida pela foto, a olho) e concreto dali em diante. Entraram também a meia-lua, a marca do pênalti e os cantos, que o campo antigo não tinha.

**Como usar na ficha:** `campo: { gramado: { corte, estado, faixas, angulo, linha, verde, forca, contorno, tipoMargem } }`. `contorno` é até onde vai a grama da margem; sem ele, vai até o pé da arquibancada. Sem a chave, o campo sai no desenho de antes.

**O sol:** `solDe(ficha)` dá o lado da luz da bancada, pelo `norte` de cada ficha, e `prepararGramado(THREE, ficha, sol)` carrega as texturas antes do `construir`. Medido na Fonte Nova, na imagem de cima: a faixa clara e a escura diferem 15 tons (de 255) com o sol certo e 9 com ele trocado.

**A cal:** meia largura de 0,22 m (a de antes era 0,35). Mais fina que isso ela some na escala do jogo.

**Conferido:** a máscara e os marcadores são idênticos; a Fonte Nova passou nas duas cenas; a imagem ficou do mesmo tamanho (426 KB).

**Falta:** o sim do dono e os outros estádios. A cena de fora, da sessão dos arredores, segue com o campo antigo até chamar `prepararGramado`.
