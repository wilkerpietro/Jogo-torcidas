# O plano do mapa único

Gravado em 02/01/2027. O dono aprovou gravar o plano e, no mesmo dia, revisou as dinâmicas uma por uma. **Tudo aqui está fixo, menos o que está em "Em estudo".**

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
   - **Pronta pra teste em 02/01/2027**, numa página separada do jogo: `mapa/` (https://wilkerpietro.github.io/Jogo-torcidas/mapa/). O jogo no ar não usa nada dela.
   - Tem: a cidade inteira, as 7 torcidas (4 com sede, 3 ainda sem), 4 bares, carros parados e no trânsito, gente na calçada, sede por dentro, Castelão e Presidente Vargas por dentro, recados no canto, mapa pequeno e mapa grande.
   - Os estádios (pedidos do dono nesse dia): a fachada é a de verdade, peça por peça; são três entradas, duas do mandante e uma do visitante, onde ele já tinha marcado nos arredores; as barraquinhas, os ambulantes e a polícia dos arredores ficam em volta; a grade cerca o estádio, abre na frente e nas entradas, e de cada lado da abertura vai até a parede, então cada entrada é um bolsão e o resto da volta ninguém alcança.
   - **Ruas duplicadas** (dono, no mesmo dia: "Deixe duas ruas duplicadas na cidade nível 4, 4 duplicadas na cidade nível 5 e uma nos níveis 2 e 3. Isso serve pra deixar a cidade com menos cara de quadrada"): estão escolhidas nas 72 cidades (`ferramentas/mapa_brasil/plantas.json`, campo `avenidas`), nenhuma corta estádio. Em Fortaleza são as rodovias atravessando a cidade, com canteiro de árvores e uma rotatória onde se cruzam.
   - **O dia de jogo nas ruas** (dono: "as ruas do entorno do estádio ficam com essas grades organizando as ruas também pra poder evitar encontro do mandante com o visitante"): a zona do visitante vai da rodovia até a porta dele; cada rua que toca esse caminho é fechada de parede a parede, com a polícia do lado do mandante; o caminho desvia da porta de sede; nas outras ruas em volta do estádio só passa quem está a pé (cavaletes). Por enquanto o jogo do dia se troca no mapa grande; o calendário entra na etapa 2.
   - **A porta do estádio**: passar do pórtico põe o jogador na boca do vomitório daquela porta; perto dessa boca aparece o botão "Sair do estádio". Vomitório tem parede: só se entra pela boca. São três portas e três saídas, em qualquer dia.
   - **Os setores da arquibancada** (dono: "Deixe logo os setores com grade para diferenciar visitante e mandante. E também uma grade entre as torcidas do mesmo time"): cada porta dá num setor fechado (Mandante 1, Mandante 2 e Visitante), com a boca dele de entrar e de sair. Uma grade vai da beira do gramado até o alto em cada divisa, e outra fecha a frente, pra não se dar a volta pelo campo (a da frente é escolha minha). Pra invadir, é derrubar: cada módulo aguenta doze socos, ou menos com chute, e quem está do outro lado parte pra cima. O lugar do visitante é o da ficha do estádio; a divisa anda uns graus pra não cortar vomitório. Em dia de jogo cada torcida aparece no setor dela.
   - **A arquibancada no formato do jogo** (dono: "Investigue esse ruído dentro do estádio e veja se tem como colocar no formato antigo"): o ruído era a foto de cima esticada no relevo. Agora são os degraus do gerador e cada cadeira uma peça, com a mesma conta do jogo que está no ar; a foto só aparece de longe. Carrega quando o jogador chega perto do estádio. No modo sem placa de vídeo a imagem é pequena e cada cadeira virava risco: ali as cadeiras da fileira se encostam e perdem contraste conforme a fileira encolhe na tela.
   - **A placa de SAÍDA** (dono: "Deixe a placa de saída na vertical quando o vomitório estiver deitado"): em pé, com uma letra embaixo da outra, quando o corredor corre de lado na tela; deitada quando ele vem de frente.
   - Falta pra fechar a etapa: o dono jogar e dizer o que muda. A grade das ruas (o cordão) ainda não cai na pancada; a da arquibancada cai. A briga na rua ainda é uma troca de socos simples; o motor de briga do jogo entra com a cidade viva (etapa 2). A garagem da sede está fechada, e as rodovias acabam a uns 200 m da cidade (etapa 3).
2. **Cidade viva:** as 7 torcidas agindo sozinhas, e o celular avisando.
3. **Estrada:** Fortaleza → Iguatu → Juazeiro, com parada, assalto, ataque no caminho e a sede exposta.
4. **Brasil:** as 72 cidades.
5. **Temporada completa:** só aqui o mapa substitui o jogo atual.

## Os recados (fixo)
O dono: "no canto inferior direito vai aparecer recados que hoje aparecem no feed". Não é um celular com aplicativos.
- O recado entra no canto inferior direito, por cima do mapa, com a cara do feed de hoje: quem fala, o texto e os botões.
- Tudo o que cai no feed vira recado: diretoria, olheiro, aliada, rival, Gazeta dos Sports, Futebol e Porrada.
- Recado com lugar tem "Ver no mapa", que marca o ponto.
- No celular ele fica acima dos botões de dirigir e de brigar.

Proposta de funcionamento, a ajustar jogando:
- o jogo não para; a informação some sozinha em uns 6 segundos, e a decisão espera com uma barra de tempo;
- se o tempo acaba, os que estão lá se viram sozinhos;
- no máximo 3 na tela; o resto fica no contador "Recados", que abre a lista;
- no meio da briga só entra o urgente.

## Quando acontece longe de você (fixo)
O dono: "quando eu estiver viajando e invadir a minha sede, eu devo ter um botão [...] de spawnar e assumir outro boneco que esteja na sede para defender, enquanto a caravana corre em paralelo". E depois: "são 2 [opções]. Tentar ir ao local, com o meu boneco do presidente, ou então spawnar em algum boneco que esteja na cena".

O recado traz dois botões:
- **Ir até lá:** o presidente larga o que está fazendo e vai. Pode não dar tempo.
- **Assumir um de lá:** a câmera corta pro lugar e você vira um dos nossos que já estavam ali. A caravana continua a viagem sozinha, ao mesmo tempo.

Proposta de funcionamento, a ajustar jogando:
- vale pra sede, bar, loja, subsede e filial, sempre que tiver gente nossa lá; sem ninguém, só aparece "Ir até lá";
- enquanto você está no outro boneco, tem o botão "Voltar pro presidente";
- caiu o boneco que você controla, você passa pro próximo que está de pé;
- se atacarem a caravana enquanto você defende, chega outro recado, com os mesmos dois botões;
- quem não responde deixa a defesa com os que estão lá, no mesmo motor da briga.

## O patrimônio no mapa (fixo)
O dono: "importar os tamanhos das sedes nível 1 a 5 que estão no arquivo do jogo" e "quando eu compro um bar, uma casa do bairro some, para o bar aparecer". Os modelos são os do mapa 3D que já existia (`ferramentas/mapa_brasil/patrimonio_no_mapa.mjs`).

| | Nível 1 | Nível 2 | Nível 3 | Nível 4 | Nível 5 |
|---|---|---|---|---|---|
| Sede | 12,9 × 9,3 m | 16,2 × 12,8 m | 22,1 × 12,8 m | 22,1 × 12,8 m | 30,6 × 12,8 m |
| Bar e loja | 7,4 × 8,6 m | 13 × 10 m | 15 × 11,8 m | | |
| Filial (outra cidade) | 9,5 × 13 m | 15 × 17 m | 21 × 20 m | | |
| Subsede de bairro | 7,4 × 9 m | | | | |
| Fábrica | 7 × 8 m | | | | |

- **Sede:** o lugar dela guarda o terreno do nível 5. Enquanto é menor, o que sobra é casa; quando sobe de nível, as casas saem e ela cresce ali mesmo. Torcida de até 30 membros começa sem sede, no ponto de encontro. O nível 6 do jogo usa o prédio do 5.
- **Bar, loja, subsede, filial e fábrica:** você escolhe o bairro, e uma casa dele some. Ampliar toma a casa do lado. Vendeu, a casa volta igual.
- **Que casa some:** a mais perto do meio do bairro, a 50 m do estádio, a 30 m de outro bar e a 15 m de outro ponto. Prédio, comércio e praça não saem.
- **Dentro da sede:** enfermaria, galpão de material, cofre, área de treino e a garagem dos ônibus.
- Vale igual pras torcidas da IA.

## As dinâmicas aprovadas
Valem pro jogador e pra IA. ✔ = a regra já existe no jogo e falta levar pro mapa. Os números são os da lista que o dono revisou.

**Na rua**
- 1. Membros uniformizados circulam; rivais que se cruzam encaram, provocam ou correm.
- 2. Recrutar ✔: abre uma tela pra escolher onde posicionar quem recruta.
- 4. Atacar o bar rival ✔: o bar existe no mapa e pode ser atacado a qualquer momento.
- 5. Atacar a sede rival ✔
- 6. Assaltar ✔ e fugir dirigindo.
- 7. Nível de procurado: a PM persegue até você despistar.
- 8. Olheiro ✔: o jogador posiciona no mapa conforme a necessidade. Na entrada da cidade, vê o rival chegando; perto do rival, conta quantos são. Assim que capta, manda o recado. Só em dia-chave: dia de jogo nosso ou de jogo de rival na cidade.

**Na sede**
- 11. Sede exposta: quem viajou não defende, e o jogador escolhe quem fica.
- 15. Bar e loja com movimento de verdade ✔
- 18. Subsede de fora funcionando na sua cidade ✔

**Dia de jogo**
- 19. O bonde se concentra e atravessa a cidade a pé, de ônibus ou metrô.
- 20. O ônibus visitante entra pela estrada e para na entrada da cidade ou, se houver hospedagem, na sede do aliado. Dali os visitantes vão pro estádio a pé, de ônibus ou metrô, com ou sem escolta de aliados. Dá pra seguir.
- 21. A PM escolta os visitantes, e dá pra furar.
- 22. Receber e escoltar aliado ✔
- 23. Atacar em jogo que não é do seu clube ✔
- 24. Festa, faixa e bateria na arquibancada ✔
- 25. Invadir o setor rival ✔
- 27. Faixa tomada é carregada até a sede, e dá pra recuperar no caminho.

**Na estrada**
- 29. Caravanas se cruzam e decidem se param; a cerca segura a briga na pista.
- 30. Parada no posto ✔ pra abastecer.
- 31. Emboscada no caminho ✔
- 32. Escolha de rota: Fortaleza a Recife dá 1,8 min pelo litoral e 2 pelo sertão.
- 33. Polícia rodoviária para e revista; bomba e pedra são apreendidas.
- 35. Comboio com torcida aliada.
- 36. Cidade com subsede sua é mais segura ✔
- 37. Assaltar posto, borracharia, churrascaria e hotel, entrando e rendendo a atendente.
- 38. Revirar a casa abandonada (só revirar, não serve de esconderijo).
- 39. Pedágio cobra na passagem.
- 40. Obra, trem e balsa param a caravana, e quem está na fila se encontra.
- 41. Acidente ou obra interdita a estrada, com aviso no mapa e desvio.

## Em estudo
- 3. Pixar e tomar bairro. O dono: "quero estudar essa dinâmica com calma antes de aplicar". Não entra em etapa nenhuma até ele decidir.

## Fora do mapa (o dono disse não)
9 entrar em bairro rival com a camisa · 10 veículo quebrar · 12 treino · 13 festa na sede virar alvo · 14 reunião da diretoria · 16 hospital · 17 buscar o preso · 26 clima da rua pelo resultado · 28 carreata · 34 pneu furado.

Festa, treino, diretoria e fiança já existem no jogo. Como tudo o que cai no feed vira recado, eles continuam sendo resolvidos pelo recado e só não viram cena no mapa.

## O que já existe deste plano
Em `ferramentas/mapa_brasil/` (o `LEIA-ME.md` explica): os dados do mapa, as peças da estrada modeladas, os cinco lugares entráveis, a dinâmica do assalto (`testar_assalto.mjs`) e o patrimônio que toma o lugar das casas (`testar_patrimonio.mjs`). Ainda não dá pra jogar nada disso.
