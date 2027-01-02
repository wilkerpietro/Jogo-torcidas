# Pontos turísticos das 70 cidades (120 pontos)

Para o mapa único do Brasil. Três ou mais nas 22 cidades grandes e médias, um ou dois nas 48 menores.

- **Parte 1:** o texto pra colar no Claude in Chrome.
- **Parte 2:** a lista, em 5 lotes. Cada lote volta como um arquivo zipado.
- **Parte 3:** o que a sessão dos modelos faz com os zips.

`(?)` quer dizer que falta confirmar na hora de buscar a foto.

## Parte 1: texto pro Claude in Chrome

Cole o texto abaixo e, logo depois, a tabela de **um lote por vez**.

```text
Preciso de fotos de referência dos pontos turísticos da tabela abaixo, pra modelar cada um em 3D num jogo. As fotos servem só pra olhar e não vão aparecer no jogo.

Para cada linha da tabela:
1. Busque o nome do ponto junto com o nome da cidade. Prefira Wikimedia Commons, site da prefeitura ou de turismo.
2. Baixe 4 fotos grandes, sem marca d'água: FRENTE, LADO, DE CIMA (drone ou mirante) e ENTORNO (mostrando o que tem em volta: mar, praça, rio, avenida). Se não achar alguma, baixe as que houver e anote a que faltou.
3. Confira se a foto é mesmo daquele lugar e daquela cidade. Há pontos de mesmo nome em cidades diferentes.
4. Onde houver (?), confirme pela foto qual é o ponto certo. Se não achar, use o ponto mais conhecido da cidade e anote a troca.
5. Não baixe fotos em que o assunto seja uma pessoa.

Nome dos arquivos: use o código da linha e a vista. Exemplo: sobral-1-frente.jpg, sobral-1-lado.jpg, sobral-1-cima.jpg, sobral-1-entorno.jpg.

Faça também um arquivo fontes.txt com uma linha por ponto: código, link da página de cada foto, autor e licença se aparecer, altura aproximada em metros se achar, e onde fica (beira-mar, praça, morro, rio, avenida, entrada da cidade).

No fim, junte tudo num arquivo zipado chamado pontos-lote-N.zip, com N sendo o número do lote, e me diga o que faltou.
```

## Parte 2: a lista

### Lote 1: Nordeste 1: Ceará, Rio Grande do Norte, Paraíba e Pernambuco (22 pontos)

