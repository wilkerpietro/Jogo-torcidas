# Pedidos abertos pra sessão do motor

Quem fizer, risca.

1. ~~**O bonde que vem brigar e trava na grade**~~ **Feito em 28/12/2026** (`motor-rota-com-grades-e-queda-da-qualidade.md`). (sessão dos arredores, 28/12/2026; a causa e a prova em `arredores-em-3d.md`). A rota do ataque é calculada sem as grades: em `campoDoSpawn(s)`, trocar
   `A.criarCampo(s.x,s.y)` por `A.campoDoPonto('spawn:'+s.id, s.x, s.y, J.grades, J.versaoGrades)`, com o `J` da cena (três chamadas). Vale pra todo estádio com grade no caminho.
2. ~~**O 3D pesado no celular.**~~ **Feito em 28/12/2026** (`motor-rota-com-grades-e-queda-da-qualidade.md`). Os arredores do Castelão e do Maracanã agora abrem em 3D em todo aparelho, com até 2,1 milhões de triângulos por quadro quando há 450 pessoas. Falta a medida num celular de
   verdade (o dono vai testar em `ferramentas/estadios/teste3d.html`). Preparar a queda automática: se a média ficar abaixo de 25 quadros nos primeiros segundos, desligar a sombra; se não bastar, menos detalhe
   nos bonecos de longe, que são o grosso do peso.
3. **A rua em ladeira** (`arredores-desnivel.md`): a câmera seguir a altura do chão e o toque cruzar o plano na altura do líder, no `briga3d.js`. Só depois da medida no celular.
