## A Vila Belmiro mais leve sem placa de vídeo (29/12/2026)

**O pedido.** Da sessão principal: a Vila era a chegada mais longe da meta de 15 quadros por segundo no computador sem placa. Só nesse modo, e sem mudar a cara dela de perto.

**O que mudou** (`cenario3d/js/rua_junta3d.js`, vale pra toda chegada):
- **O triângulo fino sai de longe.** Filete de telha e lado de barra, a partir da distância em que têm menos de meio ponto na tela (4 cm a 40 m, 8 cm a 75, 12 cm a 110, 20 cm a 150). Só custavam e tremiam.
- **A peça miúda ganhou dois degraus**: 12 cm some a 25 m e 30 cm a 45.
- **Blocos de 12 m no lugar de 24**: a lista acompanha melhor o que a câmera vê, e o que está na frente poupa mais o que está atrás.

**Medido** (desenho do quadro com uns 400 na rua, mesma câmera, contra a rua de antes, `?rua=solta`): Vila 102 → 67 ms (na entrega anterior, 73); Serrinha 75 → 51 (57); Castelão 71 → 55 (sem ganho novo). Na Vila, de 157 mil triângulos da rua à vista pra 106 mil.

Quadros por segundo na Vila, nesta máquina: 13 com a nitidez travada em 55% (na entrega anterior 10, na rua antiga 8) e 17 a 18 com ela solta (antes 13 a 16). Na máquina da sessão principal os números são outros, e lá falta medir.

**A cara não mudou**: quatro câmeras em cada um dos três, diferença média de até 0,6 tom em 255.

**Conferido**: `pacote`, `cenas` e `brigas`, 20 de 20; a chegada jogada em 3D no Castelão, na Vila, na Serrinha e no Mineirão, com todo mundo entrando.

**O que falta.** A rua da Vila já é menos da metade do quadro. O que sobra é a gente, com uns 30 ms, e a imagem lisa (esticador), com uns 12: daqui pra frente o ganho maior está neles, que são do motor.

**Um erro meu na entrega anterior.** O módulo novo foi gravado por cima do `rua3d.js` da rua livre, que já existia. A sessão principal pegou antes de publicar, devolveu o antigo e mudou o meu pra `rua_junta3d.js`.
