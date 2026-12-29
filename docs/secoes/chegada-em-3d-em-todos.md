## A chegada em 3D em todos os estádios, montada na hora (29/12/2026)

**O pedido do dono** (pela sessão principal): "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso". Só o Castelão e o Maracanã tinham a chegada em 3D; os outros 92 abriam de cima.

**O que mudou**
- **A chegada sai da ficha do estádio, na hora** (`cenario3d/js/chegada3d.js`, com o gerador em `ferramentas/estadios/chegada.mjs`). É o mesmo bairro da foto de cima. Nenhum arquivo de modelo novo: gravados como o Castelão, os 92 dariam uns 300 MB.
- **A área de andar é a da cena de cima**, ampliada. No arredor padrão a parede de perto tira uns 0,2% dela. Onde tira mais de 1%, ou fecha um portão, vale uma máscara cortada, gravada por `ferramentas/estadios/mascaras3d.js` em `cenario3d/dados/chegadas3d.js`. Se a cena de cima for regravada com outro chão, a máscara cortada velha é ignorada até rodar a ferramenta de novo.
- **O detalhe miúdo some de longe** (esquadria, grade, folha: a 45 m sem placa de vídeo, a 90 m com placa). É quase metade dos triângulos.
- **O gerador desce antes**, com o jogo parado no menu, pra chegada não esperar por ele.
- O Castelão e o Maracanã continuam com o modelo gravado.

**Mexi no arquivo do motor** (`cenario3d/js/briga3d.js`), a pedido da sessão principal: cinco pontos pequenos, todos com `naHora` ou `miudo` no nome. O jogo publicado precisa levar `ferramentas/estadios/`, como o estádio por dentro já precisava.