| Código | Cidade | Ponto | Como é | Onde fica |
|---|---|---|---|---|
| fortaleza-1 | Fortaleza | Ponte dos Ingleses | píer de madeira e ferro entrando no mar, na Praia de Iracema | beira-mar |
| fortaleza-2 | Fortaleza | Estátua de Iracema do Mucuripe | estátua de Iracema com o guerreiro e o filho, no calçadão da Beira-Mar | beira-mar |
| fortaleza-3 | Fortaleza | Catedral Metropolitana | igreja grande e cinza, estilo gótico, com duas torres | praça no Centro |
| fortaleza-4 | Fortaleza | Theatro José de Alencar | prédio com fachada de ferro colorida e jardim ao lado | praça no Centro |
| sobral-1 | Sobral | Arco de Nossa Senhora de Fátima (Arco do Triunfo) | arco branco com a santa em cima, no meio da avenida Dr. Guarani | rotatória de avenida larga, no Centro |
| iguatu-1 | Iguatu | Igreja Matriz de Senhora Sant'Ana | igreja matriz de frente pra Praça da Matriz | praça central |
| juazeiro-do-norte-1 | Juazeiro do Norte | Estátua do Padre Cícero | estátua branca gigante na Colina do Horto | alto do morro, na beira da cidade |
| mossoro-1 | Mossoró | Capela de São Vicente | igrejinha que serviu de trincheira contra Lampião em 1927 | Centro |
| natal-1 | Natal | Forte dos Reis Magos | fortaleza branca em forma de estrela | ponta da praia, na boca do rio |
| natal-2 | Natal | Ponte Newton Navarro | ponte estaiada alta sobre o rio Potengi | na saída do rio pro mar, perto do forte |
| natal-3 | Natal | Morro do Careca | duna alta com uma faixa de areia no meio da mata, em Ponta Negra | fim da praia |
| joao-pessoa-1 | João Pessoa | Farol do Cabo Branco | farol triangular, em cima da falésia | alto, de frente pro mar |
| joao-pessoa-2 | João Pessoa | Estação Cabo Branco | torre de vidro espelhado de Oscar Niemeyer, sobre uma base estreita | alto, perto do farol |
| joao-pessoa-3 | João Pessoa | Centro Cultural São Francisco | igreja e convento barrocos com pátio comprido na frente | centro histórico |
| campina-grande-1 | Campina Grande | Monumento aos Pioneiros da Borborema | três figuras: o índio, a catadora de algodão e o tropeiro | beira do Açude Velho |
| sousa-1 | Sousa | Estátua do dinossauro | dinossauro de uns 6 metros e meio, perto do Vale dos Dinossauros | beira da estrada, na chegada da cidade |
| recife-1 | Recife | Marco Zero | praça redonda com a rosa dos ventos no chão | beira do porto, no Recife Antigo |
| recife-2 | Recife | Coluna de Cristal (Parque das Esculturas) | torre de escultura em cima do arrecife | na água, em frente ao Marco Zero |
| recife-3 | Recife | Casa da Cultura | antiga cadeia em forma de cruz, com cúpula no meio | beira do rio Capibaribe |
| caruaru-1 | Caruaru | Morro Bom Jesus | escadaria de 365 degraus com a igrejinha no topo | morro dentro da cidade |
| santa-cruz-do-capibaribe-1 | Santa Cruz do Capibaribe | Moda Center | centro de compras enorme, de galpões iguais lado a lado; no jogo, com letreiro genérico | beira da estrada, fora do Centro |
| salgueiro-1 | Salgueiro | Catedral de Santo Antônio | igreja antiga com torre de sino | praça central |

### Lote 2: Nordeste 2 e Norte: Alagoas, Sergipe, Bahia, Maranhão, Piauí, Pará e Amazonas (26 pontos)

| Código | Cidade | Ponto | Como é | Onde fica |
|---|---|---|---|---|
| maceio-1 | Maceió | Farol da Ponta Verde | farol listrado em cima dos corais, dentro do mar | na água, em frente à praia |
| maceio-2 | Maceió | Marco dos Corais | praça e mirante em cima de um píer, na Ponta Verde | beira-mar |
| maceio-3 | Maceió | Catedral Metropolitana | igreja antiga de duas torres | praça no Centro |
| arapiraca-1 | Arapiraca | Concatedral de Nossa Senhora do Bom Conselho | igreja grande e moderna (?) | praça central |
| aracaju-1 | Aracaju | Arcos da Orla de Atalaia | arcos de entrada do calçadão | beira-mar |
| aracaju-2 | Aracaju | Largo da Gente Sergipana | oito esculturas gigantes do folclore em cima de um deck | beira do rio Sergipe |
| aracaju-3 | Aracaju | Ponte do Imperador | portal antigo num píer curto | beira do rio, no Centro |
| itabaiana-1 | Itabaiana | Igreja Matriz de Santo Antônio e Almas | igreja matriz antiga; procurar também o monumento ao caminhoneiro (?) | Praça Fausto Cardoso, no Centro |
| salvador-1 | Salvador | Elevador Lacerda | torre com passarela ligando a cidade baixa à cidade alta | encosta, de frente pra baía |
| salvador-2 | Salvador | Farol da Barra | farol listrado dentro de um forte | ponta da praia |
| salvador-3 | Salvador | Igreja do Bonfim | igreja branca de duas torres, com fitinhas na grade | alto de uma colina, com praça |
| feira-de-santana-1 | Feira de Santana | Igreja Senhor dos Passos | igreja em estilo gótico | avenida do Centro |
| sao-luis-1 | São Luís | Palácio dos Leões | palácio branco e comprido com mirante | alto, de frente pro mar |
| sao-luis-2 | São Luís | Casario de azulejos da Praia Grande | sobrados antigos com a frente de azulejo | ladeiras do centro histórico |
| sao-luis-3 | São Luís | Catedral da Sé | igreja branca de duas torres | praça, ao lado do Palácio dos Leões |
| imperatriz-1 | Imperatriz | Ponte Dom Affonso Felipe Gregory | ponte estaiada sobre o rio Tocantins | saída da cidade, no rio |
| teresina-1 | Teresina | Ponte Estaiada João Isidoro França | ponte com mastro alto e mirante no topo | rio Poti |
| teresina-2 | Teresina | Encontro dos Rios (Cabeça de Cuia) | monumento da lenda do Cabeça de Cuia, num parque | onde os dois rios se encontram |
| teresina-3 | Teresina | Igreja de São Benedito | igreja de duas torres com escadaria | alto da avenida, no Centro |
| belem-1 | Belém | Ver-o-Peso | mercado de ferro azul com quatro torrinhas | beira do rio |
| belem-2 | Belém | Theatro da Paz | teatro rosado com colunas | Praça da República |
| belem-3 | Belém | Basílica de Nazaré | basílica de duas torres | praça |
| maraba-1 | Marabá | Ponte rodoferroviária do Tocantins | ponte comprida com carro e trem | rio, na saída da cidade |
| manaus-1 | Manaus | Teatro Amazonas | teatro rosa com cúpula verde e amarela | largo no Centro |
| manaus-2 | Manaus | Ponte do Rio Negro | ponte estaiada comprida | rio, na saída da cidade |
| manaus-3 | Manaus | Mercado Adolpho Lisboa | mercado de ferro antigo | beira do rio |

