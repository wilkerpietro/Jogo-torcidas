## Peças pras frentes dos estádios (28/12)

**O pedido.** A sessão dos estádios pediu, em nome do dono, o cardápio novo de artefatos pra aplicar nas frentes das fachadas, e listou o que faltava.

**Resposta curta.** As 127 peças eram o cardápio mais novo. Agora são 176 (mais as da festa e as árvores, nas seções delas): entraram 49, todas em `ferramentas/modelos/fachada.py`. Estão em `cenario3d/dados/pecas3d/` e se usam como as outras.

**Pra trazer:** `cenario3d/img/texturas/pecas.webp`, `cenario3d/js/pecas3d.js` e a pasta `cenario3d/dados/pecas3d/` **inteira, juntos**. A folha de texturas foi rearrumada: peça velha com folha nova (ou o contrário) sai com a textura trocada.

### As regras de montagem

- Metros. Frente no +X, largura em Y, chão em 0. `medida` abaixo = largura × altura (profundidade quando importa).
- Peça de parede tem a parede em x = 0 e sai pra frente.
- **Quatro peças pedem altura (`y`) de quem usa**, porque a origem está na própria peça: as `placa_*` (origem no meio da placa), `braco_luz` (no meio da chapa de fixação) e `ar_condicionado` (no fundo da caixa). Sem altura, ficam no chão. A `concertina` é a quarta: vai no topo do muro. Se a chave `pecas` da ficha é só `[nome, u, v, rumo, cores]`, falta nela um campo de altura.
- Módulo se repete em largura: `cerca_tubo`, `cerca_ripa`, `tapume` de 3 em 3 m; `concertina` de 2 em 2; `toldo_lona` e `marquise_telha` de 4 em 4.
- Portão com número = portão + `placa_portao_N` em cima dele (1 a 8). Sem a placa, é o portão sem número.
- `fiacao_30` tem a origem no **meio do vão** e corre ao longo do X: um poste a 15 m pra cada lado, com o mesmo rumo do fio.
- `poste_rede` e `poste_trafo` têm a luminária no +Y (a 2 m) e os fios em X: o +Y fica virado pra rua.
- `cor` e `cor2` pintam o que a tabela diz. Sem cor, vale a de fábrica.

### A lista

| Peça | Medida (m) | `cor` / `cor2` (de fábrica) | Triângulos |
|---|---|---|---|
| `portao_correr_4`, `portao_correr`, `portao_correr_6` | vão de 4, 5 e 6 × 3, com pilares | chapa (#3f6f9a) | 628 a 756 |
| `portao_folhas_4`, `portao_folhas` | vão de 4 e 5 × 3, com pilares | chapa (#3f6f9a) | 832 e 896 |
| `portao_grade` | 5 × 2,6 | tubo (#2f6b45) | 628 |
| `cerca_tubo` | 3 × 2,4 | tubo (#2f6b45) | 260 |
| `cerca_ripa` | 3 × 2,4 | ripa (#dcdcd6) | 288 |
| `concertina` | 2, rolo de 0,5 | não muda | 686 |
| `tapume` | 3 × 2,2 | compensado (#c08d57) | 184 |
| `grades_pilha` | 2,2 × 1,1 (oito gradis) | não muda | 384 |
| `guiche` | 1 × 2,25 | não muda | 296 |
| `guiches` | 3,7 × 2,4 (três, com letreiro BILHETERIA) | não muda | 880 |
| `porta_enrolar`, `porta_enrolar_aberta` | 3 × 2,8 | chapa (#9aa3aa) | 236 e 98 |
| `toldo_lona` | 4, sai 1,3; beira a 2,3 | listras (#1d4e9e / #f0efe9) | 148 |
| `marquise_telha` | 4, sai 1,55; beira a 2,6 | não muda | 242 |
| `ar_condicionado` | 0,9 × 0,6 | não muda | 316 |
| `braco_luz` | sai 2 | não muda | 152 |
| `poste_rede`, `poste_trafo` | 9 de altura, cruzeta de 2 | não muda | 486 e 836 |
| `fiacao_30` | vão de 30, fios até 8,7 | não muda | 434 |
| `poste_calcada` | 5,4 de altura | não muda | 184 |
| `torre_trelica` | 31 de altura, painel de 6 × 4 | não muda | 3.556 |
| `torre_concreto` | 45 de altura, painel de 8 × 5 | não muda | 4.258 |
| `mastros` | trio, 4,4 × 9,5 | bandeiras de fora / do meio (#1d4e9e / #f0efe9) | 449 |
| `totem_entrada` | 1,5 × 4,2 | fundo (#1d4e9e) | 112 |
| `palmeira_imperial` | 13,9 de altura, copa de 8 | não muda | 642 |
| `arvore_gola` | 5,75 de altura, copa de 4 | não muda | 371 |
| `floreira` | 3,1 × 1 | não muda | 96 |
| `banco_concreto` | 2 × 0,47 | não muda | 132 |
| `bicicletario_baixo` | 2,5 × 0,43 | não muda | 500 |
| `caixa_dagua` | 1,5 × 1,07 | não muda | 494 |
| `motos_fila` | cinco motos, 4,15 × 1,4 | pintura (#8d1a16 / #23262b) | 9.704 |
| `placa_portao_1` a `placa_portao_8` | 1,66 de largura | não muda | 46 |
| `placa_visitante`, `placa_bilheteria`, `placa_saida`, `placa_entrada`, `placa_socios`, `placa_imprensa`, `placa_arquibancada` | 1,5 a 2,3 de largura | não muda | 46 |

**Peso.** `motos_fila` é a mais pesada: uma ou duas por frente. A `concertina` custa 343 triângulos por metro: 100 m de muro são 34 mil, então ponha só no trecho que a câmera vê.

**Marca.** Nenhuma. Letreiro só com texto genérico.

**O que mudou por baixo.** As peças com mais de 32 m não cabiam no formato (milímetro em 16 bits): o arquivo delas traz `mm: 2` e o `pecas3d.js` multiplica. O endereço da folha agora leva a versão, pra o navegador não misturar a velha com peça nova. A copa das árvores é folha recortada, vista dos dois lados.

**Conferido.** As 176 peças exportaram sem erro. As novas foram vistas no three.js, no olho. Duas cenas já publicadas (`rua-a` e `bairro-f4-a`) abriram no jogo com o módulo novo, e a `f4-a` foi gerada e rendida de novo no Blender com a folha nova, sem erro. As outras cenas não foram reabertas: levam cópia própria da folha e não mudaram.

**Falta.** Ver as peças encostadas numa fachada de verdade (é da sessão dos estádios) e medir os quadros no celular.
