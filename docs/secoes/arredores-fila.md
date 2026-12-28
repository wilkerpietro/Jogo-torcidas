## A fila dos arredores (25/12/2026)

**A ordem do dono não muda**: Presidente Vargas (o passo 1 está feito; espera as fotos da rua), Castelão, Maracanã, Mineirão, Beira-Rio, o recorte do Brinco de Ouro, e
depois os que têm casas do jeito antigo e os outros com ruas de verdade.

**Quais estádios têm arredores realistas** (o dono pediu a lista em 28/12). São 41 dos 94 com ficha. Os outros ficam no mapa padrão.
- **Os que o dono escolheu em 16/11** (20, mais o Independência): Maracanã, Nilton Santos, São Januário, Mineirão, Arena MRV, Morumbi, Allianz Parque, Neo Química Arena, Vila Belmiro, Beira-Rio, Arena do Grêmio, Arena da Baixada, Couto Pereira, Ilha do Retiro, Arruda,
  Aflitos, Barradão, Arena Fonte Nova, Arena Castelão e Mangueirão.
- **Os que entraram pelas fotos de 24/12** ("fachada e arredores com a máxima precisão", 18): Brinco de Ouro, Moisés Lucarelli, Heriberto Hülse, Ressacada, Orlando Scarpelli, Jorge Ismael de Biasi, Maião, OBA, Antônio Accioly, Frasqueirão, Arena das Dunas, Almeidão, Amigão,
  Castelão de São Luís, Curuzu, Colina, Canindé e Ulrico Mursa.
- **O Presidente Vargas**, que o dono pôs na fila em 25/12, e **a Serrinha**, por leitura minha: o Goiás estava na lista de 16/11 pelo Serra Dourada, que saiu.
- **Situação**: casa por casa, Vila Belmiro, Presidente Vargas e Brinco de Ouro; ruas medidas no satélite, Castelão, Maracanã, Mineirão e Beira-Rio. Ainda no mapa padrão: Frasqueirão, Arena das Dunas, Almeidão, Amigão, Castelão de São Luís, Curuzu, Colina, Canindé, Ulrico Mursa e
  Serrinha. Os outros 24 têm as ruas do mapa, do jeito antigo.
- **Os avisos abaixo não põem ninguém na fila**: o estádio que não está nesta lista só precisa da cena padrão regravada.

**Avisados como prontos pela sessão dos estádios** (por dentro e na fachada; as entradas em `entradas-pros-arredores.md`, no ramo `claude/torcidas-estadios`):
- **Arruda**: valem as marcas do dono, sem mudança.
- **Ilha do Retiro**: valem as marcas do dono; o meio do campo mudou, e o `ajusteArredores` precisa de `meioDoCampo: [-0.4, 2.8]`.
- **Frasqueirão**: o dono não marcou; as entradas são leitura da sessão dos estádios. Faltam o mapa (`arredores/estadio-frasqueirao.osm.mjs`), as chegadas e o corte.

Nos três, a cena de fora foi assada com a ficha antiga: regravar quando chegar a vez deles.

**Mais nove avisados às 22:44 UTC**, no mesmo arquivo de entradas:
- **Mangueirão**: valem as marcas do dono; o meio do campo mudou, e o `ajusteArredores` precisa de `meioDoCampo: [0, 3.8]`.
- **Arena das Dunas, Almeidão, Amigão, Castelão de São Luís, Curuzu, Colina, Canindé e Ulrico Mursa**: o dono não marcou; as entradas são leitura da sessão dos estádios (a chave
  `entradas` da ficha). Se o mapa ou a foto da rua mostrar o portão em outro lugar, vale a foto.
- **O rumo mudou** na Arena das Dunas (170,1), no Canindé (334,8) e no Ulrico Mursa (55,3): conferir o que foi alinhado pelo rumo antigo.
- A cena de fora ainda é a da ficha antiga em todos, menos na Curuzu, que foi regravada com os arredores padrão.
- As fachadas foram feitas sem Street View; a da Curuzu é a mais estimada.

**Mais três avisados às 23:17 UTC**:
- **São Januário**: valem as marcas do dono; `meioDoCampo: [0.6, -2.8]`.
- **Nilton Santos**: valem as marcas do dono; o meio do campo está longe do contorno do mapa: `meioDoCampo: [2.3, -14.1]` (conferir no satélite).
- **Serrinha** (nova, a casa do Goiás): o dono não marcou; as entradas são leitura da sessão dos estádios.
- **O Serra Dourada sai da fila**: o dono disse, na sessão dos estádios, "Deixe o serra dourada pra lá, cada um dos times de Goiânia tem seu estádio agora".
- Em São Januário e no Nilton Santos a cena de fora ainda é a da ficha antiga; a da Serrinha foi gravada com os arredores padrão.

**Mais quinze avisados às 04:35 UTC de 26/12** (as entradas, o rumo, o centro e, onde precisa, o meio do campo na chave `entradas` de cada ficha):
- **A cena de fora tem de ser regravada**, porque o rumo ou a planta mudou: Morumbi, Germano Krüger, Zama Maciel (a planta antiga estava trocada), Joaquim Portugal, Estádio do Café e
  Vila Capanema.
- **Os outros**: Arena Condá, Nabi Abi Chedid, Alfredo Jaconi, Independência, Arena Pantanal, Rei Pelé, Santa Cruz (Ribeirão), Bernardo Rubinger e Jonas Duarte.

**Mais cinco avisados às 04:42 UTC de 26/12**: Primeiro de Maio, Arena Joinville, Batistão, Bento Freitas e Centenário. A cena de fora tem de ser regravada nos cinco. O rumo mudou no
Centenário (de 0 pra 11) e na Arena Joinville (de 0 pra 356,5), as duas com `meioDoCampo` na chave `entradas`.

**Mais trinta e um avisados em 28/12**, prontos por dentro: Willie Davids, Novelli Júnior, Barão de Serra Negra, Raulino de Oliveira, Passo d'Areia, Colosso da Lagoa, Boca do Lobo, Anacleto Campanella, Alfredo de
Castilho, Jayme Cintra, Limeirão, Bruno Daniel, Albertão, Frei Epifânio, Conselheiro Galvão, Carlos Zamith, Ary de Oliveira e Souza, Fumeirão, Junco, Lacerdão, Marizão, Joia da Princesa, Dutrinha, Etelvino Mendonça,
Giulite Coutinho, Nogueirão, Zinho de Oliveira, Souza (Tuna), Cornélio de Barros, Moça Bonita e Godofredo Cruz.
- A cena de fora tem de ser regravada do Willie Davids ao Frei Epifânio, porque a planta mudou.
- No satélite de hoje, o Nogueirão e o Godofredo Cruz estão demolidos: ficou o das fotos do dono.
- As fachadas ainda vão ser refeitas pelo Street View, começando pelo Albertão.
