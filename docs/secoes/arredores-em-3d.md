## Os arredores vão ser jogados em 3D: o peso das cenas (28/12/2026)

**O pedido.** O dono: "saiba que as cenas de arredores e dentro do estádio vão ocorrer em 3d".

**O que muda.** As ruas, as casas e as barreiras já são modelo 3D, mas até hoje só precisavam ficar boas na foto de cima. Agora contam também o peso, a vista do chão e o desnível entre a rua e o estádio.

**O peso** (`ferramentas/estadios/peso3d.js`), em triângulos, a cena de fora inteira:

| estádio | antes | agora |
|---|---|---|
| Barradão | 0,92 milhão | 0,51 milhão |
| Vila Belmiro | 1,91 milhão | 0,91 milhão |
| Maracanã | 3,67 milhões | 1,24 milhão (0,55 é o estádio) |

**De onde vinha.** As janelas eram 86% das casas do Maracanã: cada uma abria um buraco de verdade na parede, com caixilho, folhas e vidro.

**O que mudou**
- **A janela chapada** (`casas/janelas.mjs`): a janela inventada dos andares de cima, dos lados e do fundo é uma chapa em cima da parede, com o caixilho e as folhas. A que foi lida na foto e a do térreo da frente continuam de verdade. Comparado na rua, no Maracanã: a cara é a mesma.
- **A casa fora do contorno** sai sem jardim e sem muro trabalhado (`simples`): dali ninguém passa.
- **A loja inventada** fica de porta fechada: aberta, ela era oca.

**A cena leve pro palco 3D** (`ferramentas/estadios/leve3d.mjs`, `publicar3d.js` e `publica3d.sh`)
1. **Junta** as malhas por material. A cor chapada vai no vértice: 912 das 1.050 malhas do Maracanã eram só cor.
2. **Tira o que ninguém vê da rua**: olha em volta de um ponto a cada 24 m, a 2 m e a 9 m de altura, e o que não aparece de lugar nenhum sai (a arquibancada por dentro, os fundos das casas).
3. **Divide em quadras** de 120 m o que é grande, pra placa só desenhar o que a câmera vê.
4. **Encolhe as texturas** pra 512, em arquivo à parte, como nas outras cenas do palco. A malha vai com Draco.
5. **Fecha o caminho na parede**: na cena de cima dá pra pisar até o limite do mapa, e de perto o bonde atravessava o muro. O portão continua aberto, e o exportador avisa se algum ficar sem caminho.

6. **O portão de perto** (`porticos`): a marca da entrada cai dentro da fachada, e da rua não se via portão nenhum. Agora há um pórtico na frente da parede, com o vão escuro, as catracas e
   "PORTÃO 1" virado pra rua. O modelo leva os portões de todas as variações do mandante.

| estádio | triângulos | malhas | modelo |
|---|---|---|---|
| Castelão | 1,09 milhão → 0,51 | 233 | 3,0 MB |
| Maracanã | 1,24 milhão → 0,56 | 1.050 → 318 | 3,9 MB |

As texturas são à parte e se repetem entre os estádios.

**Como refazer** um estádio depois de mudar o arredor: `publicar3d.js <pasta> <id>` e `publica3d.sh <pasta>`. **O modelo não se atualiza sozinho**: quem regravar a cena de cima do Castelão ou do Maracanã refaz também este.

**O jogo.** Com o modelo publicado, a briga nos arredores do estádio abre no palco 3D sem mudança no motor (`registrarArredores`, briga3d.js). O testador ganhou `--palco3d`: o mesmo teste, dentro da cena 3D.

**Conferido**, o teste inteiro dentro do 3D (depois das fotos o teste segue sem desenhar: no processador, os 480 bonecos estouravam o relógio):
- Castelão com o Fortaleza e com o Ceará em casa, Maracanã com a Young Flu: todo mundo entra.
- Maracanã com o Flamengo: todo mundo entra, fora as noites em que a visitante vem brigar (abaixo).
- Os clássicos usam o mesmo modelo, mas o testador não escolhe adversário.

**O peso com a torcida em cena**, por quadro (a sombra entra na conta): com 160 na rua, o Maracanã dá de 320 a 380 chamadas e 0,9 milhão de triângulos; com 450, de 720 a 1.200 chamadas e 2,1 milhões.
**O grosso agora são os bonecos**, não a cena.

**Pedido à sessão do motor:** medir os dois num celular e, se não der, deixar o arredor em 3D só no computador até lá (hoje a cena abre em 3D em todo aparelho assim que o modelo entra).

**A visitante que não entrava no Maracanã: a causa** (o dono pediu pra entender, 28/12/2026). Não é o mapa nem o portão.
- O jogo sorteia, pela tensão, bondes que vêm **pra brigar** (`humor: 'atacar'`), com uma hora de agir. Quem já entrou até essa hora entrou; quem não entrou larga o portão e vai atrás do rival. Em 16
  rodadas a visitante saiu assim em 4: nas duas em que a hora chegou antes dela no portão (57 e 72 s, contra uns 95 s de caminhada), ninguém entrou.
- **O defeito**: a rota do ataque (`campoDoSpawn`, jogo.js) é calculada sem as grades. No Maracanã ela passa rente à fachada e atravessa a grade de fila do portão 3; o bonde para nela, a 1 m do portão, e
  fica empurrando até o fim. Não entra nem briga.
- **Provado** forçando o ataque aos 72 s: com o código de hoje, os 15 travam na grade; com a rota calculada com as grades, os 15 dão a volta e vão pra cima da casa.
- Vale pra qualquer estádio com grade no caminho, na cena de cima também.

**Corrigido** (o dono: "pode aplicar você mesmo a correção do campoDoSpawn"), em `js/diajogo/combate.js`, com o `jogo.js` montado de novo: a rota até o ponto de um bonde usa o mesmo campo dos portões, com as
grades de pé no caminho, e se refaz quando uma cai. Serve pro ataque, pro recuo e pra fuga. Conferido: `testar.mjs` (pacote, regras, páginas, cenas e brigas) 18 de 18; Maracanã, Castelão, Vila Belmiro e Arruda com
0 falha; e no Maracanã em 3D, com o ataque forçado aos 72 s, a visitante passa pela grade e segue até a torcida da casa. O testador agora separa o bonde que foi brigar do que ficou preso.

**A página de teste no celular**: `ferramentas/estadios/teste3d.html` abre o jogo direto na chegada ao Castelão ou ao Maracanã em 3D, com os quadros por segundo na tela.

**O que falta**
1. **Medir num celular de verdade.** Aqui só há processador, sem placa de vídeo: nada se sabe da velocidade.
2. Os outros estádios de arredor realista (só Castelão e Maracanã têm o modelo).
3. O desnível entre a rua e o estádio, onde ele existe (Mineirão, Barradão).
4. O gramado novo e as cadeiras na foto de cima: a linha que a sessão dos estádios pediu na `assarArredores` (`carregarPecas` e `prepararGramado`) entra quando o ramo dela estiver no do jogo.
