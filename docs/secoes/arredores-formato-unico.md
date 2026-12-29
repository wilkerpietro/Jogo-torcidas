## O formato único dos arredores: o Castelão como piloto (29/12/2026)

**O pedido.** O dono, sobre compactar o Castelão: "to com vontade é de remodelar o formato de todas as ruas pra ficar padrão mas aproveitando as casas que o jogo mostra pra gerar uma identificação com o jogador". A referência é a de 25/12: "Deixe o mapa da vila Belmiro assim com essa calda oeste sendo o ponto de spawn do visitante, pra você ter uma ideia de como é o padrão que eu quero pros demais".

**Só o Castelão mudou.** Os outros 22 continuam com o mapa deles até o dono ver. O mapa de antes do Castelão está guardado: tirar a linha dele de `UNICOS` (`arredores_unico.mjs`) e regravar traz tudo de volta; o modelo 3D antigo está no histórico do ramo.

**A planta-base** (`ferramentas/estadios/arredores_unico.mjs`), medida na Vila Belmiro:
- quatro ruas de 11 m em volta do quarteirão do estádio, com calçada de 3,8 m e a primeira fileira de casas;
- a **cauda** no noroeste, com 112 m, de onde vem a visitante;
- cinco bocas: norte, nordeste, leste, sul e sudoeste;
- do estádio entram só o contorno e os portões, que ficam no mesmo rumo (o setor da arquibancada não muda).

**As casas de verdade** vão em blocos inteiros, na ordem e do lado do estádio que têm na vida real (`blocos`). As fichas não mudam: o bloco gira, desliza até caber, e a peça que cairia na rua fica de fora.
- **Leste, a Paulino Rocha**: a lanchonete, o muro do espetinho, o depósito das placas solares, a loja verde, o posto, o restaurante, a pizzaria, a loja bege, o armazém de arco e o muro dos outdoors.
- **Norte**: o muro de painéis pintados. **Sul**: os três sobrados da Pedro Sampaio.
- **Não couberam**: o muro escuro com o abrigo de ônibus, o ginásio do CFO (100 m de frente), a rotatória e o túnel.
- Uma segunda fileira simples, fora do limite, fecha o fundo: atrás do posto o bairro acabava no nada.
- O lote que sobra leva a casa inventada do arredor padrão. As ruas têm os nomes de verdade.

**O que se ganhou**
- **Da casa até a visitante**: 306 m, contra 570 antes (a Vila tem 308).
- **Ninguém fica na rua quando a cena fecha**, com o Fortaleza em casa: entram todos, de cima e em 3D.
- **O modelo 3D** ficou com 2,7 MB, contra 4,2.

**Quem sai de onde.** Fortaleza em casa: a TUF do norte, a JGT do nordeste, a visitante da cauda. Ceará em casa: os portões trocam de lado, então a Cearamor vem do sudoeste, a visitante do sul, e a MOFI e a Aliança da cauda.

**Conferido**: as quatro cenas gravadas com 0 falha e caminho até o portão em todas; os testes gerais (670 pessoas na chegada, brigas, regras, páginas do pacote e o piso em 3D), 18 de 18. Jogado de cima e em 3D:
- Fortaleza em casa: entraram 151 de 151 da TUF, 69 de 69 da JGT e 31 de 32 da visitante (a que falta o teste segura de propósito);
- Ceará em casa: 148 de 152 da Cearamor, 60 de 60 da MOFI, 18 de 18 da Aliança e 24 de 36 da visitante (ver abaixo).
- Sem placa de vídeo: 17 a 19 quadros por segundo, 6 s pra abrir. Montado na hora dava 14 a 15 e 13 s, por causa dos pilares de treliça; por isso o modelo continua gravado

**Pro motor**: com o Ceará em casa, a visitante e a Cearamor saem a uns 160 m uma da outra. Em cinco das seis vezes em 3D, parte da visitante recuou e ficou vadiando em volta do estádio (é a regra do rival que recua), e não entrou antes de a cena fechar. O caminho está livre.

**Pra levar aos outros 22**: cada estádio precisa só da lista de blocos (a linha das casas, de onde a onde, e o lado) e de quem sai de qual boca. Os que ainda não têm as casas das fotos ficam com as inventadas até ter.
