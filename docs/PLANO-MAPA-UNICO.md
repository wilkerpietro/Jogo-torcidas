# O plano do mapa único

Gravado em 02/01/2027. O dono: "pode gravar o plano mas não revisei as dinamicas". Então **o mapa, as regras e as metas estão fixos; a lista de dinâmicas está em revisão** e só vale depois que o dono aprovar.

O jogo que está no ar não muda até a meta 5.

## A ideia
Um mapa só do Brasil, em 3D, visto de cima e inclinado (o jeito do GTA 1 e 2), com todas as cidades. A rotina acontece no mapa, o celular avisa e o jogador dirige de uma cidade pra outra. As torcidas da IA fazem de verdade tudo o que a do jogador faz: cada membro está num lugar só, e quem viajou não defende a sede. O motor da briga continua o mesmo. As casas são as nossas, modeladas e detalhadas.

## Como não refazer
- Etapa aprovada pelo dono fica fechada.
- Ideia nova entra na lista, pra etapa seguinte.
- Tudo roda numa página separada até a temporada completa funcionar.

## O mapa (fixo)
- 72 cidades, 139 torcidas, 97 estádios. Quarteirão de 60 m, já com a rua.
- Níveis: 5 = 11×11 (São Paulo e Rio), 4 = 9×9 (Fortaleza, Recife, Belo Horizonte, Salvador), 3 = 6×6, 2 = 5×5, 1 = 3×3. A lista por cidade está em `ferramentas/mapa_brasil/mapa.json`.
- Estádio fora da grade nos níveis 1 a 3. Os estádios da mesma cidade ficam longe um do outro.
- Sedes de torcidas rivais em lados opostos da cidade (`plantas.json`).
- A rua da borda da cidade tem casa dos dois lados.
- Na cidade 3×3, a rodovia passa ao lado, paralela à avenida, e o ponto turístico fica nessa avenida. Ponto turístico é sempre urbano (`docs/PONTOS-TURISTICOS.md`).
- Coladas: ABC, Osasco e Guarulhos em São Paulo; Madureira, Bangu e Mesquita no Rio. Niterói fica do outro lado da ponte.

## A estrada (fixo)
- **Vazia quase sempre:** 53 paradas no Brasil todo, com uns 600 m ou mais entre duas (`paradas.json`).
- **Rotatória** em todo encontro de estradas: 19.
- **Cerca dos dois lados, sempre**, a 12 m do eixo. Recua em volta de cada parada, acompanha a rotatória, encosta na mureta da ponte e, no trilho, vira um fosso com grade. Numa briga ninguém se espalha pelo mato.
- **Dá pra assaltar:** a conveniência do posto, a borracharia, a churrascaria e o hotel. **Dá pra revirar:** a casa abandonada.
- **Polícia rodoviária:** tem chance de mandar parar e revistar. Bomba e pedra são apreendidas.
- **Pedágio:** cobra na hora que passa.
- **Obra, trem e balsa:** a caravana para e espera.
- **Acidente ou obra pode fechar a estrada:** o celular avisa, o mapa mostra a estrada interditada e o desvio. Das 78 estradas, 61 têm outro caminho e podem fechar de vez. As outras 17 são o único caminho, e nelas vira "pare e siga": passa um lado de cada vez.

### O assalto
O jogador entra de verdade: o telhado some e as paredes da frente abaixam.
1. **Apontar** pra atendente. Ela levanta as mãos e o medo sobe. Ameaçar acelera, mas faz barulho.
2. Com medo, ela mesma **enche a sacola**. Se você para de apontar, ela para; a corajosa aperta o alarme.
3. Ela costuma dizer o **código do cofre**, que fica na sala de trás. Sem o código, o cofre demora bem mais.
4. **A gravação das câmeras** fica na sala de trás. Quem não leva sai reconhecido.
5. **Fuga:** ela liga pra polícia assim que você sai. Reconhecido, sobe mais um nível de procurado; se a PM te viu, mais um. A parada fica fechada por 3 dias.

As torcidas da IA podem fazer o mesmo.