### Lote 3: Centro-Oeste, Minas e Rio de Janeiro (28 pontos)

| Código | Cidade | Ponto | Como é | Onde fica |
|---|---|---|---|---|
| brasilia-1 | Brasília | Congresso Nacional | duas torres com uma cúpula pra cima e outra virada | gramado da Esplanada |
| brasilia-2 | Brasília | Catedral | colunas curvas em círculo, com vitral | Esplanada |
| brasilia-3 | Brasília | Ponte JK | três arcos cruzados sobre a pista | lago |
| goiania-1 | Goiânia | Monumento às Três Raças | três figuras erguendo um bloco de pedra | Praça Cívica |
| goiania-2 | Goiânia | Torre do Relógio | torre fina em art déco | canteiro central da Avenida Goiás |
| goiania-3 | Goiânia | Centro Cultural Oscar Niemeyer | esplanada com uma pirâmide vermelha | fora do Centro, na beira da rodovia |
| anapolis-1 | Anápolis | Catedral do Bom Jesus da Lapa | igreja matriz | Praça Bom Jesus |
| cuiaba-1 | Cuiabá | Igreja do Bom Despacho | igreja em estilo gótico | alto de uma colina, no Centro |
| cuiaba-2 | Cuiabá | Obelisco do centro da América do Sul | obelisco branco | Praça Moreira Cabral |
| cuiaba-3 | Cuiabá | Catedral Basílica do Bom Jesus | catedral de concreto com duas torres | Praça da República |
| rondonopolis-1 | Rondonópolis | Casario | fileira de casinhas coloridas dos anos 30 e 40 | beira do rio Vermelho |
| belo-horizonte-1 | Belo Horizonte | Igrejinha da Pampulha | igreja de ondas de concreto com painel de azulejo | beira da lagoa |
| belo-horizonte-2 | Belo Horizonte | Praça da Liberdade | palácio com alameda de palmeiras | praça |
| belo-horizonte-3 | Belo Horizonte | Pirulito da Praça Sete | obelisco | cruzamento de avenidas no Centro |
| sao-joao-del-rei-1 | São João del-Rei | Igreja de São Francisco de Assis | igreja barroca de duas torres redondas | praça com palmeiras |
| patos-de-minas-1 | Patos de Minas | Lagoa Grande | lagoa com calçadão em volta | dentro da cidade, perto da rodoviária |
| rio-de-janeiro-1 | Rio de Janeiro | Cristo Redentor | estátua de braços abertos | topo do morro mais alto |
| rio-de-janeiro-2 | Rio de Janeiro | Pão de Açúcar | dois morros de pedra ligados por bondinho | na beira do mar |
| rio-de-janeiro-3 | Rio de Janeiro | Arcos da Lapa | aqueduto branco de duas fileiras de arcos | praça no Centro |
| rio-de-janeiro-4 | Rio de Janeiro | Igreja da Penha | igreja no alto de uma pedra, com escadaria | pedra no meio do bairro, na zona norte |
| rio-de-janeiro-5 | Rio de Janeiro | Castelo da Fiocruz | castelo mourisco de duas torres | morrinho ao lado da Avenida Brasil, na zona norte |
| madureira-1 | Madureira | Viaduto de Madureira | viaduto com baile e feira embaixo | sobre a linha do trem |
| bangu-1 | Bangu | Antiga Fábrica Bangu | fábrica de tijolo que virou shopping; no jogo, com letreiro genérico | centro do bairro, perto da estação de trem |
| nova-iguacu-1 | Nova Iguaçu | Serra do Vulcão | morro alto e verde com a rampa de voo livre | serra na beira da cidade |
| niteroi-1 | Niterói | Museu de Arte Contemporânea | prédio branco em forma de disco voador, com rampa vermelha | ponta de pedra em cima do mar |
| niteroi-2 | Niterói | Ponte Rio-Niterói | ponte comprida com o vão central mais alto | sobre a baía, ligando com o Rio |
| campos-1 | Campos | Catedral do Santíssimo Salvador | catedral de duas torres | Praça São Salvador, perto do rio Paraíba do Sul |
| volta-redonda-1 | Volta Redonda | Usina siderúrgica | altos-fornos e chaminés; no jogo, sem marca | no meio da cidade, beira do rio |

