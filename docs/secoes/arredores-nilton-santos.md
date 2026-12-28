## Nilton Santos no padrão novo dos arredores: o passo 1, pelo satélite (28/12/2026)

**O pedido.** O Nilton Santos é um dos 21 de 16/11. O contorno segue o desenho da Vila Belmiro; o quarteirão, com as praças e o campo de apoio, é da sessão dos estádios. Continua só com briga do lado de fora, como o dono decidiu.

**Como ficou**
- **As quatro ruas do quarteirão**, lidas na faixa desenrolada: a das Oficinas (leste), a José dos Reis (norte), a Arquias Cordeiro com a faixa zebrada ao lado da estação (oeste) e a Doutor Padilha (sul).
- **As marcas do dono valem todas**, sem mover nenhuma.
- **O portão da praça do norte voltou pro lugar que o dono marcou**, na frente do prédio da entrada. Ele ia parar no estacionamento, a 75 m, porque o contorno automático do estádio levava junto o pórtico da praça (`solido` no ajuste).
- **O meio do campo** foi acertado (`meioDoCampo: [2.3, -14.1]`).
- **As praças** do oeste, do norte e do leste são um piso liso provisório.

**Casas inventadas.** O mapa tem poucos prédios em volta. Até as fotos da rua, 136 casas da primeira fileira são inventadas nos vãos (`lotesSo`).

**Conferido**: 0 falhas, "caminho até o portão: todos"; no jogo, 123 de 123 e 99 de 99 da casa e 12 de 13 da visitante. O teste pegou uma falha antes: a praça não encostava na calçada, e metade da segunda torcida ficava na rua. **Falta**: as fotos da rua.

**`fontes/ruas.py`** ganhou `faixa(eixo)`, a leitura em metros ao longo da rua. **`peso3d.js`** usa a biblioteca 3D do repositório.
