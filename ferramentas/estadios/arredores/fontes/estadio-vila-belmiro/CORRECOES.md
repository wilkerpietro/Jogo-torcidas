# Vila Belmiro: a segunda rodada das casas da cauda e das pontas

O que a foto mostra e a cena ainda não tem, casa por casa (visto na comparação foto × jogo de 25/12/2026). Editar `vila_cp.py` e `vila_chao_cp.py`,
rodar `monta.sh`, comparar de novo, assar as duas cenas (arredores e dentro) e testar. Riscar o que for feito; no fim, apagar este arquivo.

**Em todas**
- O pé de pedra das casas 113, 135, 160 a 162, 177 e 206 a 211 é de junta branca: trocar `pedra irregular` por `pedra junta #8f9093` (a textura já existe).
- Arco largo é abatido, não meia-lua: `forma='abatido'` em 142, 161, 162, 172 e 212.
- Árvore de folha miúda e copa rala: `de='sibipiruna'` com `rala` de 0,35 a 0,6 no lugar da `arvorezinha` (pn 78 e 88, dw 12 e 22, a frente da 205 e da 180).
- O item `placa` escreve letras: não serve pro vazado do muro (137 e 138). Falta uma peça de vazado no cardápio do muro.

**A cauda (Princesa Isabel)**
- 130: uma árvore grande e pendente na calçada (pn 4,5). 133: palmeiras mais altas (10 e 11 m), portão de chapa preta. 135: a janela é aberta, com grade branca; o
  frontão é mais baixo e ondulado. 136: a laje do beiral é escura.
- 129: o portão preto de ripa na quina, de aw −0,3 a 1,9. 127: bananeira e uma árvore seca no jardim.
- 140: amarelo mais velho e manchado. 142: arbustos da calçada menores. 143: tijolo menos vermelho. 144: a mureta da esquerda é painel em losango.
  145: na calçada, um canteiro baixo e comprido (4,5 × 1,3 m) e uma árvore grande dentro dele.

**Dom Pedro I, oeste**: 150: copa menor e menos cheia. 151: laranja mais claro. 152 a 154: cinza mais claro. 154: sem jardineira; duas arvorezinhas na calçada.
155: o alto é curvo, com telha. 156: são três andares, com duas sacadas trabalhadas, e uma árvore grande na frente.

**Tiradentes, sul**: 209: a parede é de bloco pintado de branco. 210: esquadrias vermelhas, e a árvore é maior. O poste de te 22,4 é de madeira, sem transformador.

**Antônio Carlos**: 170 e 171: a 171 tem laje, e a treliça de madeira do terraço corre em cima das duas (`forma='terraco', guarda='trelica'`). 172: planta pendente na
sacada e o arbusto podado em camadas. 174: portões de 2,5 m (35,1 a 38,2 e 39 a 39,9) e um poste em cn 40,4. 176: a telhinha junto com a concertina
(`topo_t=['telhinha', 'concertina']`), barras mais grossas. 177: janela em cima da porta. 206: parede mais clara, óculo menor, sacada em cs 43,5 a 46.

**Princesa Isabel, leste, e Malheiros**: 181 a 183: palmeiras e mangueira na linha do muro. 195: laje de beiral largo. 197: a casa vai até ms −7,5, com quatro janelas em
cima e telhado de quatro águas. 203: o térreo recua 2,3 m atrás da mureta vermelha com grade branca e toldo; o andar de cima é rente a ele, de quina redonda.

**Delphin**: 232: quatro andares. 233: a grade é de lança, branca.

**Paissandu**: 220: portão com chapa embaixo (`vazado`) e um poste em pw 7,3. 223: o andar de cima é amarelo, com a janela de arco cor de tijolo, e tem uma árvore
grande em pw 21,3. 225: tijolo mais claro; duas faixas de moldura branca, em cima veneziana, cobogó e veneziana, embaixo cobogó, porta preta e janela.
