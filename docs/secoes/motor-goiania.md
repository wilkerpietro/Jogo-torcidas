## Cada clube de Goiânia no seu estádio (25/12/2026)

O pedido do dono, na sessão dos estádios: "Deixe o serra dourada pra lá, cada um dos times de Goiânia tem seu estádio agora". As cenas já tinham mudado; os dados do jogo, não.

**O que mudou.**
- O **Goiás** manda na **Serrinha** (14.525 lugares, no Setor Marista do mapa do jogo) e o **Vila Nova** no **OBA** (11.788 lugares, na Vila Nova). Os números e os bairros são os levantados em 16/11/2026,
  quando essa separação foi feita e desfeita no mesmo dia.
- O **Serra Dourada** saiu da lista de estádios, da praça de Goiânia e do rótulo do mapa. A ficha e a cena dele ficam guardadas.
- As fontes e os importadores (`importar_planilha.py`, `importar_estadios.py`) dizem o mesmo, pra próxima importação não desfazer.

**O que a capacidade faz.** Cai de 50 mil pra 14,5 e 11,8 mil. No jogo ela não mexe em público nem em renda: só escolhe a cena genérica de quem não tem estádio modelado (os dois têm) e o maior estádio neutro pra final.
Quem joga com os dois não perde dinheiro com a mudança.

**O que ficou.** No desenho da planta de Goiânia, o estádio pintado no Jardim Goiás continua lá, agora sem nome, e a Serrinha e o OBA não aparecem desenhados: a planta é uma imagem assada.

## O Paysandu em casa na Curuzu (26/12/2026)

O jogo abria a Curuzu nos jogos do Paysandu em casa e escrevia "Mangueirão". Perguntado se o texto passava a dizer Curuzu, o dono: "Sim". Vale no lugar do "Remo e Paysandu com o mangueirão mesmo" de 16/11/2026.

- O Paysandu manda na **Curuzu**: 16.200 lugares (o número mais repetido na imprensa; uma matéria diz 16.700), no bairro do Marco.
- O **Re-Pa continua no Mangueirão**, com o mando de qualquer um dos dois. A regra é um dado novo, `classicos`, em `dados/estadios.js`, e quem escreve o nome (`TO.mundo.estadioDoJogo`) é um só pra todas as telas: a agenda,
  o planejamento, a partida e a Gazeta. Serve pra outro clássico com estádio próprio.
- O texto diz "na Curuzu", e não "no Curuzu".
- As fontes e os importadores acompanham.

**Conferido:** um teste novo compara, em todos os clubes, o estádio que o jogo escreve com o da cena que abre. Era só o Paysandu que falhava, e agora nenhum falha.

## A bateria com os instrumentos modelados (25/12/2026)

O surdo, a caixa e o repique que a sessão dos modelos fez no Blender entraram na mão da bateria da arquibancada, com o casco na cor da torcida, as tarraxas e as baquetas. Antes eram cilindros lisos. Baixam só quando a primeira
bateria aparece (47 KB), e se não vierem fica o cilindro. Conferido na Serrinha, com 9 instrumentos, sem erro no console.

O capítulo 4.1 da parte V do livro agora fala do `ferramentas/montar.mjs`.