### Lote 4: São Paulo (25 pontos)

| Código | Cidade | Ponto | Como é | Onde fica |
|---|---|---|---|---|
| sao-paulo-1 | São Paulo | MASP | caixa de vidro suspensa por duas vigas vermelhas | Avenida Paulista |
| sao-paulo-2 | São Paulo | Ponte Estaiada | mastro em X com cabos amarelos | Marginal, sobre o rio |
| sao-paulo-3 | São Paulo | Catedral da Sé | igreja gótica de duas torres e cúpula verde | praça com palmeiras |
| santo-andre-1 | Santo André | Torre do relógio de Paranapiacaba | relógio inglês da vila ferroviária | ao lado da linha do trem, na serra |
| santo-andre-2 | Santo André | Paço Municipal | torre e prédios modernistas numa praça grande | centro cívico |
| sao-bernardo-1 | São Bernardo | Cidade da Criança | parque antigo com castelo e brinquedos | dentro da cidade |
| sao-caetano-1 | São Caetano | Matriz Velha | igreja antiga de tijolo, no bairro Fundação | praça, perto da linha do trem |
| osasco-1 | Osasco | Ponte Metálica (Viaduto Reinaldo de Oliveira) | viaduto de ferro antigo | sobre a linha do trem, no Centro |
| guarulhos-1 | Guarulhos | Aeroporto internacional | torre de controle, terminal e um pedaço de pista com avião; no jogo, sem marca | beira da cidade, ao lado da rodovia |
| guarulhos-2 | Guarulhos | Catedral de Nossa Senhora da Conceição | catedral da cidade | Praça Tereza Cristina, no Centro |
| santos-1 | Santos | Museu do Café | palácio com torre de relógio | Centro, perto do porto |
| santos-2 | Santos | Monte Serrat | bondinho subindo o morro, com a capela no topo | morro dentro da cidade |
| santos-3 | Santos | Escultura de Tomie Ohtake | fita de aço vermelha, com 15 metros de altura | aterro na praia do José Menino |
| campinas-1 | Campinas | Torre do Castelo | caixa d'água em torre art déco, com mirante | praça no alto do bairro |
| campinas-2 | Campinas | Estação Cultura | antiga estação de trem de tijolo, com torre | ao lado dos trilhos |
| campinas-3 | Campinas | Catedral Metropolitana | catedral com uma torre central | praça no Centro |
| braganca-paulista-1 | Bragança Paulista | Lago do Taboão | lago com pista em volta e bares | entrada da cidade |
| jundiai-1 | Jundiaí | Ponte Torta | arco de tijolo antigo sozinho | sobre o rio Guapeva |
| limeira-1 | Limeira | Gruta da Paz | gruta de pedra que parece um castelinho | Praça Toledo Barros |
| ribeirao-preto-1 | Ribeirão Preto | Theatro Pedro II | teatro com fachada clara e cúpula | praça no Centro |
| mirassol-1 | Mirassol | Igreja Matriz de São Pedro | igreja matriz (?) | praça central |
| novo-horizonte-1 | Novo Horizonte | Igreja Matriz de São José | igreja matriz | Praça Rio Branco |
| bauru-1 | Bauru | Anfiteatro do Parque Vitória Régia | palco redondo dentro do lago | parque em avenida |
| piracicaba-1 | Piracicaba | Engenho Central | galpões de tijolo da usina de açúcar | beira do rio Piracicaba |
| itu-1 | Itu | Orelhão gigante | orelhão de vários metros | Praça da Matriz |

