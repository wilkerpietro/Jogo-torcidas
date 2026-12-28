# O que está solto na sessão do motor (28/12/2026, 21:22 UTC)

Levantamento pedido pela sessão principal. A conversa foi relida desde 25/12. "No jogo" quer dizer no ramo principal, em 7d94fb16.

## 1. Pedido do dono que não terminou ou ficou pela metade

- **"tem que ficar exatamente à frente do alambrado"**: feito e conferido na faixa da casa em 93 estádios, 92 certos (412f510, 7d5ca00, só no meu ramo). Falta a **Vila Belmiro**, onde a faixa sai em cima das cadeiras. As faixas das visitantes foram conferidas só por conta, não no olho.
- **"em todos os estádios o espaço de pirotecnia está colocado?"**: agora sim, nas 105 cenas (7d5ca00, só no meu ramo). O espaço é calculado, não o dedicado que o dono pediu na sessão dos modelos. É curto (menos de 80 px) em setores da Arena do Grêmio, do Allianz Parque e da Vila Belmiro e na visitante do Mineirão.
- **Aplicar `pirotecnia_e_faixas.patch`**: aplicado (412f510), mas com a pirotecnia de d6c39a9. A sessão dos modelos mudou o arquivo depois ("deixe a pirotecnia mais próxima à arquibancada", 54d4161 e 132b505), e isso **ainda não está no meu ramo**.
- **Da missão de 25/12**, em nome do dono:
  - Auditoria: falta ler linha a linha `combate.js`, `ponte.js` e `bonecos3*.js`. Ficou pra depois do ramo da luta, que mexe neles.
  - Arredores no celular: conferido só em celular simulado.

## 2. Pergunta ao dono sem resposta

As quatro primeiras são as "escolhas de regra", feitas em 25/12. Nada foi mexido em nenhuma.

1. **Promoção:** um membro que perde força pra sempre (por sequela ou por passar dos 35) nunca mais é promovido, porque a promoção pede a força máxima do cargo. Fica assim, ou passa a valer a força máxima daquela pessoa?
2. **Invadir a sede "na marra":** quando a torcida rival não tem material guardado, a tela diz que lá só tem o cofre, mas na marra o cofre nunca vem e a invasão sempre dá errado. Tiro a opção, ou a vitória leva o cofre?
3. **Campeão do Equador:** hoje é o líder da primeira fase; o documento de formatos diz que é quem ganha o hexagonal final. Qual vale?
4. **Clube de fora com dois jogos na mesma hora:** acontece em algumas semanas, quando a copa do país cai na semana da copa continental. Posso mudar as datas da copa do país?
5. **Posso preparar o ramo da luta pra entrar no jogo?** Perguntado em 25, 26 e 28/12.
6. **Emboscada no posto (ramo da luta):** a dificuldade está boa? Nos testes daquele ramo, jogar a bomba primeiro venceu 21 de 24 brigas, e descer pelas duas pontas do ônibus, 6 de 24.
7. **Quantos quadros por segundo aparecem no seu celular?** Pedi com `cenario3d/jogo.html?quadros=1` e com `ferramentas/estadios/teste3d.html` (Maracanã, maior torcida). Para o PC a resposta veio pela sessão principal: 1 quadro, antes do modo sem placa.

O aviso de que fugir da defesa custa o mesmo que descer e perder (só o texto foi corrigido) também ficou sem comentário dele. Se a ideia era fugir sair mais barato, é número pra ele mudar.

## 3. Pronto mas não ligado no jogo

- **No meu ramo, esperando a junção** (412f510 e 7d5ca00, já junto com 7d94fb16, 27 de 27 testes): a pirotecnia no jogo assistido, as faixas no alambrado, as festas da arquibancada em 3D e a briga nos arredores que não acabava.
- **`claude/luta-dinamica`**: ver embaixo.
- **O estádio por dentro em 3D** (`estadio3d.js` e `estadio_por_dentro_3d.patch`, no ramo dos modelos): **não apliquei**. O remendo não aplica mais, porque o `jogo2d.js` mudou em volta. É uma importação só, e a sessão dos modelos vai refazer junto com o modo sem placa. Aplicar antes não serve: são de 0,8 a 3 milhões de triângulos por quadro.
- **Medidor de quadros** `?quadros=1`: está no jogo, mas só aparece com o parâmetro, de propósito.
- Nada pra guardar no rascunho nem na máquina: só fotos e roteiros de conferência.

### O ramo `claude/luta-dinamica`

