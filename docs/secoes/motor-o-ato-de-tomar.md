## O ato de tomar a faixa e a bandeira (29/12/2026)

**O pedido do dono** (28/12, depois de tomar a bandeira da Facção Jovem na praça): "o ato de tomar a bandeira deve ser mais bem
trabalhado, bem como a forma como ela ou a faixa é estendida no estádio." Aqui é a primeira metade; a peça estendida no estádio é dos modelos.

**Como era.** O portador caía, a peça virava 'tomada' no mesmo quadro, saía um aviso e ela sumia. Na praça e no bar em 3D a peça nem
aparecia na parede, e quem carregava levava uma caixinha colorida na barriga.

**Como ficou** (`js/diajogo/combate.js`, "O ATO DE TOMAR"; `cenario3d/js/peca3d.js`, arquivo novo, o pano):
1. **Dá pra ver quem está com ela.** A bandeira vai no mastro, por cima das cabeças, voando pra trás de quem corre. A faixa vai esticada
   entre dois; se só há um, enrolada no ombro. Antes de ser recolhida ela está na calçada: mastro fincado, ou dois bambus.
2. **Agarrar.** Quem encosta no portador de pé pega o pano (1,2 s, uma vez a cada 6 s por peça). O portador se solta, ou vai ao chão
   sem largar a peça.
3. **A puxada** (2,4 s). O portador caiu: se há gente dos dois lados perto, dois puxam, e o número de cada lado pesa. Se é o presidente
   do jogador, abre o cartão "PUXA O PANO!", no molde do "VOCÊ CAIU!": 9 toques no BATER e é dele. Não gasta uma das três vezes dos
   outros apertos. Vale pra tomar e pra não largar a nossa. Agarrando o portador de pé, encher a barra derruba e leva.
4. **Arrancou.** Ergue a peça por cima da cabeça, os dele sem rival perto fecham em volta e vibram, os da dona levam as mãos à cabeça. A câmera
   anda de lado na direção dele por 1,8 s, no máximo 7 m. Não chega perto e não tira o comando.
5. **Leva.** A peça fica com quem tomou até o fim, de cabeça pra baixo, atrás do bonde. O presidente passa pra um dos dele. Dois ou três
   da dona correm atrás por 7 s: se quem leva cair, puxam de novo, e a dona pode retomar.
6. **Ninguém por perto quando ele cai:** fica no chão, já perdida pra dona (como era), até um de quem tomou pegar.

**O que não mudou.** Só perde a peça quem cai; prestígio e moral; os campos que `fimDasFaixas` devolve. Acabar a briga no meio da puxada conta como tomada.

**Quantas peças são tomadas** (brigas inteiras sem desenho, 10 cenas de praça, bar, subsede, casa de piscina e estádio, com jogador fraco e
forte, caçando a faixa ou não): **antes 60 em 1159 (5,2%); agora 22 em 523 (4,2%)**. A diferença cabe na sorte da amostra, mas se há alguma é pra menos: a dona agora às vezes
salva ou retoma. O botão é `PANO.vantagem` (0,88) e `PANO.derruba` (0,55). Nenhuma briga sem fim, nenhum erro.

**Conferido na tela** em 3D, na praça: parede, mastro, puxada com o presidente, erguida, de cabeça pra baixo, faixa a dois, enrolada. Sem placa de vídeo:
14,8 quadros/s contra 14,7 antes, na praça.

**Falta.** Não vi na tela, em 3D, a retomada nem a peça largada no chão (só rodaram na conta), nem a invasão da sede com o material do armário. A bandeira e a
faixa são a arte que `F.img` trouxer: a nova da sessão principal entra sozinha. O arquivo `peca3d.js` entrou com o carimbo da árvore.
