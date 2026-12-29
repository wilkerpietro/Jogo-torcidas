## A chegada abre mais depressa sem placa de vídeo (29/12/2026)

**O pedido.** Da sessão principal: no computador sem placa, a chegada no arredor padrão levava 15,6 s com o "Montando a cena…" na frente (as outras cenas de briga, de 0 a 3), em 71 estádios. Baixar pelo menos pela metade, sem mudar o desenho e sem piorar o celular.

**Onde estava o tempo** (Serrinha, perfil do navegador):
- A montagem da ficha gasta só 0,6 s de conta, mas levava 2,6: a cada pausa dela, o jogo desenhava um quadro do palco vazio, escondido atrás do aviso. Os dois disputavam a mesma linha.
- As malhas eram divididas por quadra e logo depois juntadas de novo pela `rua_junta3d.js`.
- Metade das fotos das casas era de relevo, que sem placa não é usado.
- Uns 0,9 s é a gente (a malha de cada torcida), e 0,6 o primeiro quadro.

**O que mudou**
- **A rua se monta enquanto o jogador lê o itinerário.** O `abrirItinerario` (main.js) chama `TO.jogo3d.adiantarChegada`, e a cena da chegada usa a pronta. O estádio por dentro, que já era adiantado ali, vem depois dela. Fica uma guardada por vez: a que ninguém abriu sai da memória quando vem a do jogo seguinte. Se o jogador for mais rápido, a cena pega a montagem no ponto em que estiver.
- **Nada é desenhado atrás do aviso.** A gente continua se preparando; só o quadro não sai.
- **A malha vai inteira pra `rua_junta3d.js`**, e a conta dela passou de lista solta pra lista de tamanho certo.
- **Sem a foto do relevo**, e as peças da barreira e as marcas do dono descem com o jogo parado.

Tudo só no modo sem placa. No celular e com placa o único código que mudou é o da malha, que faz a mesma conta com menos memória.

**Por que não gravar os modelos:** cada um pesa uns 2,7 MB (o Castelão); os 71 dariam uns 190 MB no repositório. **Por que não fora da linha principal:** as fotos e as peças são lidas por um carregador que precisa da página; dava pra fazer, mas o ganho por cima do adiantamento seria pequeno.

**Medido** (do pedido da cena até o primeiro quadro, umas 60 pessoas, antes e depois alternados):

| | Antes | Agora, sem adiantar | Agora, com a rua adiantada |
|---|---|---|---|
| 4 do padrão (média) | 6,0 s | 5,0 s | 2,6 s |
| 23 com casas de verdade (média) | 9,5 s | 8,0 s | 2,7 s |
| O pior dos 27 | 12,5 s | 10,9 s | 3,2 s |

Sem adiantar (abrir a cena direto, sem passar pelo itinerário) o ganho é de uns 15%: não chega à metade. A metade pedida vem do adiantamento. Montar a rua antes levou de 2,5 s (Serrinha) a 8,2 s (Allianz) nesta máquina, nos três em que se mediu; nesse tempo o itinerário pode dar umas engasgadas.

**A sombra das copas.** Comparando as imagens apareceu um erro da `rua_junta3d.js`: a cada sombra refeita, o Three copia o recorte do material da rua pro da sombra, e o da rua estava em zero. A copa fazia sombra de bloco cheio, sem os furos das folhas. Corrigido. A foto grande (a folha das peças da rua) também passou a entrar na junção.

**Conferido**: `pacote`, `cenas` e `brigas`, 25 de 25 já com o ramo do jogo junto, com um teste novo (o itinerário abre, a chegada se monta, a cena usa a mesma e a que sobra sai da memória). Imagem contra a rua solta, quatro câmeras na Vila e em São Januário: até 0,24 tom em 255 de diferença média. De noite, com a luz nova das ruas, a cor média das duas é a mesma (0,1 tom). No modo celular (`?qualidade=baixa`, Serrinha) a imagem é idêntica ponto a ponto. A tabela foi medida antes do conserto da sombra e da foto grande; depois deles, três estádios foram medidos de novo: Serrinha 4,7 e 2,4 s, Vila 8,6 e 2,5, Allianz 11,0 e 2,7 (sem adiantar e adiantada).

**O que falta.** Dos segundos que sobram com a rua adiantada, a maior parte é a preparação da gente (`bonecos3_cena.js`, do motor): dava pra adiantar também, já que o itinerário sabe quem vai.