### Lote 5: Sul (19 pontos)

| Código | Cidade | Ponto | Como é | Onde fica |
|---|---|---|---|---|
| curitiba-1 | Curitiba | Estufa do Jardim Botânico | estufa de vidro com três cúpulas | jardim em desenho francês |
| curitiba-2 | Curitiba | Ópera de Arame | teatro redondo de tubos de aço | lago dentro de uma pedreira |
| curitiba-3 | Curitiba | Museu Oscar Niemeyer | prédio em forma de olho | gramado |
| londrina-1 | Londrina | Museu Histórico (antiga estação) | estação de trem em estilo inglês | Centro |
| maringa-1 | Maringá | Catedral de Nossa Senhora da Glória | cone de concreto altíssimo | praça central |
| ponta-grossa-1 | Ponta Grossa | Taça de Vila Velha | pedra em forma de taça | campo na beira da estrada, fora da cidade |
| joinville-1 | Joinville | Pórtico e moinho | pórtico em estilo alemão com um moinho | entrada da cidade |
| balneario-camboriu-1 | Balneário Camboriú | Cristo Luz | estátua de 33 metros com luz na mão | topo do morro |
| florianopolis-1 | Florianópolis | Ponte Hercílio Luz | ponte pênsil de ferro | liga a ilha ao continente |
| florianopolis-2 | Florianópolis | Mercado Público | mercado amarelo com torres e vão no meio | Centro, perto do mar |
| florianopolis-3 | Florianópolis | Catedral Metropolitana | catedral branca no alto da praça | Praça XV |
| criciuma-1 | Criciúma | Catedral São José e Monumento ao Mineiro | igreja com a estátua do mineiro na praça (?) | praça central |
| chapeco-1 | Chapecó | O Desbravador | estátua de metal de um homem com machado | canteiro central, ao lado da catedral |
| erechim-1 | Erechim | Castelinho | casarão antigo com torre no meio | Praça da Bandeira |
| caxias-do-sul-1 | Caxias do Sul | Monumento ao Imigrante | casal de imigrantes e obelisco | beira da rodovia |
| porto-alegre-1 | Porto Alegre | Usina do Gasômetro | usina com chaminé bem alta | beira do Guaíba |
| porto-alegre-2 | Porto Alegre | O Laçador | estátua do gaúcho com o laço | entrada da cidade, perto do aeroporto |
| porto-alegre-3 | Porto Alegre | Mercado Público | mercado amarelo de dois andares | largo no Centro |
| pelotas-1 | Pelotas | Mercado Central | mercado com torre de ferro | Centro, perto da praça |

## Parte 3: pra sessão dos modelos

