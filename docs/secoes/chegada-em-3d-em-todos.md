## A chegada em 3D em todos os estádios, montada na hora (29/12/2026)

**O pedido do dono** (pela sessão principal): "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso". Só o Castelão e o Maracanã tinham a chegada em 3D; os outros 92 abriam de cima.

**O que mudou**
- **A chegada sai da ficha do estádio, na hora** (`cenario3d/js/chegada3d.js`, com o gerador em `ferramentas/estadios/chegada.mjs`). É o mesmo bairro da foto de cima. Nenhum arquivo de modelo novo: gravados como o Castelão, os 92 dariam uns 300 MB.
- **A área de andar é a da cena de cima**, ampliada. No arredor padrão a parede de perto tira uns 0,2% dela. Onde tira mais de 1%, ou fecha um portão, vale uma máscara cortada, gravada por `ferramentas/estadios/mascaras3d.js` em `cenario3d/dados/chegadas3d.js`. Se a cena de cima for regravada com outro chão, a máscara cortada velha é ignorada até rodar a ferramenta de novo.
- **O detalhe miúdo some de longe** (esquadria, grade, folha: a 45 m sem placa de vídeo, a 90 m com placa). É quase metade dos triângulos.
- **O gerador desce antes**, com o jogo parado no menu, pra chegada não esperar por ele.
- O Castelão e o Maracanã continuam com o modelo gravado.

**Mexi no arquivo do motor** (`cenario3d/js/briga3d.js`), a pedido da sessão principal: cinco pontos pequenos, todos procurar por `naHora`; o miúdo usa a marca `userData.miudo` do motor. O jogo publicado precisa levar `ferramentas/estadios/`, como o estádio por dentro já precisava.

- **As barracas, a revista e as viaturas** da sessão dos estádios aparecem em volta dos realistas (`noTerreno`, agora em `chegada.mjs`, a mesma conta da foto de cima). Com elas: Independência 17 quadros por segundo, Allianz Parque 16, sem placa.

**Conferido**
- Os 94 estádios montados com o módulo do jogo: nenhum erro, e cada chegada alcança o portão dela com os gradis de pé (`mascaras3d.js`). 27 usam a máscara cortada.
- **Velocidade sem placa de vídeo** (`teste3d.html`, 60 pessoas, janela de 1366 × 768): OBA 20 quadros por segundo, Independência 23, Morumbi 17, Allianz Parque 17, e o Castelão, que é gravado, 21. Depois da imagem lisa do motor: OBA 18, Castelão 19. A meta era 15.
- **Abertura** nesta máquina: 5 s no OBA e 5 s no Castelão.
- Jogo inteiro em 3D, do começo até a torcida entrar: 89 dos 92 passaram. No Grêmio e no Ary de Oliveira a cena fecha com gente ainda entrando: ela termina quando a nossa torcida acaba de entrar, e no 3D a caminhada é mais longa. O caminho está livre (na vista de cima, mais rápida, entram todos). O Serra Dourada não tem clube que o use como casa, então o teste não abre.

**Falta**
- As barracas no Castelão e no Maracanã, que têm modelo gravado: entram quando ele for refeito.
- As ladeiras: o chão do 3D é plano.
- No Café, a parede fechava a beira da arquibancada, e o corredor até o portão 1 passa por dentro de um trecho de cerca.
