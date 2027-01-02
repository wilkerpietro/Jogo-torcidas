# O que a sessão dos estádios fez (25 a 28/12/2026)

Levantado em 28/12/2026, às 22:05 UTC, contra o ramo do jogo em d6e4af52. "Sim" é o que o jogador já encontra jogando ali. "Ainda não" está no ramo `claude/torcidas-estadios` (1b7ea089), testado, esperando a junção.
São 94 estádios e 8 variantes de clube: 102 cenas de dentro.

## 1. As entregas gerais

| Entrega | Commit ou arquivo | Em quantos | De fora | No jogo? |
|---|---|---|---|---|
| Planta de cada estádio refeita por dentro, pelo satélite e pelas fotos | `fichas/*.mjs` (de 25 a 28/12) | 93 | Serra Dourada | sim |
| Fachada comparada ou refeita pela foto da rua | `fachada.mjs`, `fachadas_rua.mjs`; 2efdd16b, c94a6828, 7d660e04 | ver a tabela 2 | oito sem comparar com a rua; a Arena Pantanal não tem foto da rua | sim, na cena de dentro. Na de fora, só o que está na própria ficha |
| Arena do Grêmio refeita por fora | c94a6828 | 1 | | sim, na cena de dentro |
| Quarteirão medido (a área, o meio-fio, as ruas) | `quarteiroes.mjs`; 2efdd16b | 94 | Vila Belmiro e Presidente Vargas valem os dos arredores | sim por dentro; **em parte**: falta na cena de fora dos 23 realistas |
| Dia de jogo na calçada (barracas, revista, catracas, polícia) | `dia_de_jogo.mjs`; 2efdd16b, cee3de02 | 91 | Vila Belmiro, Presidente Vargas, Serra Dourada | sim, na cena de dentro |
| Casas, carros, postes e árvores de verdade em volta | 8ffc74c1 | 91 | os mesmos três | sim, na cena de dentro |
| Degrau sempre de concreto debaixo de cadeira | 38f743f6 | 93 | Serra Dourada; o degrau pintado sem cadeira ficou pintado | sim |
| Cadeira de verdade (concha; recolhível em 13 arenas) | 38f743f6 | todo lance com cadeira | o assento sem encosto não entrou em nenhum | sim |
| Beira do campo (traves, bancos, túnel, placas, maca, câmeras) | `dentro.mjs`; 38f743f6 | 93 | Serra Dourada | sim |
| Gramado novo, com o corte lido no satélite | `gramados.mjs`; ee8ea637, 3840a716 | 93 | Serra Dourada. Em 7 o corte é escolha minha | sim |
| As três entradas | `docs/secoes/entradas-pros-arredores.md` | 93 | Serra Dourada | sim no dia de jogo; na chegada, só onde os arredores já usam |
| Zama Maciel: as duas visitantes grandes | 4e8e70d0 | 1 | | sim |
| Espaço da pirotecnia por escalão e por visitante, com o tapete no chão | `pirotecnia.mjs`; 8ebed574 | 102 cenas | o tapete não aparece no estádio por dentro em 3D | **ainda não** |
| Castelão liso e simétrico; as três variantes na escala certa | 540c9f81, 8ebed574 | 1 e as 3 variantes | | **ainda não** |
| Cadeiras sem ruído | 3268ab09, 8ebed574 | todas as fotos de dentro | a cena de fora | **ainda não** |
| Mineirão sem o canto espremido e sem a onda na beira do campo | 3268ab09, 8ebed574 | 1 | | **ainda não** |
| A linha das faixas fora do meio das cadeiras | 3268ab09, 8ebed574 | Vila Belmiro, Couto Pereira, Allianz Parque, Joinville | | **ainda não** |

**Feito e depois trocado**
- O mosaico de cores atrás do gol da Fonte Nova (era de dia de festa): ela ficou toda azul.
- Os murais vermelhos da Arena da Baixada saíram e voltaram: o dono disse que ainda existem.
- O nome "PEROVITA" no Bernardo Rubinger saiu: é patrocínio.
- As cadeiras de várias cores do Romeirão: hoje todas são verdes.
- As caixas que faziam de casa, carro, árvore, trave e banco: viraram as peças da sessão dos modelos.
- O contorno do Castelão medido em 22/12 nos prints: saiu, porque deixava o estádio torto.
- A primeira posição da pirotecnia, de 3 a 14 m da faixa, foi trocada pela encostada na arquibancada antes de sair.