## As metas (fixo)
1. **Fortaleza inteira (9×9):** andar, dirigir, entrar na sede e no estádio, brigar na rua. O primeiro teste é desenhar só o que está perto do jogador, pra rodar no PC sem placa de vídeo.
2. **Cidade viva:** as 7 torcidas agindo sozinhas, e o celular avisando.
3. **Estrada:** Fortaleza → Iguatu → Juazeiro, com parada, assalto, ataque no caminho e a sede exposta.
4. **Brasil:** as 72 cidades.
5. **Temporada completa:** só aqui o mapa substitui o jogo atual.

## As dinâmicas (EM REVISÃO pelo dono)
Valem pro jogador e pra IA. ✔ = a regra já existe no jogo e falta levar pro mapa. ★ = pedida pelo dono em 02/01.

**Na rua**
1. Membros uniformizados circulam; rivais que se cruzam encaram, provocam ou correm.
2. Recrutar na praça e na porta do estádio ✔
3. Pixar e tomar bairro ✔
4. Atacar o bar rival ✔
5. Atacar a sede rival ✔
6. Assaltar ✔ e fugir dirigindo.
7. Nível de procurado: a PM persegue até você despistar.
8. Olheiro ✔ parado na esquina do rival, podendo ser pego.
9. Entrar em bairro rival com a camisa chama atenção.
10. Carro, moto e ônibus quebram e vão pra oficina.

**Na sede**

11. Sede exposta: quem viajou não defende, e você escolhe quem fica.
12. Treino no terreno ✔
13. Festa que enche a sede ✔ e vira alvo.
14. Reunião da diretoria ✔
15. Bar e loja com movimento de verdade ✔
16. Ferido vai pro hospital, e o rival pode esperar na porta.
17. Preso sai da delegacia com fiança ✔, e alguém vai buscar.
18. Subsede de fora funcionando na sua cidade ✔

**Dia de jogo**

19. O bonde se concentra e atravessa a cidade a pé, de ônibus ou metrô.
20. O ônibus visitante entra pela estrada, e dá pra seguir.
21. A PM escolta os visitantes, e dá pra furar.
22. Receber e escoltar aliado ✔
23. Atacar em jogo que não é do seu clube ✔
24. Festa, faixa e bateria na arquibancada ✔
25. Invadir o setor rival ✔
26. Na saída, o resultado muda o clima das ruas.
27. Faixa tomada é carregada até a sede, e dá pra recuperar no caminho.
28. Título vira carreata.

**Na estrada**

29. Caravanas se cruzam e decidem se param; a cerca segura a briga na pista.
30. Parada no posto ✔ pra abastecer.
31. Emboscada no caminho ✔
32. Escolha de rota: Fortaleza a Recife dá 1,8 min pelo litoral e 2 pelo sertão.
33. Polícia rodoviária para e revista; bomba e pedra são apreendidas ★
34. Pneu furado deixa o bonde parado até a borracharia.
35. Comboio com torcida aliada.
36. Cidade com subsede sua é mais segura ✔
37. Assaltar posto, borracharia, churrascaria e hotel, entrando e rendendo a atendente ★
38. Revirar a casa abandonada: dinheiro, pedra e rojão, e esconder o bonde ★
39. Pedágio cobra na passagem ★
40. Obra, trem e balsa param a caravana, e quem está na fila se encontra ★
41. Acidente ou obra interdita a estrada, com aviso no mapa e desvio ★

**No celular**

42. "Estão atacando nosso bar": o ponto aparece no mapa e você decide se vai.
43. Aliado pede socorro na hora da briga.
44. Trégua, traição e vingança ✔
45. Rival provoca na rede social ✔

## O que já existe deste plano
Em `ferramentas/mapa_brasil/` (o `LEIA-ME.md` explica): os dados do mapa, as peças da estrada modeladas, os cinco lugares entráveis e a dinâmica do assalto, que roda no motor de assalto do jogo e passa no `testar_assalto.mjs`. Ainda não dá pra jogar nada disso.
