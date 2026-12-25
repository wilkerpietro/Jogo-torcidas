# Pedidos abertos pra sessão do motor

Quem fizer, risca. (Os remendos da viatura nova e das cenas do CT e da casa de piscina já entraram na junção de 25/12.)

1. ~~FEITO~~ (motor-goiania.md) **Goiânia, cada clube no seu estádio.** O dono, na sessão dos estádios (25/12/2026): "Deixe o serra dourada pra lá, cada um dos times de Goiânia tem seu estádio agora". As cenas já
   estão certas (`estadio-oba`, `estadio-serrinha`); os dados não. Vila Nova no OBA, Goiás na Serrinha (a imprensa dá 14.525 lugares; conferir a do OBA). Mexe em `dados/estadios.js` (duas
   entradas novas, com o bairro de cada um), `dados/times.js`, `dados/torcidas.js`, `dados/cidades.js` (a lista `estadios` de Goiânia) e em `ferramentas/importar_planilha.py`
   (`ESTADIO_CORRIGIDO`), que senão desfaz tudo na próxima importação. A capacidade cai de 50 mil pra uns 12 a 14 mil: ver o que isso faz no público e na renda, e contar ao dono.
2. ~~CONFERIDO~~, a proposta espera o dono (motor-goiania.md). **O mesmo caso no Paysandu**: a cena de casa agora é a Curuzu; o clássico com o Remo segue no Mangueirão. Os dados ainda dizem Mangueirão pra todo jogo. Conferir se o nome do estádio
   que o jogo escreve bate com a cena que abre, e propor o acerto.
3. ~~FEITO~~ (motor-goiania.md) **Os instrumentos na mão dos bonecos**: `surdo`, `caixa` e `repique` já existem em `cenario3d/js/pecas3d.js` (ver "A porta do estádio, os adereços de torcida e a cavalaria" no diário).
4. ~~FEITO~~ O capítulo 4.1 da parte V do livro ainda fala do `montar.sh` que falta.
