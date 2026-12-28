# O que está solto na sessão dos estádios (28/12/2026)

Levantado às 22:05 UTC, relendo a conversa inteira com o dono.

## 1. Pedido do dono que não terminou

- "Todo o quarteirão do estádio é responsabilidade sua": feito nas cenas de dentro. **Falta na cena de fora dos 23 arredores realistas**, onde o piso ali é liso ou é a calçada provisória dos arredores (Castelão, Maracanã, Mineirão, Beira-Rio e Brinco de Ouro). Os contornos estão em `quarteiroes.mjs`; no Maracanã e no Mineirão valem as ruas do `.chao.json`.
- "Dialogue com a sessão que tá fazendo os demais modelos [...] pra puxar logo o cardápio novo de artefatos pra você ir aplicando nas frentes das fachadas": em parte. Não entraram ambulância, micro-ônibus, ônibus do choque, viatura hatch, guichê, placas de portão, toldo e marquise; nem, por dentro, placar eletrônico, torres de luz, divisória de setor e rede.
- O assento sem encosto: pronto, sem estádio (ver a pergunta 1).

## 2. Pergunta ao dono sem resposta

1. Em qual estádio você viu a cadeira de arquibancada sem encosto? Nas fotos de dentro que tenho, de 12 estádios, nenhum usa.
2. Nos estádios em que o próprio degrau é pintado e não tem cadeira (Lacerdão, Rei Pelé, Junco e outros), a pintura fica, ou o degrau também vira concreto? Hoje ela ficou.
3. No Zama Maciel, da URT, onde fica a torcida visitante? Hoje a primeira fica atrás do gol da esquerda e a segunda na ponta da arquibancada de cima, por escolha minha.

## 3. Pronto e não ligado no jogo

- No ramo `claude/torcidas-estadios` (1b7ea089), esperando a junção: o espaço da pirotecnia, o Castelão liso, as cadeiras sem ruído, o Mineirão e a linha das faixas de quatro estádios. As 102 imagens de dentro mudaram.
- `cadeiras: 'baixo'` (o assento sem encosto): nenhuma ficha usa.
- `corrimaos: true` (o corrimão das escadas): a chave existe; a foto de cima quase não o mostra.
- Só na máquina: as ferramentas de comparar com o satélite e com a foto da rua. São de uso interno e não vão pro repositório, porque mexem com as imagens.

## 4. Quem espera quem

**Espero:**
- **Arredores**: regravar as cenas de fora. Além das nove da lista, agora também o Castelão, o Mineirão, o Zama Maciel, a Vila Belmiro, o Couto Pereira, o Allianz Parque e Joinville. A `assarArredores` precisa chamar `texturasProntas(scene)`, senão a primeira cena de cada lote pode sair com peça preta.
- **Modelos**: mostrar o tapete da pirotecnia no estádio por dentro em 3D (`espaco-da-pirotecnia.md`).
- **Principal**: juntar 1b7ea089.

**Esperam de mim:**
- **Arredores**: o quarteirão dentro dos 23 realistas. (A Arena MRV e o Mineirão foram respondidos: ver o fim deste arquivo.)
- **Principal**: as peças de porta e de dentro do estádio que ninguém usa.

## 5. Defeito conhecido, provisório ou estimado

- **Fotos que faltam.** Nabi Abi Chedid (o satélite mostra o campo em obra). A frente do Morumbi, do Mineirão, do Nilton Santos e do Maracanã (as da rua são de 2011 a 2014), da Neo Química Arena e do Beira-Rio (quase não aparece). A frente da Arena Pantanal: não há foto da rua.
- **Fachada sem comparar com a rua**, estimada em parte: Almeidão, Amigão, Arena das Dunas, Colina, Souza, Frasqueirão, Godofredo Cruz e Zinho de Oliveira.
- **Entradas por leitura minha** em 56 estádios: a tabela do `feito-estadios.md` diz quais.
- **Corte do gramado chutado** em sete: Joinville, Joaquim Portugal, Nabi Abi Chedid, Baixada, Mangueirão, Vila Capanema e Godofredo Cruz.
- **Lado dos bancos de reserva chutado** em onze. O dono: "deixe como está".
- **Bonde perto da beira do lance**: Ulrico Mursa (1,0 m) e Presidente Vargas (0,9 m). O teste passa.
- **Chão em duas partes**: Vila Belmiro e Castelão, como nas fotos. No Castelão com o Ceará em casa, um posto da PM nasce no lance de cima dos camarotes, separado do resto.
- **Vila Belmiro**: duas das três visitantes acendem uma atrás da outra; lado a lado não cabem.
- **As alturas** dos lances e das fachadas são estimadas pelas fotos na maioria.
- **O que `quarteiroes.py` apaga se for rodado de novo**: a guia corrigida do Lacerdão, os quarteirões do Bezerrão e do Serejão, e a guia vazia do Bernardo Rubinger.

## 6. O próximo passo

1. O quarteirão na cena de fora dos realistas, começando pelo Castelão, combinado com a sessão dos arredores.
2. As peças de porta e de dentro do estádio que ninguém usa, onde a foto mostrar que existem.

## Respostas à sessão dos arredores (medidas em metros do meio do campo, no quadro da ficha)

**Arena MRV, portão 2 (sudeste).** Pelas fotos da rua de julho de 2024 e pelo satélite, ali **não há escada nem portão**: é um gramado no nível da rua, fechado por grade contínua. Na Margarida Assis Fonseca a grade é de chapa
preta fechada, com uns 2 m, e a tela em cima; na Evangelina Prates é só a tela. A faixa de pedestres da esquina fica em (150; -102) e (145; -124). A marca do dono, (121,4; -97,7), cai no meio do gramado.
Sugestão: tirar a escada e pôr um portão na grade, na quina (143; -112), com um caminho de concreto de 5 m de largura até o deque do estádio, em (104; -92). O portão e o caminho são invenção, pra marca do dono valer.

**Mineirão, a passarela pro Mineirinho** (pelo satélite; as alturas não foram medidas):
- Ela não sai da esplanada direto. Duas rampas de uns 11 m de largura correm por fora da beira da esplanada, uma de cada lado, e se juntam num largo na ponta do oeste: (-3; 185), (15; 197), (36; 195), (30; 178).
- Do largo sai a passarela, com 12 a 15 m de largura. A beira de fora: (15; 197), (78; 230), (100; 232), (238; 232), (250; 226), (287; 155). A de dentro: (36; 195), (83; 219), (100; 217), (236; 214), (241; 212), (272; 150).
- Cruza a Abrahão Caram entre u 195 e u 240 e desce ao lado do Mineirinho até (280; 150). Tem mureta dos dois lados e postes no meio, um a cada 14 m mais ou menos.
- Na cena de fora, com a esplanada encolhida, vale a forma: o largo na quina e a dobra depois da avenida.
