# O bonde que travava na grade e o 3D que se ajusta ao aparelho (28/12/2026)

Os pedidos 1 e 2 de `pedidos-ao-motor.md`, vindos da sessão dos arredores. O terceiro (a rua em ladeira) espera a medida num celular de verdade.

## O bonde que vem brigar conta com as grades

**O que mudou** (`js/diajogo/combate.js`, `campoDoSpawn`). A rota de quem vem pra cima, de quem recua e de quem foge pro ponto de partida agora conta com as grades de pé. É a proposta da sessão dos arredores, com um acréscimo: onde a grade fecha tudo e não
há volta, vale a rota de antes, sem as grades. O bonde vai até ela e derruba.

**Por que o acréscimo.** Em 693 das 918 rotas entre os pontos dos visitantes e os da casa (102 mapas), não existe volta: o cordão da PM separa as torcidas. Só com a proposta, o bonde ficaria sem rota nesses casos.

**Conferido.**
- As rotas que atravessam grade no Maracanã caíram de 6 em 9 pra nenhuma, e no Castelão de 3 em 9 pra 1.
- Ataque forçado, 20 visitantes: no Castelão chegavam 15 e agora chegam os 20. No Maracanã, na minha montagem, chegavam os 20 antes e depois: não repeti a trava que a sessão dos arredores viu, só a causa dela.
- Nos estádios em que o cordão fecha a passagem, o ataque forçado continua sem chegar na casa, como antes. Em três deles (Curuzu, Morumbi, Moisés Lucarelli) vi o bonde derrubar uma grade e depois recuar. A separação e o recuo são regra e não foram mexidos.

## A qualidade do 3D desce sozinha

**O que mudou** (`cenario3d/js/briga3d.js`, `vigiar`). Se a média de 3 segundos fica abaixo de 25 quadros por segundo, a cena desce um nível e mede de novo:

| nível | o que muda |
|---|---|
| `alta` | computador: sombra grande e borrão |
| `media` | celular: sombra menor, sem borrão |
| `baixa` | sem sombra |
| `multidao` | 45 bonecos inteiros, os mais perto do meio da câmera; o resto em peças, com a pose de cada um |
| `minima` | 28 bonecos inteiros e menos pontos na tela |

- A carga da cena, a aba escondida e a troca de nível não contam na média. Só desce: subir de volta faria a imagem ir e vir.
- O aparelho lembra o nível por uma semana (`to.briga3d.nivel`). `?qualidade=` no endereço trava o nível e desliga a queda.
- O medidor `?quadros=1` mostra o nível.

**Medido**, celular simulado, 300 pessoas (mil triângulos e chamadas de desenho por quadro):

| cena | `media` | `minima` |
|---|---|---|
| Maracanã | 1.713 e 1.161 | 545 e 235 |
| Castelão | 1.416 e 1.237 | 644 e 253 |

**Conferido.** Os níveis caem em ordem nas duas cenas e na rua, sem erro no console. Bateria: 27 de 27.

**O que falta.** A velocidade num celular de verdade: aqui não há placa de vídeo, então só o peso foi medido, e o corte de 25 quadros não foi provado num aparelho.

**Pra quem juntar a `claude/luta-dinamica`**: aquele ramo tem outro `vigiar` no mesmo arquivo, com o nível `leve`. Vai dar conflito: fica um só.