## 2. Estádio por estádio

Todos, menos a Serra Dourada, estão no jogo com o que está na tabela. Em todos falta regravar a cena de fora, da sessão dos arredores, com o desenho de agora.

| Estádio | Por dentro | Fachada | Quarteirão | Três entradas | O que falta nele |
|---|---|---|---|---|---|
| Aflitos (`aflitos`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Albertão (`albertao`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Alfredo de Castilho (`alfredo-de-castilho`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Alfredo Jaconi (`alfredo-jaconi`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Allianz Parque (`allianz-parque`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Almeidão (`almeidao`) | satélite e fotos da lista que o dono encomendou | fotos da lista, sem comparar com a rua: estimada em parte | sim | leitura minha | nada |
| Amigão (`amigao`) | satélite e fotos da lista que o dono encomendou | fotos da lista, sem comparar com a rua: estimada em parte | sim | leitura minha | nada |
| Anacleto Campanella (`anacleto-campanella`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Antonio Accyoly (`antonio-accyoly`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Arena Castelão (`castelao`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | cena de fora na forma nova; o quarteirão na cena de fora |
| Arena Condá (`arena-conda`) | satélite e fotos do dono | comparada com a foto da rua | sim | leitura minha | nada |
| Arena da Baixada (`arena-da-baixada`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Arena das Dunas (`arena-das-dunas`) | satélite e fotos da lista que o dono encomendou | fotos da lista, sem comparar com a rua: estimada em parte | sim | leitura minha | nada |
| Arena do Grêmio (`arena-do-gremio`) | satélite e fotos do dono | fotos do dono | sim | marca do dono | nada |
| Arena Fonte Nova (`arena-fonte-nova`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Arena Joinville (`arena-joinville`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Arena MRV (`arena-mrv`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | a chegada ao portão 2 |
| Arena Pantanal (`arena-pantanal`) | satélite e fotos do dono | fotos do dono | sim | leitura minha | não há Street View da frente |
| Arruda (`arruda`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | marca do dono | nada |
| Ary de Oliveira e Souza (`ary-de-oliveira-e-souza`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Barão de Serra Negra (`barao-de-serra-negra`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Barradão (`barradao`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Batistão (`batistao`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Beira-Rio (`beira-rio`) | satélite e fotos do dono | fotos do dono; a rua quase não mostra | sim | marca do dono | foto que mostre a frente |
| Bento Freitas (`bento-freitas`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Bernardo Rubinger de Queiroz (`bernardo-rubinger-de-queiroz`) | satélite e fotos do dono | fotos do dono | sim | fotos do dono | nada |
| Bezerrão (`bezerrao`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha, confirmada pelo dono | nada |
| Boca do Lobo (`boca-do-lobo`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Brinco de Ouro (`brinco-de-ouro`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Bruno Daniel (`bruno-daniel`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Canindé (`caninde`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Carlos Zamith (`carlos-zamith`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Castelão (`castelao-ma`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Centenário (`centenario`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Colosso da Lagoa (`colosso-da-lagoa`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Conselheiro Galvão (`conselheiro-galvao`) | satélite e fotos do dono | comparada com a foto da rua | sim | casa 1 pelas fotos do dono; o resto, leitura minha | nada |
| Cornélio de Barros (`cornelio-de-barros`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Couto Pereira (`couto-pereira`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Curuzu (`curuzu`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Dutrinha (`dutrinha`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Estádio da Colina (`da-colina`) | satélite e fotos da lista que o dono encomendou | fotos da lista, sem comparar com a rua: estimada em parte | sim | leitura minha | nada |
| Estádio do Café (`do-cafe`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Estádio do Souza (`do-souza`) | satélite e fotos da lista que o dono encomendou | fotos da lista, sem comparar com a rua: estimada em parte | sim | leitura minha | nada |
| Etelvino Mendonça (`etelvino-mendonca`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Frasqueirão (`frasqueirao`) | satélite e fotos da lista que o dono encomendou | fotos da lista, sem comparar com a rua: estimada em parte | sim | leitura minha | nada |
| Frei Epifânio (`frei-epifanio`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Fumeirão (`fumeirao`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Germano Krüger (`germano-kruger`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Giulite Coutinho (`giulite-coutinho`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Godofredo Cruz (`godofredo-cruz`) | satélite e fotos da lista que o dono encomendou | fotos da lista, sem comparar com a rua: estimada em parte | sim | leitura minha | nada |
| Heriberto Hülse (`heriberto-hulse`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Ilha do Retiro (`ilha-do-retiro`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | marca do dono | nada |
| Independência (`independencia`) | satélite e fotos do dono | comparada com a foto da rua | sim | portões da cena de fora | nada |
| Jayme Cintra (`jayme-cintra`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Joaquim Portugal (`joaquim-portugal`) | satélite e fotos do dono | comparada com a foto da rua | sim | casa 1 pelas fotos do dono; o resto, leitura minha | nada |
| Joia da Princesa (`joia-da-princesa`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Jonas Duarte (`jonas-duarte`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Jorge Ismael de Biasi (`jorge-ismael-de-biasi`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Junco (`junco`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Lacerdão (`lacerdao`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | placas nas fotos da rua | a rua diz que a visitante entra pela arquibancada grande; o dono mandou deixar atrás do gol |
| Limeirão (`limeirao`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Maião (`maiao`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Mangueirão (`mangueirao`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | marca do dono | nada |
| Maracanã (`maracana`) | satélite e fotos do dono | fotos do dono e da rua (velhas) | sim | marca do dono | foto nova da frente (as da rua são de 2011 a 2014) |
| Marizão (`marizao`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Mineirão (`mineirao`) | satélite e fotos do dono | fotos do dono e da rua (velhas) | sim | marca do dono | foto nova da frente; cena de fora na forma nova |
| Moça Bonita (`moca-bonita`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Moisés Lucarelli (`moises-lucarelli`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Morumbi (`morumbi`) | satélite e fotos do dono | fotos do dono e da rua (velhas) | sim | marca do dono | foto nova da frente |
| Nabi Abi Chedid (`nabi-abi-chedid`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | foto do estádio hoje: o satélite mostra o campo em obra |
| Neo Química Arena (`neo-quimica-arena`) | satélite e fotos do dono | fotos do dono; a rua quase não mostra | sim | marca do dono | foto que mostre a frente |
| Nilton Santos (`nilton-santos`) | satélite e fotos da lista que o dono encomendou | fotos do dono e da rua (velhas) | sim | marca do dono | foto nova da frente |
| Nogueirão (`nogueirao`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Novelli Júnior (`novelli-junior`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| OBA (`oba`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Orlando Scarpelli (`orlando-scarpelli`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Passo d'Areia (`passo-dareia`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Presidente Vargas (`presidente-vargas`) | satélite e fotos do dono | da sessão dos arredores, pela rua | dos arredores, casa por casa | marca do dono | o bonde nasce a uns 0,9 m da beira do lance |
| Primeiro de Maio (`primeiro-de-maio`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Raulino de Oliveira (`raulino-de-oliveira`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Rei Pelé (`rei-pele`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Ressacada (`da-ressacada`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Romeirão (`romeirao`) | satélite e fotos do dono | comparada com a foto da rua | sim | leitura minha | nada |
| Santa Cruz (`santa-cruz`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| São Januário (`sao-januario`) | satélite e fotos do dono | comparada com a foto da rua | sim | marca do dono | nada |
| Serejão (`serejao`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha, confirmada pelo dono | nada |
| Serra Dourada (`serra-dourada`) | modelo antigo | a antiga | medido, sem uso | não tem | nada: saiu por decisão do dono, e nenhum clube joga lá |
| Serrinha (`serrinha`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Ulrico Mursa (`ulrico-mursa`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | o bonde nasce a 1,0 m da beira do lance (só há cinco degraus) |
| Vila Belmiro (`vila-belmiro`) | satélite e fotos do dono | da sessão dos arredores, pela rua | dos arredores, casa por casa | marca do dono | duas visitantes acendem uma atrás da outra; o chão tem duas partes |
| Vila Capanema (`vila-capanema`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Willie Davids (`willie-davids`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | nada |
| Zama Maciel (`zama-maciel`) | satélite e fotos da lista que o dono encomendou | comparada com a foto da rua | sim | leitura minha | o dono dizer onde fica a visitante; cena de fora com o assento novo |
| Zinho de Oliveira (`zinho-de-oliveira`) | satélite e fotos da lista que o dono encomendou | fotos da lista, sem comparar com a rua: estimada em parte | sim | leitura minha | nada |