- **O que traz** (54 commits, 21 a 23/12): a briga em bloco e mais dinâmica; a escolha do bote; a PM que chega de dois em dois e aparta; a bomba com dois círculos; as camisas de organizada, os cabelos, as tatuagens e a farda nova da PM; e, no Blender, o bar, a sede, a subsede, as tretas, as emboscadas e as lojas do assalto.
- **O que conflita hoje:** 48 arquivos. Tirando o carimbo `?v=`, são 48 trechos em 24 arquivos; em 25/12 eram 12 em 10. **O pior é o `briga3d.js`, com 16 trechos.** O `jogo.js` tem 7, mas é gerado e se resolve pela fonte.
- **O nó do `briga3d.js`:** os dois lados têm um modo pra PC sem placa. O de lá é o `leve` (`leve3d.js`); o do jogo é o `processador`. Têm também cada um o seu `vigiar`. Fica um só, e eu ficaria com o `processador`, que é o medido pro PC do dono.
- **O que falta:** o sim do dono (perguntas 5 e 6); o preparo; levar pras cenas dele as peças novas; adiar as roupas pra primeira briga, porque hoje entram na abertura do jogo; e rodar o grupo `estadios` do teste, que não rodei na cópia. O ramo soma uns 88 MB.
- **A junção de teste de 25/12** passou no resto dos testes, mas já não vale: o jogo mudou muito desde então.

## 4. O que espera outra sessão, e o que esperam de mim

**Eu espero:**
- **Principal:** juntar o meu ramo.
- **Estádios:** a linha `frente` da Vila Belmiro, que passa no meio das cadeiras; refazer as três variações do Castelão (`@ceara`, `@fortaleza@ceara`, `@ceara@fortaleza`), que ficaram velhas; o espaço dedicado da pirotecnia nas fichas.
- **Modelos:** o estádio por dentro com o modo sem placa.

**Esperam de mim:**
- **Modelos:** trazer de novo o ramo deles (a pirotecnia encostada; hoje junta sem conflito com o meu); passar a hora do jogo pra cena assistida, pra abrir de noite; o instrumento e a bandeira de bambu das peças na mão dos bonecos.
- **Arredores:** a câmera e o toque na rua em ladeira (pedido 3), que depende da medida num celular de verdade.

**`pedidos-ao-motor.md`, um a um:**

| Pedido | Estado |
|---|---|
| 1. O bonde que trava na grade | no jogo (b23dbe8) |
| 2. O 3D pesado no celular | no jogo (b23dbe8); falta medir em celular |
| 3. A rua em ladeira | aberto, espera a medida |
| 4. A briga nos arredores que não acaba | feito, só no meu ramo (412f510). Quem fugia empurrava a linha da PM pra sempre. Antes, 5 de 28 sem fim; depois, 0 de 38, no mapa do Allianz Parque |

## 5. Defeito conhecido, provisório ou estimado que está no jogo hoje

**Somem quando o meu ramo entrar:**
- O mosaico, o mosaico 3D, o bandeirão, os trapos e o papel picado aparecem planos, não em 3D.
- Umas 4 em 52 brigas nos arredores não acabam.

**Continuam:**
- **Bonde que não chega:** em muitos estádios o cordão da PM fecha a passagem. Nos três que olhei, o ataque derruba uma grade e recua. Tratei como regra; o dono não foi perguntado.
- **Serra Dourada:** sobra uma pessoa presa na chegada com 670 pessoas. É de 25/12 e não medi de novo.
- **Estádios genéricos** (`estadio-10`, `-20`, `-40`): os 248 clubes de fora do Brasil jogam em três fotos iguais.
- **Mapa de Goiânia:** o estádio antigo continua pintado, sem nome, e a Serrinha e o OBA não aparecem.
- **Letras do Google:** a única coisa que ainda vem de site de fora. Sem elas, o jogo abre com a letra do aparelho.
- **Números estimados:** a capacidade da Curuzu, 16.200, porque as fontes divergem (há 16.700); o corte de 25 quadros por segundo pra baixar a qualidade; os 45 e 28 bonecos inteiros dos níveis de baixo; os 8 segundos do fugitivo cercado (este no meu ramo).
- **Velocidade:** nada do que fiz foi medido em celular de verdade nem no PC do dono. A pirotecnia e as festas em 3D não foram medidas em velocidade.

## 6. O próximo passo

1. Trazer de novo o ramo dos modelos, com a pirotecnia encostada, e conferir contra o meu conserto da quina, que mexe no mesmo lugar.
2. Medir a pirotecnia e as festas em 3D no modo sem placa, que é o do PC do dono, e aliviar se pesar.
3. Se o dono disser sim, preparar o ramo da luta. Quanto antes, melhor: em três dias os trechos em conflito foram de 12 pra 48.
