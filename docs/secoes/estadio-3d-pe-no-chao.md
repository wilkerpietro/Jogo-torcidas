## Estádio em 3D: ninguém no telhado, nenhuma grade no ar (29/12/2026)

**O pedido.** O dono: "tem torcedores em cima da casinha que fica no meio da arquibancada do barradão e tem disciplinadores voadores também".

**A causa.** A altura do chão vinha de uma foto de profundidade tirada de cima, com tudo que está sobre o degrau: o teto da cabine, o muro e o parapeito contavam como lugar. E cada módulo de grade, de quase 3 m, tomava a altura de um ponto só: na ladeira do degrau a outra ponta ficava no ar.

**O que mudou**
- `estadio3d.js`: uma segunda foto, só da malha da arquibancada. Onde as duas não batem há uma peça em cima do degrau, e ali ninguém senta. Também saem a mureta e o lugar sem degrau. Quem luta ou torce pisa no degrau (`pe`), não em cima do muro.
- `bonecos3_cena.js` (**aviso ao motor**: `apoiarGrade`, `gradesDeFerro` e uma linha em `entrarEm`): com `chaoDaGrade`, cada pedaço apoia as duas pontas e acompanha a descida. Onde o chão dá um salto ele se parte em menores; o que nem assim apoia não aparece. Sem `chaoDaGrade` (rua, praça, bar), nada muda.

**Conferido nos 94 estádios** (`ferramentas/modelos/conferir_pes.mjs`)
- Gente: antes, 60.442 de 1.641.111 lugares sobre peça ou sem degrau; agora 29, todos com diferença entre 30 e 35 cm.
- Grade: antes, 2.680 de 3.923 módulos com ponta a mais de 30 cm do chão; agora nenhum pedaço.
- Visto em imagem só o Barradão: a cabine, as duas divisórias da visitante e dois escanteios.
- Velocidade sem placa, Barradão: junto da torcida 14 a 19 quadros, campo 11 a 24 (a medida varia de uma vez pra outra; sem a mudança, 15 e 17). Briga na arquibancada, 15.
- Pacote, páginas e cenas: 13 de 13.

**Falta.** A grade que não aparece ainda barra quem passa: no tabuleiro ela existe. No Independência é quase metade. Quem desenha o traçado é o gerador (`marcadores`, `estadio_lowpoly.mjs`): **pedido à sessão dos estádios**, encurtar a grade do escanteio até onde há chão.

### A lista, estádio por estádio

