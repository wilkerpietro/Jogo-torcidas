## Praia e metrô viram cena de briga (28/12/2026)

**O pedido.** "Fazer praia e metrô." Até aqui os dois só existiam no mapa de teste (`praia3d.js`, `metro3d.js`), que o jogador não vê.

**O que mudou.** Seis cenas novas no Blender (`ferramentas/blender/bairro.py`, famílias `pr` e `mt`), três variações de cada, com borda fechada e mobiliário como as outras:

| Cena | a | b | c |
|---|---|---|---|
| `bairro-praia` | Orla do calçadão: pedra em onda, quiosques, vôlei, guarda-vidas | Praia de pescador: jangadas, barcos, redes secando, casas simples atrás | Praia do espigão: o mar no leste, o quebra-mar de pedra |
| `bairro-metro` | Praça da estação: duas bocas subterrâneas com a escada descendo | Estação de superfície: plataforma a 1,05 m com três escadas largas, trem parado, catracas | Estação elevada: o viaduto com o trem em cima, camelôs embaixo |

- **Peças**: 24 novas no catálogo (`praia.py`: guarda-sol com cadeiras, barraca de palha, posto de guarda-vidas, rede de vôlei, barco, jangada, pranchas, chuveirão, carrinho de picolé, rede de pesca, pedras;
  `metro.py`: trem de ponta e do meio, trilho, viaduto, entrada, totem, máquina de bilhete, banco, painel, placa, cobertura, bilheteria). O trem e as placas têm cor trocável. Sem marca.
- **Cena-base**: `bairro-praia` e `bairro-metro` em `dados/cenas.js`. Pra abrir direto: `cenario3d/jogo.html?cena3d=bairro-praia-a`.

**Pedido pra sessão do motor: o sorteio.** As cenas ainda NÃO caem sozinhas no jogo. Falta aplicar `ferramentas/modelos/pedidos/praia_e_metro_no_sorteio.patch` (`git apply` e depois `node ferramentas/montar.mjs`):
- na reunião na praça, um terço dos bairros das cidades com `temPraia` abre na praia, e outro terço dos das cidades com `temMetro` abre na estação. Sem o palco 3D, vale a cena de sempre;
- os nomes nas manchetes, a bancada de testes e as traduções (espanhol e inglês) vão junto.
Com ele aplicado, conferi: a praia só cai em cidade de praia, o metrô só em cidade com metrô, e `testar.mjs pacote paginas cenas` passa 13 de 13.

**Conferido.** As seis abrem no jogo, sem erro no console. Duas brigas simuladas em cada: todas terminam (27 a 42 s) e ninguém fica preso. A noite foi vista em duas (orla e estação de superfície).

**Falta.** O mar é parado: a espuma não anda. Medir os quadros no celular.
