## O que está solto na sessão dos arredores (28/12/2026, 21:15 UTC)

Levantamento pedido pelo dono na sessão principal. Relidas todas as mensagens dele nesta sessão, as seções e o estado dos arquivos no ramo `claude/torcidas-arredores` (já com o 7d94fb16 dentro).

**1. Pedido do dono que não terminou ou ficou pela metade**
- "modelar casa por casa nas proximidades do estádio de acordo com o street view": feito em 3 dos 23 (Vila Belmiro, Presidente Vargas, Brinco de Ouro). Nos outros 20 só o passo 1, pelo satélite: ruas, calçadas, canteiros, árvores e pontos de chegada.
- "vamos refazer apenas os arredores escolhidos em 16/11, os demais vai ser somente um arredor padrão pra todos": a troca está feita. **A lista que vale**: Maracanã, Nilton Santos, São Januário, Mineirão, Arena MRV, Independência, Morumbi, Allianz Parque, Neo Química Arena, Vila Belmiro, Beira-Rio, Arena do Grêmio, Arena da Baixada, Couto Pereira, Ilha do Retiro, Arruda, Aflitos, Barradão, Fonte Nova, Castelão e Mangueirão (21), mais Brinco de Ouro e Presidente Vargas, que o dono deixou ficar por já estarem feitos. São 23.
- **"Os 41"** (corrigido às 21:25: a primeira versão deste arquivo dizia que a lista não passou por aqui, e passou): eu escrevi essa lista às 12:53 UTC de 28/12 (7ce72c6), somando aos 21 os 18 das fotos de 24/12, o Presidente Vargas e a Serrinha. Minutos depois o dono respondeu com a frase acima, e a lista voltou aos 21 (ce5fcad). Os 41 não valem mais.
- **Serrinha**: a escolha de 16/11 tinha também o Serra Dourada, por Goiás e Vila Nova. Ele saiu ("Deixe o serra dourada pra lá, cada um dos times de Goiânia tem seu estádio agora"), e a Serrinha e o OBA ficaram no padrão por decisão minha, sem o dono ter dito nada dos dois. A pergunta está no item 2.
- "saiba que as cenas de arredores e dentro do estádio vão ocorrer em 3d": 2 dos 23 têm o modelo (Castelão e Maracanã, b2a29c4). **Faltam 21** realistas, e os do padrão não têm nenhum plano de 3D ainda.

**2. Pergunta ao dono sem resposta**
- Em 16/11 você pôs Goiás e Vila Nova entre os times com arredor realista, os dois no Serra Dourada. Como agora cada um tem o seu estádio, a Serrinha (Goiás) e o OBA (Vila Nova) ganham arredor realista ou ficam no padrão? (hoje estão no padrão)
- Qual foi o fps do seu celular no Castelão e no Maracanã em 3D, com pouca torcida e com a rua cheia, e qual é o aparelho? (link mandado em 28/12; a página é `ferramentas/estadios/teste3d.html`, e o link é de antes da correção da rota e dos modos novos do motor)
- O bonde que vem brigar agora chega no rival e às vezes larga o portão no meio da entrada: ficou briga demais, ou deixa como está? (é o sorteio pela tensão, em `js/diajogo/combate.js`)

**3. Pronto mas não ligado no jogo, ou só na máquina, no rascunho ou em outro ramo**
- No ramo e fora do jogo: só este arquivo. O resto já foi junto (até e685c40).
- Street View baixado e ainda não usado: **nada**. Só há 78 panoramas, os do Presidente Vargas, todos usados. Dos outros 20 a baixar há só satélite.
- Só no rascunho desta máquina, e se perde com ela: o satélite dos 22 estádios (dá pra baixar de novo) e as ferramentas de medir (`zoom.py`, `tiras.sh`, `ruas_osm.py`, `baixa.py`, `relevo.py`, `ver3d.js`). As medidas estão todas no repositório, em `arredores/fontes/`.

**4. O que espera outra sessão, e o que outra espera de nós**
- Esperamos dos **estádios**: o quarteirão de verdade nos 23 (o que há dentro do meio-fio na nossa cena é piso liso); por onde se chega ao portão 2 da Arena MRV; a ponta da passarela do Mineirão.
- Esperamos do **motor**: a rua em ladeira (a câmera e o toque seguirem o chão; `arredores-desnivel.md`).
- Os **estádios** esperam de nós: a linha do gramado e das cadeiras na `assarArredores` e a regravação das cenas de fora (item 5).
- Os **modelos** esperam de nós: pôr nos arredores o que já está pronto (ambulante e barraca, catraca, tenda de revista, banheiro químico, veículos da tropa; `modelos-inventario.md`, linhas 3 a 5). Falta combinar com os estádios o que fica dentro do quarteirão.
- O **motor** espera de nós: nada escrito. A briga nos arredores que às vezes não acaba (`pedidos-ao-motor.md`, item 4) já tem conserto no ramo dele (412f510).

**5. Defeito conhecido, provisório ou estimado que está no jogo hoje**
- **As 102 cenas de fora mostram o estádio no desenho antigo** (campo liso, cadeira e degrau de antes), porque a `assarArredores` da `bancada.html` não chama `carregarPecas` e `prepararGramado`. Além disso, mudaram de ficha depois da última gravação: Arena Pantanal, Bernardo Rubinger, Bezerrão, Conselheiro Galvão, Fonte Nova, Joaquim Portugal, Lacerdão, Mineirão e Serejão, alguns com o portão em outro lugar.
- **Casas inventadas** até as fotos: Independência (quase todas), Morumbi (180), Couto Pereira (138), Nilton Santos (136), São Januário (75), Arruda (49) e Arena MRV (42). Nos outros a casa está no lugar certo, com a fachada inventada.
- **Ruas planas** onde há ladeira de verdade: Arena MRV, Fonte Nova, Independência, Neo Química, Morumbi, Brinco de Ouro, Mineirão, Couto Pereira e Barradão. O número de cada um é de um relevo grosseiro (erra uns 6 m) e só serve pra ordenar. A medida boa vem com as fotos; nada foi modelado.
- **Estimado**: a altura das árvores e dos prédios sem altura no mapa; a beira da Dulcídio e da Getúlio Vargas (Baixada), cobertas por árvore; o fundo do canal do Maracanã. **Inventada**: uma escada no sudeste da Arena MRV.
- Miúdos: quatro casas do Castelão a 1 m do meio-fio (2003, 2011, 2013, 2014); o viaduto da Fonte Nova visto de baixo é uma folha; falta o guarda-corpo do canal do Maracanã; no Presidente Vargas, os condomínios têm menos sacada que os de verdade.
- **Não testado**: os clássicos e o Mangueirão com mando do Paysandu (o testador não escolhe adversário); o 3D no modo `processador`; o 3D em celular.

**6. O próximo passo**
1. 29/12, 08:03 UTC (já agendado): as fotos da rua, pelo Castelão, e depois Maracanã, Independência, São Januário e Nilton Santos. Junto vem a altitude de cada ponto.
2. Regravar as 102 cenas de fora com o gramado e as cadeiras novas, começando pelas nove que mudaram de ficha.
3. Abrir o Castelão e o Maracanã no modo `processador`, que é o do PC do dono, antes de fazer o 3D dos outros 21.
