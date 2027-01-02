## Pra sessão dos arredores: o quarteirão de verdade na cena de fora (28/12/2026)

**O pedido do dono:** "Todo o quarteirão do estádio é responsabilidade sua". Na cena de dentro já estava; na de fora dos realistas, o lado do estádio ainda é piso liso.

**Está pronto pra aplicar**: `git apply ferramentas/estadios/pedidos/quarteirao_na_cena_de_fora.patch`. Mexe só em `window.assarArredores`, na `bancada.html`, que é da sessão dos arredores; por isso vai como correção e não direto.

**O que entra na foto de fora dos realistas**
- Do quarteirão: o muro e a grade do terreno, as barracas, a revista, a polícia, os estacionamentos com carro de verdade.
- Do estádio: a fachada comparada com a rua, a beira do campo, o gramado novo, as cadeiras sem ruído, o Castelão e o Mineirão na forma nova.
- A espera das texturas, pra peça não sair preta.

O arredor padrão fica como está. A Vila Belmiro e o Presidente Vargas também, porque os quarteirões deles são da sessão dos arredores.

**Testado** só na foto, sem gravar no jogo: Arena MRV e Aflitos com a correção como está; Castelão e Couto Pereira numa versão de teste igual, sem tirar a sombra das cadeiras. As peças ficaram dentro do quarteirão, sem cair na rua.

**Falta conferir ao aplicar**
- **A máscara de andar não conhece as peças novas**: `pegadasDe(diaDeJogo(ficha, q, q.cores))`, de `dia_de_jogo.mjs`, dá o polígono de cada uma no chão. Sem isso o boneco atravessa a barraca; com isso, conferir o "caminho até o portão: todos".
- **O 3D da chegada** (`exportar3d`) monta a cena à parte e não foi mexido.
- As calçadas "provisórias" do lado do estádio no `.chao.json` podem sobrar onde a minha entra.
- Os outros 19 realistas não foram vistos.
