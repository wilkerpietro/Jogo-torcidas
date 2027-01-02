## Nilton Santos no padrão novo dos arredores: o passo 1, pelo satélite (28/12/2026)

**O pedido.** O Nilton Santos é um dos 21 de 16/11. O contorno segue o desenho da Vila Belmiro; o quarteirão, com as praças e o campo de apoio, é da sessão dos estádios. Continua só com briga do lado de fora, como o dono decidiu.

**Como ficou**
- **As quatro ruas do quarteirão**, lidas na faixa desenrolada: a das Oficinas (leste), a José dos Reis (norte), a Arquias Cordeiro com a faixa zebrada ao lado da estação (oeste) e a Doutor Padilha (sul).
- **As marcas do dono valem todas**, sem mover nenhuma.
- **O portão da praça do norte voltou pro lugar que o dono marcou**, na frente do prédio da entrada. Ele ia parar no estacionamento, a 75 m, porque o contorno automático do estádio levava junto o pórtico da praça (`solido` no ajuste).
- **O meio do campo** foi acertado (`meioDoCampo: [2.3, -14.1]`).
- **As praças** do oeste, do norte e do leste são um piso liso provisório.

**Casas inventadas.** O mapa tem poucos prédios em volta. Até as fotos da rua, 136 casas da primeira fileira são inventadas nos vãos (`lotesSo`).

**Conferido**: 0 falhas, "caminho até o portão: todos"; no jogo, 123 de 123 e 99 de 99 da casa e 12 de 13 da visitante. O teste pegou uma falha antes: a praça não encostava na calçada, e metade da segunda torcida ficava na rua.

**`fontes/ruas.py`** ganhou `faixa(eixo)`, a leitura em metros ao longo da rua. **`peso3d.js`** usa a biblioteca 3D do repositório.

**As fotos da rua (30/12/2026).** 73 panoramas de fevereiro e março de 2026. As duas ruas de casas viraram ficha (`fontes/estadio-nilton-santos/nil_casas.py`, 69 peças):
- **A José dos Reis, lado norte**: a casa verde de platibanda em arco, o bar de testa vermelha, as geminadas de pedra pichadas, o sobrado azul, a ferragem amarela, a loja preta, o casarão abandonado de cornija, a casa de portas azuis, a lanchonete amarela e verde, os muros grafitados e o casarão branco antigo da esquina.
- **A Rua das Oficinas, lado leste**: a casa grafitada, a portaria e o muro branco dos condomínios com a cerca viva, três torres de quinze andares, a amendoeira, o sobrado de lojinha, o boteco rosa, a sobreloja de chapa e a fila de casas até os portões turquesa.
- Eram inventadas. O formato das ruas não mudou, e as fichas servem também pro formato único.
- Letreiro sai genérico. O grafite é desenho nosso: rosto, letra e escudo de mural não foram copiados.
- Novo em `casas/regua.py`: `fora_do_mapa` tira o prédio do mapa que cai em cima de uma casa medida. Sem isso, sete apareciam na frente.

**O terreno é quase plano**: 1 m de diferença nas duas ruas.

**Conferido (30/12)**: a assada, 0 falha, caminho até o portão; de cima e em 3D, todo mundo da casa entra (122 e 85 a 94) e a visitante também, menos a segurada de propósito; 20 vistas contra as fotos, uma rodada, e oito refeitas depois do conserto.

**Falta**: a Doutor Padilha (sul) e as bocas das ruas. As torres são da planta do mapa, com altura estimada em quinze andares.
