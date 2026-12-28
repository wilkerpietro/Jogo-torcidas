## A festa de aniversário com as peças modeladas (28/12/2026)

**O pedido.** "Siga com a festa de aniversário e as árvores e coqueiros."

**O que estava errado.** A arena era de blocos lisos: o bar, o espetinho e o banheiro eram caixas, o sofá do camarote saía com a textura trocada, e uma treliça baixa na
frente do palco passava por cima da banda.

**O que mudou.** As peças são da oficina (`ferramentas/modelos/festa.py`) e o `festa3d.js` monta com elas, na mesma planta e nas mesmas alturas (palco 1,8 m, tablado 2,2 m, camarote 3 m).
- **Palco**: piso em placas, saia, bateria, amplificadores, mesa do DJ, microfones, retornos, cabos, caixas penduradas e grades de graves. A treliça da frente subiu: a banda aparece.
- **Bares**: tenda nas cores da torcida, com o balcão pra fora dela, pra se ver as garrafas de cima.
- **Camarote**: deque de tábua, guarda-corpo aberto nas duas escadas, sofás, mesas altas com balde de gelo, plantas.
- **Mesa do bolo** (peça nova na planta, `bolo`): bolo de três andares com velas, doces e arco de balões, com os anos na toalha. Bloqueia o caminho como as outras peças.
- **Pórtico** com arco de balões. Muro, postes, telões e torre de som refeitos. O espetinho, a catraca, o gradil, a mesa e os banheiros são os que já existiam na rua.
- **Nome e cores da torcida**: continuam pintados na hora. Continua sem jogo de luz e sem lâmpada pendurada, como o dono pediu em 23/11.
- **Luz da noite**: de 0,72 pra 0,84, porque as peças sumiam no escuro.

Saiu a pasta `cenario3d/modelos/festa/` (o combinado antigo de um `.glb` por peça, que nunca teve peça nenhuma).

**Conferido.** A festa aberta no jogo com duas torcidas (Mancha Azul e Aliança), em cinco pontos da arena, sem erro no console. A briga no meio da festa, simulada com três torcidas, termina (25 a 34 s) e ninguém entra na mesa do bolo. O pacote foi montado de novo (`montar.mjs --conferir` passa).

**Falta.** Medir os quadros no celular.
