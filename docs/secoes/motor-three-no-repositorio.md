## O jogo sem depender de site de fora (28/12/2026)

O pedido, de quem junta os ramos: o Three.js, o simplificador de malha e o decodificador do Draco vinham do `cdn.jsdelivr.net`, que em 28/12 recusou metade dos pedidos da nuvem. Sem eles nenhuma cena de briga abria.

**O que mudou.** Os cinco arquivos estão em `js/lib/`, cópias sem mudança do npm (o pacote do Three.js conferido pela assinatura dele), cada um com a licença: Three.js e meshoptimizer, MIT; Draco, Apache 2.0. `js/lib/LEIA-ME.md` diz o que é cada um. Os 29
arquivos que os usavam apontam pra lá por caminho relativo. A versão está no nome da pasta e o endereço vai sem `?v=`: com ele, o navegador carregaria dois Three.js. Não há `importmap`.

**Conferido.** O jogo servido numa subpasta, como no GitHub Pages, com todo site de fora barrado, no computador e num celular simulado: abre o menu, começa a partida e abre a briga em 3D, sem erro. O tamanho baixado não muda: são os mesmos arquivos (235 KB
comprimidos até a primeira briga). O `testar.mjs` agora barra e reprova qualquer pedido a site de fora, menos a fonte da letra.

**O que ainda vem de fora:** as letras, do Google Fonts. Sem elas o jogo abre com a letra do aparelho. **Pro ramo da luta:** quatro arquivos novos dele importam o Three.js do jsDelivr (`horizonte3d.js`, `leve3d.js`, `panos3d.js`, `paredes3d.js`) e precisam do endereço local, senão a cena carrega dois.
