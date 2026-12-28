## As três entradas de cada estádio, pra sessão dos arredores (25/12/2026)

**O pedido.** "Você já faz as marcações das 3 entradas e avisa a sessão dos arredores que esse estádio tá pronto pros arredores serem modelados".

**Como fica.** Duas entradas da casa e uma da visitante, em metros do meio do campo, no quadro da ficha nova.
- Onde o dono marcou na prancheta (`marcas_do_dono.mjs`), valem as marcas dele. Aqui só estão passadas pro quadro da ficha.
- Onde ele não marcou, a ficha traz a chave `entradas`, no formato das `marcas`. Ela não liga nada sozinha: a sessão dos arredores a passa pra
  `marcas` quando tiver o mapa (`arredores/<id>.osm.mjs`), as chegadas e o corte.

| estádio | casa 1 | casa 2 | visitante | de onde veio |
|---|---|---|---|---|
| Arruda | (106; -5), sul, o túnel do canal | (0; 101), leste | (-103; -32), norte | marcas do dono |
| Ilha do Retiro | (114; -14), a Sede | (63; -108), a descoberta | (-126; 18), a visitante | marcas do dono, giradas 180° e no meio do campo novo |
| Frasqueirão | (-44; 66), a lateral do escudo | (-72; -56), o portão A | (78; -56), o outro canto da avenida | leitura minha |
| Arena das Dunas | (-147; 40), o gol do norte | (0; 130), o meio do leste | (153; 0), o gol do sul | leitura minha |
| Almeidão | (-14; 118), a fachada da cobertura | (98; 78), a ponta direita | (-86; -82), o estacionamento | leitura minha |
| Amigão | (34; -122), a fachada da cobertura | (-84; -84), a ponta esquerda | (-72; 90), a lateral de cima | leitura minha |
| Castelão de São Luís | (-148; 0), a curva da esquerda | (0; -136), a entrada principal | (148; 0), a curva da direita | leitura minha |
| Mangueirão | Remo: (-165; 81) e (-33; 156). Paysandu: (187; -31) e (46; -153) | (a mesma coluna) | jogo do Remo: (68; -149); do Paysandu: (-54; 151) | marcas do dono, 3,8 m a menos em v (o meio do campo novo) |
| Curuzu | (72; -42), o portão do pátio | (68; 52), a esquina da avenida | (-71; 0), o portão da rua da esquerda | leitura minha |
| Colina | (-5; -54), a entrada do painel | (-80; -46), a torre do estacionamento | (80; 0), a rua do norte | leitura minha |
| Canindé | (-92; -16), o pátio da esquerda | (40; -74), o pátio da Marginal | (93; 16), o estacionamento da direita | leitura minha |
| Ulrico Mursa | (60; -48), o prédio da entrada | (66; 38), o estacionamento | (40; -52), a avenida | leitura minha |
| São Januário | (0; -78), o arco da fachada | (-139; -47) e (-154; 4), a rua de trás da curva | (53; 79), a ponta da reta | marcas do dono, no meio do campo novo |
| Serrinha | (92; -47), o portão do tobogã | (84; 52), a quina das cadeiras | (-104; -43), a ponta da geral, na avenida | leitura minha |
| Nilton Santos | (-155; -5), a rampa da esquerda | (17; 127), o prédio do oeste | (143; 67), a quina do estacionamento | marcas do dono, no meio do campo novo |
| Morumbi | (118; 72), o estacionamento do leste | (-43; 113) e (-155; -2), a avenida | (-37; -119), a esplanada do oeste | marcas do dono |
| Arena Condá | (95; 5), o prédio da rua | (66; 80), o vão da praça | (-90; -52), o canto oposto | leitura minha |
| Nabi Abi Chedid | (55; 58), a entrada do leão | (72; -44), o canto da listrada | (-96; 4), o portão VISITANTE | leitura minha, pelas fotos |
| Alfredo Jaconi | (-80; 50), a esquina da loja | (-80; -34), o canto de baixo da rua | (76; 56), o portão 5 | leitura minha |
| Independência | os portões 1 a 6 | (os mesmos) | o portão 8, na Rua Ismênia Tunes | já estavam na chave `arredores` da ficha |
| Arena Pantanal | o portão D, no sul | o B e o F, nas laterais | o portão I, no norte | já estavam na ficha, pelo mapa do clube |
| Estádio do Café | (4; -118), o pátio do leste | (-112; -28), a rua do sul | (-52; -112), a ponta sudeste | leitura minha |
| Rei Pelé | (120; -124), a rampa da direita | (-115; -123), a rampa da esquerda | (96; 86), a ponta da reta | leitura minha |
| Joaquim Portugal | (-113; 88), o portal da Rua João Hallack, entre as lojas | (-57; -37), o canto de baixo | (52; 42), o canto de cima à direita | casa 1: fotos do dono, 28/12/2026 |
| Santa Cruz (Ribeirão) | (60; -112), a praça da nova | (-20; 108), o pátio do oeste | (140; 6), a avenida do norte | leitura minha |
| Germano Krüger | (80; -40), a portaria da esquina | (83; 60), o portão da avenida | (-44; -88), a rua de baixo | leitura minha |
| Vila Capanema | (122; -14), o pátio da curva norte | (-40; -100), o pátio da reta do relógio | (-110; 42), a avenida do sul | leitura minha |
| Bernardo Rubinger de Queiroz | (20; 81), a escadaria do prédio principal | (82; 37), os portões do pórtico perto da curva | (83; -15), os portões do pórtico junto da bilheteria visitante | fotos do dono, 28/12/2026 |
| Zama Maciel | (76; 46), a portaria da avenida do norte | (20; -50), a rua do leste | (-80; 34), a avenida do sul | leitura minha |
| Jonas Duarte | (-100; 4), o portão da curva do sul | (0; 78), a calçada da social | (96; -24), o portão do norte | leitura minha |
| Primeiro de Maio | (22; -62), a rua de baixo | (94; -62), a portaria da esquina | (-96; 34), a esquina atrás do gol | leitura minha |
| Arena Joinville | (0; -76), o pátio de terra | (78; 74), o acesso do oeste | (106; 4), a avenida do norte | leitura minha |
| Batistão | (0; -100), o estacionamento do oeste | (88; -68), o pátio do sul | (-30; 95), a avenida do leste | leitura minha |
| Bento Freitas | (60; -60), a rua da social | (-40; -60), o portão do pátio | (-76; 56), a avenida do canal | leitura minha |
| Centenário | (0; -62), a avenida do leste | (-66; 70), o pátio do sudoeste | (66; 84), o portão 10, na rua das sociais | visitante: fonte pública; o resto, leitura minha |
| Willie Davids | (0; -108), a escadaria do leste | (-118; 24), o portal do sul | (116; -40), a rampa do norte | leitura minha |
| Novelli Júnior | (72; -68), a rotatória | (88; 62), o pátio de trás da coberta | (-72; -66), a rua do leste | leitura minha |
| Barão de Serra Negra | (0; -72), a avenida do leste | (-18; 84), a rua de trás da coberta | (88; 76), o canto do noroeste | leitura minha |
| Raulino de Oliveira | (2; -88), a marquise do oeste | (-104; 0), a praça do norte | (103; 0), a rua do sul | leitura minha |
| Passo d'Areia | (6; -52), a avenida do leste | (84; -46), a esquina do norte | (-70; -42), o estacionamento do sul | leitura minha |
| Colosso da Lagoa | (0; -88), a fachada da avenida | (-96; -27), a rua do norte | (96; 0), a rua do sul | leitura minha |
| Boca do Lobo | (0; 63), a avenida | (-26; -75), a rua da coberta | (90; -28), a esquina do 1908 | leitura minha |
| Anacleto Campanella | (104; -4), o portão do norte | (38; -76), o pátio do leste | (-104; -6), o portão do sul | leitura minha |
| Alfredo de Castilho | (3; -94), o portal da avenida | (63; 55), a passagem do canto leste | (118; 6), a rua do sudeste | leitura minha |
| Jayme Cintra | (-4; -84), o portão do leste | (28; 60), o estacionamento do oeste | (110; 14), a curva do norte | leitura minha |
| Limeirão | (3; -92), a torre do leste | (118; 1), a torre do norte | (-117; -1), a torre do sul | leitura minha |
| Bruno Daniel | (-36; 108), o pátio de trás da grande | (84; 80), o estacionamento do noroeste | (80; -78), a rua do leste | leitura minha |
| Albertão | (-20; -138), debaixo da marquise | (-126; 8), o pátio da curva da esquerda | (108; 60), a rua de trás das casas | leitura minha |
| Conselheiro Galvão | (76; -66), a sede na Rua Conselheiro Galvão, entre as lojas | (-26; 54), a rua estreita do leste | (34; 54), a ponta sul do leste | casa 1: fotos do dono, 28/12/2026 |
| Carlos Zamith | (76; -16), o prédio da entrada | (0; -62), o estacionamento de baixo | (0; 62), a rua de cima | leitura minha |
| Ary de Oliveira e Souza | (-10; -69), a rua do oeste | (-72; 0), a rua do norte | (56; -68), o terreiro do sudoeste | leitura minha |
| Fumeirão | (0; 76), o terreno de trás das cabines | (80; 40), a rua da direita | (-84; 6), a rua da esquerda | leitura minha |
| Junco | (4; -98), o portal da rua de baixo | (-78; -58), a estrada de terra | (74; 66), a rua da direita | leitura minha |
| Lacerdão | (80; 2), o portão da avenida, debaixo da placa do estádio | (-17; 76), o portão das cativas, na rua de cima | (47; -79), o portão 03 da rua de baixo | placas nas fotos da rua, 28/12/2026 |
| Marizão | (0; -84), o pátio de baixo | (-66; -10), a rua larga da esquerda | (62; 62), a rua de cima | leitura minha |
| Joia da Princesa | (0; -86), a frente das cabines | (-50; 72), a rua em diagonal de cima | (106; -10), a rua da direita | leitura minha |
| Dutrinha | (0; 74), o estacionamento de cima | (-66; 44), a rua da esquerda | (8; -62), o estacionamento de baixo | leitura minha |
| Etelvino Mendonça | (0; -62), a avenida | (-98; 0), o pátio dos ônibus | (0; 60), o pátio da feira | leitura minha |
| Frei Epifânio | (-78; 0), a fachada da entrada | (-4; 68), a rua de cima | (76; -40), a rua da direita | leitura minha |
| Giulite Coutinho | (-106; 20), a rua da esquerda | (-84; -64), a rampa do canto de baixo | (72; -62), a passagem do canto da direita | leitura minha |
| Nogueirão | (2; -76), o prédio da entrada | (0; 72), o terreno de cima | (98; 0), a rua da direita | leitura minha |
| Zinho de Oliveira | (0; 51), a rua de cima, atrás da coberta | (-54; 45), o canto da esquerda | (62; 52), o canto da direita | leitura minha |
| Souza (Tuna) | (-10; 57), a rua de dentro do clube | (-70; 10), o pátio da avenida | (66; 42), o canto da direita | leitura minha |
| Cornélio de Barros | (-66; 0), a praça | (-30; 68), a rua de cima | (60; -50), a rua de baixo | leitura minha |
| Moça Bonita | (-80; 76), o pátio dos carros | (0; -64), a rua de baixo | (-92; -52), o canto de baixo à esquerda | leitura minha |
| Godofredo Cruz | (0; -73), a avenida de baixo | (-101; 0), a rua da esquerda | (66; -70), a curva da avenida | leitura minha |
| Romeirão | (-96; -4), a esplanada das catracas, no sul | (104; -44), a escadaria da avenida | (82; 90), a praça do noroeste | leitura minha, pelas fotos da rua |
| Arena Pantanal | (-124; 0), a esplanada de trás do gol da esquerda | (0; -108), a de baixo | (124; 0), a de trás do gol da direita | leitura minha |
| Rei Pelé | (0; -108), o pátio de baixo | (108; -30), o lado da avenida | (98; 92), a passagem do canto de cima à direita | leitura minha |
| Independência | (-89; 0), o portão 6 | (0; 75), o portão 3, na Pitangui | (47; -71), o portão 8, na Ismênia Tunes | os portões da cena de fora |
| Bezerrão | (-108; 20), o portão do sul | (11; 123), a escadaria da concha | (126; -2), o portão do norte | confirmado pelo dono, 28/12/2026 |
| Serejão | (137; -6), as bilheterias do nordeste | (0; 94), o portão de trás da tribuna | (-134; 32), o lado do sudoeste | confirmado pelo dono, 28/12/2026 |
