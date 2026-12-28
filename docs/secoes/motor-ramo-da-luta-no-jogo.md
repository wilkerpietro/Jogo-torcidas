# O ramo da luta pronto pra entrar no jogo (28/12/2026)

O pedido do dono: "Prepare o ramo da luta". A junção de `claude/luta-dinamica` (54 commits, 21 a 23/12) com o jogo de hoje (d6e4af52, já com o estádio por dentro em 3D) está feita e testada no ramo do motor. Quem junta o motor leva a luta.

## O que entra pra quem joga

- **A briga:** em bloco, mais dinâmica, com o botão BATER de volta; as formas de dar o bote e o sinal; a bomba com dois círculos; a PM que chega de dois em dois e aparta.
- **A câmera** mais longe, com o bonde inteiro na tela; a árvore e a parede que abrem em volta dele; o bairro que continua até o horizonte.
- **Os bonecos:** camisas de organizada, cabelos, tatuagens e a farda nova da PM.
- **As cenas no Blender:** o bar (3 tamanhos), a subsede (3), a sede (5 prédios), as tretas, as emboscadas e as lojas do assalto. São 44 cenas novas, somadas às 60 do jogo.

As regras e os números da luta entraram como estavam. O detalhe de cada um está no diário, que veio junto com o ramo.

## O que foi decidido na junção

| Onde os dois lados batiam | O que ficou |
|---|---|
| Dois modos pro PC sem placa: o `leve` da luta e o `processador` do jogo | o `processador`, que é o medido pro PC do dono. O `leve3d.js` saiu |
| Estádio sem arredores em 3D: a luta mandava a briga pra avenida de acesso | fica no mapa do próprio estádio. A avenida era de antes de cada estádio ganhar o seu |
| Os textos dos cartões de ataque (Relação −26 ou −20) | os do jogo, que dizem o que o código cobra |
| As roupas novas baixavam antes do menu | baixam depois. No menu são 4,1 MB no total, contra 3,6 |

## O que foi consertado

- **A praia:** o bairro repetido punha casas em cima da areia. Agora ele só entra onde o chão tem o tamanho da cena. Medido em 82 cenas: as três praias ficam sem ele.
- **O bairro repetido pesa** de 40 mil a 1,1 milhão de triângulos: fica fora do PC sem placa e sai junto com a sombra quando o aparelho não anda.
- **A copa das árvores novas** não abria em volta do bonde: o material tem outro nome (`copa`).
- **O escudo na parede do bar** era buscado na pasta errada.
- **O boneco em peças sem placa de vídeo:** a emenda da camisa nova segurava o afinador. Ganhou uma grade que junta os cantos, e a multidão usa 5 peças no lugar de 11. O estádio por dentro usa o mesmo.

## O que foi conferido

- A bateria inteira, 27 de 27, com o grupo dos estádios.
- As linhas dos dois lados, uma a uma: nada do jogo se perdeu.
- 81 brigas nos arredores do Allianz Parque: nenhuma sem fim.
- Na tela: ruas, praças, praia, metrô, bar, sede, treta, emboscada no posto e o Castelão por dentro.
- A velocidade sem placa de vídeo, nesta máquina, com a mesma nitidez (quadros por segundo):

| cena | jogo de hoje | com a luta |
|---|---|---|
| Praça A | 14,1 | 9,9 |
| Rua B | 12,1 | 10,3 |
| Castelão por dentro | 28,1 | 22,1 |

**A briga fica de 15% a 30% mais lenta no PC sem placa.** É o preço de mostrar o bonde inteiro: a câmera foi de 7 pra uns 19 m do líder. A nitidez automática compensa uma parte.

## O que falta

- Medir no PC do dono e num celular de verdade.
- As peças novas (carro, moto, viatura) nas cenas da luta: é rodar de novo os scripts do Blender (sessão dos modelos).
- As lojas do assalto foram só somadas: não joguei um assalto inteiro.
- O ramo pesa uns 88 MB no repositório.
