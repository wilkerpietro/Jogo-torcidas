# O que está solto na sessão dos demais modelos (28/12/2026, 21:20 UTC)

Levantamento pedido pela sessão principal. A conversa foi relida desde 25/12, e o que dava pra conferir no código foi conferido.

## 1. Pedido do dono que não terminou ou ficou pela metade

- **"o jogo vai ser no 3d, refaça a visão"**: feito (`cenario3d/js/estadio3d.js`, 132b505b), mas **não serve ainda pro PC do dono**, que não tem placa de vídeo: do jeito que está, lá segue a foto de cima. Ver 5 e 6.
- **"Quero adicionar esse nível de pirotecnia no jogo"**: feito (`pirotecnia3d.js`) e já ligado no ramo do motor (412f5103), ainda não no ramo do jogo. No PC sem placa, sem medida.
- **"deixe a pirotecnia mais próxima à arquibancada"**: feito nas duas vistas, no meu ramo. O motor trouxe o meu ramo **antes** disso (d6c39a91): precisa trazer de novo.
- **"mande cada estádio dedicar um espaço pra pirotecnia pra cada escalão e visitante"**: pedido escrito e conferidor pronto; as fichas são da sessão dos estádios. A distância mudou depois: de 1 a 6 m da faixa, não mais de 3 a 14.
- **"Avise a sessão principal que todas as cenas terão cavaletes e grades"**: feito nas cenas de rua, praça, bairro, praia e metrô. Nos arredores é da sessão deles. A mensagem direta nunca saiu daqui: o dono colou.
- **"coloque o assento sem encosto"**: a peça existe (`assento_baixo` e `_leve`), mas nenhum estádio usa.
- **"Veja esses modelos pra olhar se consegue extrair"** (as quatro imagens de outro projeto): de imagem não dá pra extrair modelo, e isso foi dito. No lugar, três etapas nossas, sem copiar nada ("Pode ir fazendo na
  ordem"): acabamento gasto, fundo da praia e oito peças. As três prontas (b28dcefd, d0c9efdf). Do que as imagens tinham, ficou sem fazer: **interior de loja e oficina com a porta que abre, gente sentada**.
- **Da missão de 25/12**: as cenas do ramo `claude/luta-dinamica` (bar, subsede, sede, tretas, emboscadas, lojas do assalto) não receberam nenhuma peça nova. Esperam a junção daquele ramo.

## 2. Pergunta ao dono sem resposta

- **Os preços da pirotecnia estão bons?** São escolha minha: *Fumaça colorida*, R$ 5.000 e +5% de Fator Torcida; *Show de fogos*, R$ 15.000 e +9%. A fumaça simples na entrada e no gol é de graça pra toda torcida com 15 ou mais.
- **As quatro imagens de mobiliário e praia ("RWT · mobiliário aprovado") são de um projeto seu?** Se forem e você tiver os arquivos dos modelos (.blend, .glb ou .fbx), dá pra usar direto, em vez de refazer.
- **Em que estádios vai o assento sem encosto da foto que você mandou?** (a sessão dos estádios faz a mesma pergunta)
- A pergunta da câmera de dentro do campo foi respondida: ela existe agora.

## 3. Pronto mas não ligado no jogo

- **O estádio por dentro em 3D**: `cenario3d/js/estadio3d.js`. O pedido `estadio_por_dentro_3d.patch` **não aplica mais** depois da última junção (o `jogo2d.js` mudou em volta). É uma importação só; refaço junto com o modo sem placa.
- **A pirotecnia e as faixas emendadas**: no ramo do motor, não no do jogo.
- **Umas 47 das 281 peças que nenhuma cena usa** (busca pelo nome, fora da oficina):
  - veículos: `van`, `micro`, `caminhao`, `choque_onibus`, `viatura_hatch`;
  - estádio: `placar_eletronico`, `placa_arquibancada`, `placa_bilheteria`, `placa_entrada`, `placa_saida`, `placa_imprensa`, `placa_socios`, `placa_portao_1` a `8`, `torre_luz`, `torre_concreto`, `torre_trelica`, `cobertura_banco`,
    `divisoria_setor`, `corrimao`, `rede_protecao`, `quebra_onda`, `alambrado_barra`;
  - cadeiras: `assento_baixo`, `cadeira_recolhivel_fechada` e as versões de perto (as `_leve` da concha e da recolhível estão em uso);
  - fachada e calçada: `toldo_lona`, `marquise_telha`, `braco_luz`, `mesa_bistro`, `bicicletario_baixo`, `arvore_gola`, `arvore_ripas`, `bambus`, `moita_florida`;
  - praia e torcida: `chuveirao`, `posto_salva` (trocado pelo de alvenaria), `sinalizador`, `bandeira_estampa`.
- **`grade_janela`** existe e aparece no código, mas nenhuma cena assada tem.
- **Pedidos velhos** em `ferramentas/modelos/pedidos/`: `viatura_na_briga.patch` e `cenas_com_variante.patch` já foram incorporados e podem ser apagados.
- Só no rascunho: vídeo da pirotecnia e fotos de conferência. Nada que falte guardar. Nenhum arquivo por enviar.

## 4. O que espera outra sessão

- **Motor**: trazer de novo o meu ramo (a pirotecnia encostada na arquibancada veio depois de d6c39a91); a hora do jogo na cena assistida, pra abrir de noite; instrumento e bandeira de bambu das peças na mão dos bonecos.
- **Estádios**: o espaço da pirotecnia nas fichas, com a distância nova; o assento sem encosto; as placas e o placar da lista acima.
- **Arredores**: ambulantes, van, micro-ônibus, base móvel e cavalaria na porta do estádio (parte já entrou com o dia de jogo da sessão dos estádios).
- **Principal**: juntar o ramo do motor; dizer se o jogo publicado leva `ferramentas/estadios/`, que o estádio em 3D importa.
- **O que esperam de mim**: o modo sem placa do estádio por dentro (principal); variações do desenho das falhas do gramado (estádios, sem pressa).

## 5. Defeito conhecido, provisório ou estimado

- **Estádio por dentro** (ainda fora do jogo): sem modo sem placa; de 0,8 a 3 milhões de triângulos por quadro, contra a meta de 250 mil; espera de 5 a 10 s no Castelão, no Morumbi e no Maracanã; gramado vazio; sempre de dia; público de
  tamanho fixo, sem ligação com o público previsto; mosaico, bandeirão, trapos e papel picado não aparecem; a briga na arquibancada continua vista de cima.
- **Peso das cenas de rua**: 100 MB nas 52 (eram 83), uns 2 MB cada. O acabamento gasto quase não se vê na distância da câmera da briga.
- **Nada do que fiz foi medido em celular nem no PC do dono.** Só nesta máquina, sem placa.
- Números escolhidos por mim: os preços acima, 15 pessoas pra acender fumaça, 74% de lugares cheios.
- `modelos-inventario.md` está velho em cinco linhas: viatura (o motor já ligou), ambulante, gradil e choque (entraram em parte nos arredores), praia e metrô (já no sorteio).

## 6. O próximo passo

1. **O modo sem placa do estádio por dentro**, primeiro de tudo, com o que a briga já usa (`deProcessador`, `emPedacos`): público em figura de 2 triângulos, a arquibancada do outro lado em degrau liso, 16 bonecos inteiros. Meta: 15 quadros
   por segundo no Castelão com `?semplaca=1&quadros=1`.
2. Montar o estádio enquanto a tela de antes do jogo está aberta.
3. Refazer o pedido de uma linha pro motor.
4. Depois: a noite, o público previsto e as festas em 3D dentro do estádio.
