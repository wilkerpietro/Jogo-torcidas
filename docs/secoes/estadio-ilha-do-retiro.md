## Ilha do Retiro pelas fotos e pelo satélite de perto (25/12/2026)

**O pedido.** O 21º da lista dos 31 estádios das fotos do dono. A ficha saiu de dentro do `fichas.mjs` e virou `fichas/estadio-ilha-do-retiro.mjs`.

**Como foi medido.** Satélite de 8 px/m, lado por lado, com grade de 5 m. O meio do campo de verdade fica 2,8 m pra baixo e 0,4 m pra esquerda do ponto
do mapa, e a ficha é centrada nele.

**O que mudou.**
- Cada lado tem o contorno, as escadas, as bocas e as valas pro gramado medidos: a Sede e a visitante com 26 m de fundura e as listras na largura certa,
  as duas curvas baixas (a da direita toda preta) e a descoberta com o pedaço fundo de u -43 a 44,5.
- A coberta: o andar de baixo vermelho, a mureta preta com a frase, o S P O R T de cadeiras com uma letra por bloco, os dois andares de camarotes com a
  cabine amarela, e a laje de concreto com as vigas nos lugares do satélite, a testeira vermelha e os refletores.
- O canto da visitante ganhou a telha clara pendurada nas sete treliças brancas, que não existia.
- O tapete rubro-negro atrás do gol da Sede, o piso verde em volta do campo e a grama no recorte certo.
- A fachada: os pisos de concreto com pilares na coberta, o muro cinza com a faixa vermelha na descoberta e as listras na visitante.
- As escadas são amarelas por inteiro (`corEspelhoEscada`, chave nova e opcional do gerador).

**Fotos.** As externas 2, 3 e 5 têm o quadriculado antigo: serviram pra estrutura. A interna 2 não abriu. A pintura segue o satélite, a interna 3 e a
externa 6. Os patrocínios não entram.

**Conferido.** Assado sem alerta, teste das cenas com 0 falha. Mangueirão e Maracanã, assados com o gerador de antes e o de agora, saíram iguais.

**O que falta.** As alturas são estimadas. Pilares das letras: a posição de cada bloco do S P O R T foi centrada no campo (a laje tapa no satélite).
A fachada foi feita sem o Street View. Os escudos do gramado saem simplificados.

**Pedido à sessão dos arredores.** No `ajusteArredores` da Ilha, pôr `meioDoCampo: [-0.4, 2.8]` (como nos Aflitos) e regravar a cena de fora.
