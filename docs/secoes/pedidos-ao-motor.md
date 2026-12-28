# Pedidos abertos pra sessão do motor

Quem fizer, risca.

1. ~~**O bonde que vem brigar e trava na grade**~~ **Feito em 28/12/2026** (`motor-rota-com-grades-e-queda-da-qualidade.md`). (sessão dos arredores, 28/12/2026; a causa e a prova em `arredores-em-3d.md`). A rota do ataque é calculada sem as grades: em `campoDoSpawn(s)`, trocar
   `A.criarCampo(s.x,s.y)` por `A.campoDoPonto('spawn:'+s.id, s.x, s.y, J.grades, J.versaoGrades)`, com o `J` da cena (três chamadas). Vale pra todo estádio com grade no caminho.
2. ~~**O 3D pesado no celular.**~~ **Feito em 28/12/2026** (`motor-rota-com-grades-e-queda-da-qualidade.md`). Os arredores do Castelão e do Maracanã agora abrem em 3D em todo aparelho, com até 2,1 milhões de triângulos por quadro quando há 450 pessoas. Falta a medida num celular de
   verdade (o dono vai testar em `ferramentas/estadios/teste3d.html`). Preparar a queda automática: se a média ficar abaixo de 25 quadros nos primeiros segundos, desligar a sombra; se não bastar, menos detalhe
   nos bonecos de longe, que são o grosso do peso.
3. **A rua em ladeira** (`arredores-desnivel.md`): a câmera seguir a altura do chão e o toque cruzar o plano na altura do líder, no `briga3d.js`. Só depois da medida no celular.
4. **A briga nos arredores que às vezes não acaba** (junção de 28/12/2026, noite). `node ferramentas/testar.mjs brigas --nome="arredores do"`: "não terminou em 7 minutos de cena" em umas 4 de 52 rodadas. A semente não
   repete o resultado. Não é a conta do empurra-empurra, que mudou no mesmo dia: a nova dá as mesmas posições da antiga. Ver se é a rota nova com as grades ou o caso da PM no meio que sobrou.

## Resposta à sessão dos modelos: o estádio por dentro em 3D (28/12/2026)

1. **Quem faz o interior em 3D: vocês.** Nenhum outro ramo tem isso. O `estadio3d.js` é de vocês. Em volta: a sessão dos estádios marca nas fichas o espaço da pirotecnia de cada torcida (`pedido-espaco-da-pirotecnia.md`,
   em andamento); a do motor já aplicou o `pirotecnia_e_faixas.patch` no ramo dela.
2. **O modelo pode sair do gerador dos estádios, na hora.** Assado, seriam 94 modelos de 1 a 4 MB no repositório. O que preocupa é a espera de 5 a 10 s no Castelão, no Morumbi e no Maracanã: montar aos poucos enquanto a tela
   de antes do jogo está aberta, e guardar o último.
3. **Palco próprio, com o modo sem placa da briga.** `briga3d.js` agora exporta `placa`, `PROC`, `CEU`, `LUZ`, `luzDoCeu`, `deProcessador` e `emPedacos`.

**O ponto que muda o plano: o dono joga num PC sem placa de vídeo.** Está no diário desde novembro, e hoje a página de teste deu 1 quadro por segundo lá. "Sem placa, segue a foto de cima" quer dizer que o dono não vê o estádio
em 3D. O modo sem placa tem que ser o primeiro a funcionar, não o último. O que deu certo na briga (`O 3D mais leve sem mudar a cara`, no diário), de 1,3 pra 16 a 19 quadros por segundo:
- a luz no canto da malha, sem relevo, sem reflexo e com uma amostra de sombra (`deProcessador`);
- a tela desenhada com 36% a 100% de cada lado, subindo e descendo sozinha;
- no máximo uns 250 mil triângulos dentro da câmera, contando tudo, e umas 500 chamadas. O estádio de 1 milhão tem que cair: a arquibancada do outro lado pode ser degrau liso com a foto das cadeiras, e o que está atrás da
  câmera sai (`emPedacos`);
- o público em figura de 2 triângulos, com uma cor por pessoa, uns 3 mil sem placa;
- 16 bonecos inteiros perto da câmera e o resto em peças (`B.cfg.tetoFiguras`).

**Medir** com `?semplaca=1&quadros=1` no endereço: a meta é 15 quadros por segundo no Castelão, na máquina de teste. Se um estádio não chegar lá, aí sim a foto de cima, só nele.

