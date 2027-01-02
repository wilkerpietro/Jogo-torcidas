# O que está pendente no jogo

Feito em 28/12/2026 a partir do que as quatro sessões escreveram e conferido no jogo já junto. Quem resolver, risca. 

## 1. Espera o dono

1. **Promoção.** Quem perde força pra sempre (sequela, ou passar dos 35) nunca mais é promovido, porque a promoção pede a força máxima do cargo. Passar a valer a força máxima daquela pessoa?
2. **Invadir a sede "na marra" sem material lá dentro** sempre dá errado, porque o cofre nunca vem. Tirar a opção, ou a vitória leva o cofre?
3. **Campeão do Equador**: hoje é o líder da primeira fase; o documento de formatos diz hexagonal final.
4. **Clube de fora com dois jogos na mesma hora**, quando a copa do país cai na semana da continental. Mudar as datas da copa do país?
5. **Fugir da defesa** custa o mesmo que descer e perder. É pra ser mais barato?
6. **O bonde que vem brigar** agora chega no rival e às vezes larga o portão no meio da entrada. Ficou briga demais?
7. **O cordão da PM fecha a passagem** em muitos estádios: o ataque derruba uma grade e recua. É regra, ou é pra dar pra passar?
8. **Preços da pirotecnia** (escolha da sessão dos modelos): fumaça colorida R$ 5.000 e +5%; show de fogos R$ 15.000 e +9%.
9. ~~O assento sem encosto: em que estádios?~~ **Respondido em 29/12/2026**: "presidente Vargas, parte com arquibancada do arruda e a parte central do barradao, por enquanto". **Feito em 29/12/2026.** Em 02/01/2027, na sessão dos estádios: "No arruda, Morumbi, presidente Vargas, o assento é sem encosto". **Feito**: os três anéis do Morumbi e a social de cima do Arruda.
10. ~~O degrau pintado sem cadeira.~~ **Respondido em 29/12/2026**: a pintura fica ("isso mesmo").
11. **As imagens "RWT · mobiliário aprovado"** são de um projeto dele? Com os arquivos dos modelos dá pra usar direto.
12. **Quadros por segundo** no PC dele (depois do modo sem placa) e no celular, e qual é o aparelho.
13. ~~A câmera da briga no PC sem placa: longe ou mais perto?~~ **Respondido em 28/12/2026**: "deixe a câmera longe, com o bonde inteiro na tela".
14. ~~A torcida visitante no Zama Maciel.~~ **Respondido em 29/12/2026**: "é isso mesmo".
15. ~~A partida dura 6 segundos e as festas não cabem.~~ **Respondido em 29/12/2026**: "pode por antes do apito e com relógio esperando a festa". Feito em 29/12/2026 (`docs/secoes/entrada-dos-times.md`).
16. **As bandeiras**: a grade numerada das 139 brasileiras foi mandada em 29/12/2026; falta ele dizer qual está errada e mandar as artes de verdade que tiver.
17. **O formato das ruas em volta dos estádios** (dono, 29/12/2026): "to com vontade é de remodelar o formato de todas as ruas pra ficar padrão mas aproveitando as casas que o jogo mostra pra gerar uma identificação com o jogador". O piloto, o Castelão, entrou no jogo em 29/12/2026. **Falta ele jogar e dizer se é isso**; os outros 22 esperam a resposta.

## 2. Por sessão

**Motor**
- ~~A junção da `claude/luta-dinamica` em cea2fc50, que contém as camisas~~: **no jogo desde 28/12/2026**.
- Da luta: medir no PC do dono e num celular de verdade.
- O escudo do São Raimundo (AM) não existe em `img/escudos/`: a camisa sai sem ele. É o único dos 108 clubes com torcida.
- ~~A hora do jogo na arquibancada, os presos na chegada, o assalto jogado até o fim e o equilíbrio dos seis botes.~~ **Feito em 29/12/2026.** Falta o público previsto da partida.
- ~~O ato de tomar a bandeira ou a faixa na briga.~~ **Feito em 29/12/2026.** Falta ver em 3D na tela a invasão da sede com o material do armário.
- ~~A sede por dentro (a invasão) e a festa de aniversário ainda abrem de cima.~~ **Feito em 29/12/2026.**
- ~~O estádio dos 248 clubes de fora do Brasil em 3D.~~ **Feito em 29/12/2026** (três estádios genéricos).
- **Uma falha sem explicação (30/12/2026):** com a máquina de teste cheia, um ataque à subsede acabou e a tela do resultado não abriu. Não se repetiu em 8 rodadas do mesmo teste, 6 delas ao mesmo tempo, nem em 89 brigas terminadas com sorteios diferentes. O teste agora escreve o estado do jogo se acontecer de novo.
- Com o 3D desligado à mão (`?briga3d=0`), às vezes a vista de cima dá erro de placa ao abrir (o desenho dos bonecos pede WebGL 2 numa tela que já abriu em WebGL 1). A briga termina normal. Quem joga não passa por ali. Pra sessão do motor, sem pressa.
- A briga cheia sem placa de vídeo: a rua chegou na meta em 29/12/2026 (16 com 200, 15 com 300); a arquibancada foi de 6 pra 12 com 300, e com 200 fica entre 12 e 17, conforme o estádio (os degraus emendados e o estádio num desenho só, no mesmo dia). A gente ficou um terço mais leve na segunda parte do motor, também em 29/12. A chegada também (a rua em poucas ordens de desenho, no mesmo dia): 14 a 15 no Castelão com 400 pessoas; a Vila Belmiro, a mais pesada, ainda fica perto de 10 com a nitidez travada. O cenário do Castelão por dentro também ficou mais leve, em 29/12.
- O presidente que some e deixa só o anel (print do iPhone, 28/12): causa não provada. O melhor suspeito (a malha dele descartada em uso, depois de umas duas brigas) foi consertado em 29/12, e há duas guardas. Se ele vir de novo: voltou sozinho? em que briga da sessão? tinha trocado de aplicativo?
- ~~O andar e a luta mais naturais, pelos dois vídeos do dono.~~ **Feito em 29/12/2026.** Falta ele ver no iPhone e no PC.
- Os instrumentos e a bandeira de bambu das peças na mão dos bonecos.
- A câmera e o toque na rua em ladeira, depois da medida num celular.
- Ler linha a linha `combate.js`, `ponte.js` e `bonecos3*.js`, depois da luta.