| Estádio | Gente sobre peça, antes | Módulos de grade | Com ponta no ar, antes | Grade que não aparece agora |
|---|---|---|---|---|
| nilton-santos | 4422 | 50 | 11 | 1% |
| maracana | 2231 | 94 | 83 | 2% |
| amigao | 2075 | 68 | 49 | 6% |
| allianz-parque | 2010 | 78 | 63 | 16% |
| independencia | 1993 | 37 | 16 | 48% |
| castelao-ma | 1763 | 68 | 53 | 4% |
| almeidao | 1675 | 70 | 50 | 6% |
| brinco-de-ouro | 1658 | 30 | 28 | 10% |
| heriberto-hulse | 1470 | 42 | 24 | 14% |
| castelao | 1367 | 84 | 66 | 5% |
| barradao | 1151 | 51 | 48 | 5% |
| ilha-do-retiro | 1099 | 44 | 36 | 7% |
| da-ressacada | 1058 | 46 | 26 | 9% |
| vila-belmiro | 995 | 31 | 23 | 32% |
| beira-rio | 910 | 76 | 71 | 6% |
| couto-pereira | 906 | 49 | 46 | 23% |
| arena-fonte-nova | 902 | 59 | 40 | 9% |
| centenario | 899 | 23 | 18 | 7% |
| alfredo-jaconi | 894 | 34 | 30 | 10% |
| moises-lucarelli | 888 | 50 | 32 | 5% |
| arena-mrv | 855 | 90 | 74 | 11% |
| albertao | 787 | 61 | 41 | 8% |
| aflitos | 735 | 41 | 34 | 9% |
| novelli-junior | 725 | 29 | 10 | 4% |
| colosso-da-lagoa | 710 | 24 | 20 | 6% |
| mangueirao | 702 | 47 | 42 | 9% |
| moca-bonita | 686 | 22 | 15 | 11% |
| caninde | 674 | 30 | 27 | 11% |
| jorge-ismael-de-biasi | 667 | 42 | 29 | 5% |
| arena-da-baixada | 665 | 85 | 80 | 9% |
| serejao | 662 | 55 | 47 | 5% |
| primeiro-de-maio | 652 | 34 | 24 | 10% |
| romeirao | 642 | 46 | 39 | 9% |
| jayme-cintra | 633 | 23 | 16 | 17% |
| bento-freitas | 608 | 39 | 33 | 12% |
| arruda | 602 | 32 | 29 | 6% |
| jonas-duarte | 597 | 54 | 26 | 7% |
| germano-kruger | 596 | 18 | 18 | 17% |
| morumbi | 588 | 74 | 60 | 7% |
| arena-joinville | 581 | 54 | 35 | 8% |
| arena-do-gremio | 572 | 83 | 74 | 13% |
| vila-capanema | 558 | 17 | 7 | 6% |
| rei-pele | 534 | 62 | 24 | 5% |
| anacleto-campanella | 528 | 23 | 15 | 13% |
| dutrinha | 522 | 17 | 11 | 21% |
| maiao | 508 | 33 | 23 | 24% |
| serrinha | 497 | 15 | 5 | 11% |
| junco | 495 | 40 | 18 | 9% |
| arena-conda | 493 | 38 | 11 | 7% |
| barao-de-serra-negra | 481 | 47 | 26 | 5% |
| sao-januario | 475 | 61 | 27 | 11% |
| alfredo-de-castilho | 461 | 36 | 21 | 4% |
| serra-dourada | 457 | 75 | 69 | 4% |
| batistao | 437 | 46 | 33 | 7% |
| frei-epifanio | 431 | 21 | 12 | 12% |
| ulrico-mursa | 429 | 18 | 6 | 18% |
| orlando-scarpelli | 429 | 35 | 28 | 7% |
| lacerdao | 415 | 14 | 6 | 6% |
| santa-cruz | 410 | 64 | 46 | 12% |
| nabi-abi-chedid | 375 | 21 | 9 | 8% |
| bezerrao | 371 | 24 | 14 | 6% |
| fumeirao | 362 | 31 | 13 | 5% |
| nogueirao | 352 | 58 | 22 | 3% |
| arena-das-dunas | 331 | 76 | 45 | 22% |
| boca-do-lobo | 320 | 19 | 11 | 11% |
| zama-maciel | 310 | 15 | 8 | 15% |
| arena-pantanal | 291 | 56 | 36 | 7% |
| marizao | 288 | 22 | 8 | 5% |
| bernardo-rubinger-de-queiroz | 279 | 30 | 11 | 9% |
| bruno-daniel | 275 | 29 | 8 | 3% |
| do-cafe | 259 | 50 | 32 | 4% |
| passo-dareia | 256 | 16 | 9 | 27% |
| conselheiro-galvao | 243 | 19 | 13 | 23% |
| joia-da-princesa | 233 | 58 | 33 | 5% |
| antonio-accyoly | 229 | 35 | 16 | 0% |
| raulino-de-oliveira | 229 | 31 | 23 | 10% |
| giulite-coutinho | 228 | 22 | 17 | 14% |
| oba | 221 | 25 | 19 | 8% |
| carlos-zamith | 205 | 20 | 14 | 10% |
| etelvino-mendonca | 203 | 30 | 26 | 9% |
| cornelio-de-barros | 194 | 22 | 12 | 2% |
| curuzu | 193 | 31 | 12 | 5% |
| godofredo-cruz | 190 | 32 | 23 | 17% |
| da-colina | 168 | 50 | 18 | 10% |
| ary-de-oliveira-e-souza | 161 | 33 | 16 | 6% |
| presidente-vargas | 156 | 54 | 34 | 11% |
| mineirao | 152 | 81 | 68 | 4% |
| joaquim-portugal | 136 | 14 | 6 | 13% |
| frasqueirao | 107 | 24 | 18 | 2% |
| willie-davids | 91 | 38 | 17 | 5% |
| neo-quimica-arena | 78 | 33 | 33 | 0% |
| zinho-de-oliveira | 71 | 20 | 12 | 20% |
| limeirao | 10 | 58 | 40 | 3% |
| do-souza | 10 | 17 | 10 | 14% |