- Um modelo low poly por código, com o mesmo nome do código.
- A câmera do mapa é de cima e inclinada: capriche no telhado, no contorno e nas cores. Detalhe pequeno de fachada não aparece.
- O tamanho é reduzido como o dos estádios: por volta de metade do real. Morro, ponte e estátua gigante podem encolher mais, desde que continuem fáceis de reconhecer. O ponto tem de caber em 1 quarteirão (60 m), fora pontes, lagoas e morros.
- A coluna "Onde fica" manda no lugar do mapa: o que é de beira-mar vai pra beira-mar, o que é de praça ganha a praça em volta.
- Sem marca, nome de empresa ou retrato. As fotos e os zips ficam fora do repositório.
- A coluna "Como é" é uma descrição curta pra reconhecer o ponto. Se a foto mostrar diferente, vale a foto.
- Ordem: lote 1 primeiro, começando por Fortaleza e Sobral.

## Fontes conferidas (02/01/2027)

Conferi na internet os pontos das cidades menos conhecidas. Os cartões-postais famosos (Cristo Redentor, MASP, Elevador Lacerda e parecidos) entraram sem conferência.

- Sobral: [Diário do Nordeste](https://diariodonordeste.verdesmares.com.br/ceara/por-que-sobral-e-conhecida-como-estados-unidos-do-ceara-1.3783086)
- Salgueiro: [BMC News](https://bmcnews.com.br/ultimas-noticias/com-sua-torre-sineira-e-fachada-historica-a-catedral-de-santo-antonio-em-salgueiro-tornou-se-o-principal-marco-religioso-e-arquitetonico-da-cidade/)
- Caruaru: [Viagens e Caminhos](https://www.viagensecaminhos.com/caruaru/)
- Sousa: [Jornal da Paraíba](https://jornaldaparaiba.com.br/cotidiano/homem-cai-apos-subir-em-estatua-de-dinossauro-em-sousa-na-paraiba)
- Campina Grande: [Jornal da Paraíba](https://jornaldaparaiba.com.br/qualaboa/pontos-turisticos-campina-grande)
- Feira de Santana: [Jornal Grande Bahia](https://jornalgrandebahia.com.br/2025/07/igreja-senhor-dos-passos-preserva-estilo-gotico-e-historia-centenaria-em-feira-de-santana/)
- Imperatriz: [Viagens e Caminhos](https://www.viagensecaminhos.com/o-que-fazer-em-imperatriz-ma/)
- Chapecó: [NSC Total](https://www.nsctotal.com.br/cotidiano/o-segredo-na-base-da-maior-escultura-de-chapeco-que-quase-ninguem-conhece)
- Jundiaí: [Prefeitura](https://jundiai.sp.gov.br/noticias/2014/10/23/prefeitura-inicia-projeto-de-recuperacao-da-ponte-torta)
- Limeira: [Catraca Livre](https://catracalivre.com.br/viagem-livre/conheca-limeira-a-cidade-das-atracoes-historicas/)
- Joinville: [Prefeitura](https://www.joinville.sc.gov.br/wp-content/uploads/2021/11/Pontos-Turísticos-Imperdíveis-de-Joinville.pdf)
- Santos: [Quanto Custa Viajar](https://quantocustaviajar.com/blog/monte-serrat-bondinho-santos/)
- São Caetano: [Rádio Tupi](https://www.tupi.fm/entretenimento/fundada-por-28-familias-italianas-que-chegaram-em-1877-esta-vizinha-da-capital-paulista-ainda-guarda-a-igreja-erguida-pelos-colonos-e-um-palacete-de-1896/)
- Osasco: [MileHacker](https://www.milehacker.com/travel/brazil/sao-paulo/osasco/famous-landmarks-in-osasco-attractions-monuments-s/)
- Guarulhos: [GCatholic](https://gcatholic.org/churches/brazil/2818.htm)
- Bangu: [Diário do Rio](https://diariodorio.com/historia-da-fabrica-de-tecidos-bangu/)
- Nova Iguaçu: [QuintoAndar](https://www.quintoandar.com.br/guias/?p=485318)
