## O motor nos mapas dos arredores (25/12/2026)

O pedido do dono: "outra pra ir trabalhando no motor do jogo". O quarto e o sexto itens: conferir a cena dos arredores com torcida grande, no padrão novo (a Vila Belmiro, com a cauda da
visitante), e a briga dos arredores no palco 3D.

**A chegada com 670 pessoas** (350 nossas, 120 da outra torcida da casa, 200 visitantes), nos 100 mapas de arredores, contando as variações dos estádios de dois clubes:
- Ninguém nasce fora do chão e nenhum portão sai selado, em nenhum.
- **Gente presa.** Em 7 dos primeiros 28 estádios medidos, de 1 a 5 pessoas nossas não chegavam ao portão e seguravam a cena até o prazo de 150 s. Eram duas causas. Numa quina, o desvio lateral
  de cada um (a "raia") mandava pra um lado e o caminho pro outro, e a pessoa ia e vinha. E o aperto empurrava alguém através do gradil, de onde ela ficava empurrando a grade. Agora quem
  não ganha caminho por 2 s larga a raia, e quem ficou do lado errado do gradil acha a saída ou volta. Depois da correção, 99 dos 100 entram inteiros antes do prazo, quase todos em cerca
  de um minuto. Sobra uma pessoa no Serra Dourada.
- O prazo da entrada cresce com o tamanho da rua, por causa dos mapas em 13 px por metro do palco 3D.

**A briga nos arredores**, 100 contra 100 em 12 estádios: todas começaram e terminaram, e a viatura veio pela rua e parou em cima do chão em todas em que foi chamada. Um defeito: no Ary de Oliveira e Souza, o PRA CIMA fazia o líder pisar no nosso
próprio portão a caminho do rival, e o bonde inteiro entrava no estádio sem brigar. Agora isso só vale quando é o jogador que leva o líder.

**No celular** (390 × 844 e deitado), na Vila Belmiro: a câmera segue o líder e o zoom abre em 3,4×. O botão "ENTRAR PELO PORTÃO" saía por cima da pausa com o celular em pé; agora cabe.

**O palco 3D.** O código que abre a briga dos arredores em 3D já existia. O que falta é o modelo: a cena do Castelão feita no Blender não está no repositório (não há `cena3d_*` de estádio), e ela é do mapa
antigo, de 770 × 670 m, que o padrão novo manda recortar. Por isso ela não foi publicada. O motor foi ensaiado com um modelo emprestado (o da pista) sobre os mapas da Vila e do Castelão:
- Achou-se uma quebra: o lugar da arquibancada mudou de formato, e a primeira cena de estádio publicada derrubaria **todas** as brigas em 3D, não só a dela. Consertado. O ramo da luta tem a mesma linha quebrada.
- Com o conserto, a cena abriu em 3D nos dois, com todo mundo no chão, e os 60 nossos entraram andando: 55 s na Vila e 141 s no Castelão inteiro. Mais um motivo pra recortar o mapa.

**Pedido à sessão dos arredores:** quando o Castelão recortado estiver pronto, rodar `ferramentas/blender/publicar.py` e subir `cena3d_*.js`, a foto e o `cenas_blender.js`. A briga passa a abrir nela sem mudança no motor.

**O que não foi conferido:** a aparência no 3D com o modelo de verdade e a velocidade num celular de verdade.
