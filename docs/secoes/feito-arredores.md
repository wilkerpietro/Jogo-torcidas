## O que a sessão dos arredores fez, e o que já está no jogo (28/12/2026, 21:25 UTC)

Conferido contra o ramo do jogo (7d94fb16): meu ramo não tem nada a mais que ele, fora este arquivo e o `soltas-arredores.md`. "Sim" quer dizer que os arquivos que o jogo carrega estão lá; eu não abri a página publicada pra jogar.

### 1. As entregas gerais

| entrega | commit ou arquivo | onde se vê | no jogo? |
|---|---|---|---|
| Padrão novo do mapa: só as ruas que encostam no estádio, com contorno e cauda da visitante | cdc671c a 47b4516; `arredores_marcas.mjs` | a chegada ao estádio, nos 23 realistas | sim |
| Os outros 71 no arredor padrão, regravados | d835268, e8f1a57 | a chegada nos outros estádios | sim. Os que tinham rua do mapa, do jeito antigo (Heriberto Hülse, Ressacada, OBA e outros), perderam as ruas deles, por decisão do dono |
| Borda fechada com cavaletes e grades | ce5fcad; `borda.mjs` | a ponta de toda rua do mapa | sim |
| Casas mais leves: janela chapada, fundo simples | d835268, 7cd3f36; `casas/janelas.mjs` | não se nota: metade a um terço dos triângulos | sim |
| Canal com água e trincheira | `casas/chao.mjs` | Arruda, Maracanã, Castelão | sim |
| Castelão e Maracanã em 3D na chegada | a24e8ca, b2a29c4; `leve3d.mjs`, `publicar3d.js` | a briga nos arredores com o 3D ligado | em parte: 2 dos 23; sem medida em celular nem no modo `processador`. Em PC sem placa a briga abre na vista de cima (b91ae66), e o 3D só aparece pra quem liga |
| Pórtico com o nome em cada portão | b2a29c4 | só no 3D dos dois | em parte (os mesmos dois) |
| Página de teste no celular | 38fa801; `ferramentas/estadios/teste3d.html` | não é do jogo: é um link de teste | não, de propósito |
| A rota do bonde contorna as grades | e685c40; `js/diajogo/combate.js` | a visitante que vem brigar chega na briga | sim. O motor fez a mesma correção em b23dbe8; vale a que ficou na junção |
| Medida do desnível das ruas | 6a9f54b; `arredores-desnivel.md` | em lugar nenhum: as ruas são planas | não: é só medida e plano |
| Testador: `--palco3d` e a conduta de cada bonde | a24e8ca, e685c40 | ferramenta | não é do jogo |

**Feito e depois trocado**
- A lista dos 41 estádios realistas (7ce72c6) valeu por minutos e voltou aos 21 (ce5fcad).
- O quarteirão do estádio no Presidente Vargas foi feito aqui e passou pra sessão dos estádios (2d6277b).
- O nome da rua escrito no asfalto continua na foto de cima, mas saiu do modelo 3D.

**O que o jogador ainda vê de velho**: a cena de fora de todos os 94 mostra o estádio com o campo liso, a cadeira e o degrau antigos. O gramado e as cadeiras novas estão só na cena de dentro.

### 2. Estádio por estádio

Nos 23, o contorno e a cauda no padrão novo estão no jogo. "Satélite" são ruas e calçadas medidas no satélite de 7 cm. "Inventada" é a fachada: o lugar e o tamanho da casa vêm do mapa, e onde há um número entre parênteses, essas casas nem no mapa existem.

| estádio | ruas e calçadas | casas | entradas | 3D | falta |
|---|---|---|---|---|---|
| Vila Belmiro | foto da rua | lidas na foto (feito na sessão principal) | dono | não | 3D |
| Presidente Vargas | foto da rua | lidas na foto | leitura | não | os últimos retoques, 3D |
| Brinco de Ouro | foto; a Princesa d'Oeste, satélite | lidas na foto | leitura | não | a Princesa d'Oeste pela foto, a ladeira, 3D |
| Castelão | satélite | lidas em parte: forma e telhado; fachada inventada | dono | **sim** | fotos |
| Maracanã | satélite | inventada | dono; no Fla-Flu, a da visitante é leitura | **sim** | fotos, guarda-corpo do canal |
| Mineirão | satélite | inventada | dono | não | fotos, ladeira, passarela, 3D |
| Beira-Rio | satélite | lidas em parte: andares e cores da Padre Cacique | dono | não | fotos, 3D |
| Nilton Santos | satélite | inventada (136) | dono | não | fotos, 3D |
| São Januário | satélite | inventada (75) | dono | não | fotos, 3D |
| Arena MRV | satélite | inventada (42) | dono | não | fotos, ladeira, uma escada inventada, 3D |
| Independência | satélite | inventada (quase todas) | leitura | não | fotos, ladeira, 3D |
| Morumbi | satélite | inventada (180) | dono; a do nordeste andou pra dentro | não | fotos, ladeira, 3D |
| Allianz Parque | satélite | inventada | dono | não | fotos, 3D |
| Neo Química Arena | satélite | quase não há casa | dono | não | fotos, ladeira, 3D |
| Arena do Grêmio | satélite | inventada | dono | não | fotos, 3D |
| Arena da Baixada | satélite; duas ruas debaixo das árvores, estimadas | inventada | dono | não | fotos, 3D |
| Couto Pereira | satélite | inventada (138) | dono | não | fotos, ladeira, 3D |
| Ilha do Retiro | satélite | inventada | dono | não | fotos, 3D |
| Arruda | satélite | inventada (49) | dono | não | fotos, 3D |
| Aflitos | satélite | inventada | dono | não | fotos, 3D |
| Barradão | satélite | inventada (só as do clube) | dono | não | fotos, ladeira, 3D |
| Fonte Nova | satélite | inventada | dono | não | fotos, ladeira, viaduto sem grossura, 3D |
| Mangueirão | satélite | quase não há casa | dono | não | fotos, 3D; testar jogando com mando do Paysandu |

As **chegadas** (onde a torcida nasce) são do dono, mas em vários estádios vieram pra dentro do contorno novo, na mesma rua ou do mesmo lado: Maracanã, São Januário, Arena MRV, Allianz, Neo Química, Baixada, Couto Pereira, Arruda, Aflitos, Fonte Nova, Castelão e Mangueirão.