**Modelos**
- ~~O mosaico, o bandeirão, os trapos e o papel picado dentro do 3D.~~ **Feito em 28/12/2026** (`festas_dentro3d.js`).
- ~~A espera de uns 5 s nos três maiores.~~ **Feito**: 0,2 s, com o pedido de uma linha `ferramentas/modelos/pedidos/montar_o_estadio_antes.patch` (motor ou principal).
- ~~A faixa picada no Mineirão e sumida na Vila Belmiro.~~ **Feito.**
- ~~A vista junto da torcida, sem placa.~~ **Feito em 28/12/2026**: 16 quadros no Barradão; no Castelão com todas as festas ao mesmo tempo, 9.
- ~~A torcida certinha na arquibancada; a briga na arquibancada de cima; a peça tomada estendida; gente no telhado e grade no ar.~~ **Feito em 29/12/2026.**
- Estádio por dentro: ~~a imagem em blocos no PC do dono~~ (feito em 29/12/2026, falta ele ver); girar a câmera (9 a 10 quadros sem placa); o público da partida; ~~os jogadores e a bola~~ (feito em 29/12/2026); a briga no Castelão, que está em 12 quadros; o fim dela e a invasão jogados até o fim.
- Do pedido das quatro imagens: interior de loja e oficina com porta que abre, e gente sentada.
- `grade_janela` nas cenas; `modelos-inventario.md` está velho em cinco linhas.

**Arredores**
- As fotos da rua em 20 dos 23 realistas (começa em 29/12, pelo Castelão). Até lá a fachada é inventada.
- ~~As 102 cenas de fora mostram o estádio no desenho antigo, sem o gramado e as cadeiras novas. Regravar, começando pelas nove que mudaram de ficha: Arena Pantanal, Bernardo Rubinger, Bezerrão, Conselheiro Galvão, Fonte Nova, Joaquim Portugal, Lacerdão, Mineirão e Serejão.~~ **Feito em 28/12/2026** (`arredores-estadio-novo-na-cena-de-fora.md`).
- ~~O modelo 3D da chegada.~~ **Feito em 29/12/2026, nos 94**, montado na hora (`chegada3d.js`). As barracas do dia de jogo entraram; faltam no Castelão e no Maracanã, que têm modelo gravado.
- Quem republicar o modelo gravado do Castelão tem de gravar a grade do piso da rua em 11 cm (saía 6): o teste `brigas` acusa.
- Quem criar uma ficha `casa_a_casa.json` põe o id em `COM_CASAS` (`chegada.mjs`); o teste `pacote` confere.
- As ladeiras de nove estádios, com a altitude das fotos.

**Estádios**
- O levantamento completo da sessão está em `secoes/feito-estadios.md` (estádio por estádio) e `secoes/soltas-estadios.md`.
- ~~O quarteirão de verdade dentro dos arredores realistas: a correção está pronta (`secoes/pedido-quarteirao-na-cena-de-fora.md`) e passa pra sessão dos arredores aplicar, junto da regravação.~~ **Feito em 29/12/2026**, fora o muro onde ele fecharia o caminho (`secoes/arredores-dia-de-jogo-na-chegada.md`).
- ~~O espaço da pirotecnia marcado nas fichas.~~ Feito nos 102, encostado na arquibancada (no diário, `DECISOES.md`).
- ~~As cadeiras ruidosas.~~ Feito em todas as fotos de dentro, e o Castelão ficou liso (no diário, `DECISOES.md`).
- ~~A linha `frente` da Vila Belmiro; as três variações do Castelão.~~ Feito; o Couto Pereira, o Allianz Parque e Joinville tinham o mesmo defeito na linha (8ebed574).
- ~~A chegada ao portão 2 da Arena MRV; a ponta da passarela do Mineirão.~~ Medidas, no fim de `secoes/soltas-estadios.md`; falta a sessão dos arredores desenhar.

## 3. Ninguém tinha pegado

- **73 das 281 peças prontas não aparecem em lugar nenhum.** As de porta de estádio (ambulância, van, micro-ônibus, ônibus do choque, viatura hatch, cavalaria, guichê, placas de portão, toldo, marquise) e as de dentro (placar eletrônico, torres de luz,
  corrimão, divisória de setor, rede) vão pra sessão dos **estádios**. Bandeira, surdo, repique e megafone, pro **motor**. A lista inteira está no diário, em "O que a sessão dos demais modelos fez".
- **Os 248 clubes de fora do Brasil jogam em três fotos de estádio iguais.**
- ~~Os 71 estádios de arredor padrão sem 3D na chegada.~~ **Feito em 29/12/2026.**
- **O mapa desenhado de Goiânia** ainda mostra o estádio velho, sem nome, e não mostra a Serrinha nem o OBA.
- **As letras vêm do Google**: sem elas o jogo abre com a letra do aparelho.
- **Nada foi medido num celular de verdade.**
