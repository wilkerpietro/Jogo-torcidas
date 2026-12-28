## O gramado novo nos estádios (28/12/2026)

**Pedido do dono:** "O gramado está pronto no ramo claude/torcidas-modelos, commit 6954bee0 [...] Não esqueça de passar a direção do sol de cada estádio, senão as faixas do corte enfraquecem. Comece pela Fonte Nova e me mostre antes de fazer os outros."

O dono viu a Fonte Nova e respondeu: "pode pôr o gramado novo nos outros estádios".

**A primeira, a Arena Fonte Nova.** Nas duas fotos de dentro que ele mandou, o corte é em faixas atravessadas, suaves, e a grama para antes da arquibancada, num passeio claro de concreto. O gramado ficou assim: corte `atravessado`, estado `arena`, margem de grama até uns 2,3 m do pé da arquibancada (medida pela foto, a olho) e concreto dali em diante. Entraram também a meia-lua, a marca do pênalti e os cantos, que o campo antigo não tinha.

**Os outros 87 (`ferramentas/estadios/gramados.mjs`):** o corte de cada um foi lido no satélite, campo a campo, e está numa tabela com o estado e, quando não é o padrão, o número de faixas. Sem leitura (campo em obra, na sombra ou coberto), o corte é escolha minha: Arena Joinville, Joaquim Portugal, Nabi Abi Chedid, Arena da Baixada, Mangueirão, Vila Capanema e Godofredo Cruz.

**O estado:** arenas e Série A, impecável; B e C, falha leve; menores, castigado. Fugiram da regra, pelo satélite: Barradão, Vila Belmiro e São Januário com falha leve, porque a pequena área está gasta; Passo d'Areia e Alfredo Jaconi impecáveis, porque o campo está uniforme.

**A margem:** a mesma grama do campo; rala nos castigados de margem estreita (numa larga ela vira um anel marrom); terra no Nogueirão; o verde da ficha onde ele veio diferente das fotos (Bruno Daniel, Frasqueirão, Ilha do Retiro). Pista, pintura e piso ficaram como estavam.

**O xadrez:** o sol acende bem só as faixas de um sentido; as do outro ganham mais brilho na cor (`brilho: 0.13`).

**Como usar na ficha:** `campo: { gramado: { corte, estado, faixas, angulo, linha, verde, forca, contorno, tipoMargem } }`. `contorno` é até onde vai a grama da margem; sem ele, vai até o pé da arquibancada. Sem a chave, o campo sai no desenho de antes.

**O sol:** `solDe(ficha)` dá o lado da luz da bancada, pelo `norte` de cada ficha, e `prepararGramado(THREE, ficha, sol)` carrega as texturas antes do `construir`. Medido na Fonte Nova, na imagem de cima: a faixa clara e a escura diferem 15 tons (de 255) com o sol certo e 9 com ele trocado.

**A cal:** meia largura de 0,22 m (a de antes era 0,35). Mais fina que isso ela some na escala do jogo.

**Conferido:** 88 estádios e as duas variantes do Maracanã regravados. A máscara e os marcadores das 102 cenas são idênticos aos de antes, que passaram nos testes. Testados de novo nas duas cenas, sem falha: Fonte Nova, Maracanã, Serrinha, Nogueirão, Lacerdão, Grêmio e Anacleto Campanella. O conjunto das imagens foi de 30,1 pra 31,7 MB.

**Falta:** a Serra Dourada, que não é mexida (o Castelão, o Bezerrão e o Serejão entraram depois: `castelao-bezerrao-serejao.md`). O desenho das falhas é o mesmo em todo campo: a sessão dos modelos pode fazer variações. A cena de fora, da sessão dos arredores, segue com o campo antigo até chamar `prepararGramado`.
