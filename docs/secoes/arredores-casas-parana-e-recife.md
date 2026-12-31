## Casas de verdade em Curitiba e no Recife (31/12/2026)

**O pedido.** Aproveitar no jogo as casas que existem em volta dos estádios, pra quem conhece o lugar reconhecer a rua. Depois de Castelão, Presidente Vargas, Maracanã, Independência, São Januário e Nilton Santos, esta é a leva seguinte da fila. O formato das ruas não mudou; as fichas servem também pro formato único, se o dono aprovar.

**Couto Pereira** (88 panoramas, de maio a agosto de 2025; 55 peças em `fontes/estadio-couto-pereira/cou_casas.py`)
- **Ubaldino do Amaral**: o chalé do muro de pedra, a igreja de laje reta e vidro, o prédio dos pilares amarelos, o muro pichado do terreno e a sede da torcida, de muro verde camuflado. **O nome e o escudo da torcida não foram copiados**: a letra é a genérica do jogo.
- **Floriano Essenfelder**: a escolinha de gradil vermelho, o chalezinho vermelho e branco, os geminados, a casa cor de abóbora, a mureta pintada, o chalé suíço e o prédio de vidro.
- **Amâncio Moro**: o santuário redondo no gramado, a casa alemã de madeiramento azul, a casinha amarela, a cerca de ripas e o prédio das sacadas azuis.
- **21 de Abril e Mauá**: os sobrados gêmeos, a casa de madeira amarela com a araucária na porta, a lanchonete verde e a fila de prédios.
- Planta nova no catálogo: **a araucária** (`verde.mjs`), com o tronco nu e a copa em taça.

**Arena da Baixada** (91 panoramas de maio de 2025; a ponta leste da Itiberê é de 2017; 52 peças em `bai_casas.py`)
- **Getúlio Vargas**, **Coronel Dulcídio**, **Brasílio Itiberê** e **Buenos Aires** (abaixo da praça): o bar rosa, as lojas de testa preta, a loja azul do gramado, a loja pink, o prédio em obra, a loja do pórtico rosa, os bares vermelhos da esquina, o boteco vermelho e o casarão de venezianas verdes.
- As árvores das duas avenidas ganharam a forma da foto: tronco alto, aberto em dois e torto, com a copa lá em cima. Antes a copa baixa escondia as fachadas.

**Arruda** (69 panoramas: a Rua das Moças de junho de 2024, o resto de março de 2026; 45 peças em `arr_casas.py`)
- **Rua das Moças**: o prédio de pastilha azul com as caixas de ar-condicionado, as casinhas rosa, salmão, amarela e verde-água, a oficina do pano preto e o muro cor de telha.
- **Petronila Botelho**: o sobrado de molduras verde-limão, os galpões pichados, o muro verde comprido e o cortiço da quina.
- **Avenida Beberibe**: o posto, o atacadista laranja, o laboratório vermelho e a clínica azul.

**Aflitos** (59 panoramas: a Angustura e a Manuel de Carvalho de junho de 2024, a Rosa e Silva de março de 2026; 42 peças em `afl_casas.py`)
- **Rua da Angustura**: a casa do portão cinza de frisos, os dois casarões amarelos (o antigo, de barra azul), o muro velho pichado com o mato por cima, o prédio comercial do gramado e o tapume do casario em ruína.
- **Rosa e Silva**: a loja de caixas saltadas, a casa do cobogó branco, a loja da moldura preta, o sobrado de pedra, a loja azul de frontão, o casarão dos arcos e os prédios altos.
- **Manuel de Carvalho**: a casa da faixa laranja, a casinha de tijolo e telha, o paredão cor de tijolo, a casa verde e as torres.

**No motor das fichas** (`ferramentas/estadios/casas/regua.py`): os atalhos que cada ficha repetia (`lote`, `frente`, `predio`, `andar`, `faixa`) agora moram lá; o letreiro que cai em cima de uma testa saliente vai pra frente dela sozinho (antes sumia dentro); e `fora_do_mapa` usa o mapa aproximado quando o estádio tem um (nos Aflitos, 22 casas inventadas apareciam na frente das medidas).

**Conferido (31/12)**: os três assados com 0 falha e "caminho até o portão: todos"; a chegada jogada de cima e em 3D até o fim (Couto 130 de 130, Baixada 121 de 121, Arruda 150 a 154); `testar.mjs pacote cenas`, 10 de 10 (antes da última assada do Arruda). Na Baixada em 3D, uma vez, dois visitantes ficaram brigando e largaram o portão (23 de 25 entraram). Vistas de todas as ruas, uma rodada (a Getúlio Vargas, duas).

**Os Aflitos, conferidos (31/12)**: a assada, 0 falha, caminho até o portão; de cima e em 3D, 101 a 102 da casa e a visitante inteira, menos a segurada de propósito; `pacote`, `cenas` e `brigas`, 28 de 28, já com os quatro estádios; 18 vistas, duas rodadas.

**Falta**: nos Aflitos, a Carneiro Vilela; no Arruda, a margem do canal (José dos Anjos); na Baixada, a Madre Maria dos Anjos e a praça da Buenos Aires.
