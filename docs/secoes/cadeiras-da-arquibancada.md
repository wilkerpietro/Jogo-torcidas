## Cadeiras da arquibancada: a normal, a recolhível e o assento sem encosto (28/12/2026)

**O pedido.** "Faça o modelo da cadeira recolhível e da cadeira normal pra gente aplicar nas arquibancadas que tem isso", com duas fotos. Depois: "coloque o assento sem encosto", com a foto do assento baixo.

**O que ficou pronto** (`ferramentas/modelos/cadeiras.py`, no catálogo do `pecas3d.js`):

| Peça | Medida (m) | Triângulos | Leve |
|---|---|---|---|
| `cadeira_concha` | 0,46 de largura × 0,39 de altura, direto no degrau | 628 | `cadeira_concha_leve`: 92 |
| `assento_baixo` | o sem encosto: 0,43 de largura × 0,17 de altura, direto no degrau | 1.252 | `assento_baixo_leve`: 148 |
| `cadeira_recolhivel_aberta` | 0,50 × 0,86, assento a 0,42 | 1.544 | `cadeira_recolhivel_aberta_leve`: 160 |
| `cadeira_recolhivel_fechada` | a mesma, com o assento levantado | 1.544 | `cadeira_recolhivel_fechada_leve`: 160 |

**Pra sessão dos estádios aplicar**
- A frente (pra onde a pessoa olha) é o +X e o chão do degrau é y = 0. `cor` pinta o plástico (de fábrica: amarelo na concha, vermelho na recolhível, azul no assento sem encosto).
- Passo entre vizinhas: 0,50 m. A barra de alumínio da recolhível tem 0,50 e emenda nesse passo.
- Use `Pecas.espalhar([{ nome, x, y, z, rumo, cor }])`: uma chamada de desenho por material, com quantas cadeiras forem.
- **A conta.** Um setor de 5 mil cadeiras são 460 mil triângulos na concha leve e 800 mil na recolhível leve. É muito pro celular: ponha a detalhada só nas primeiras fileiras perto da câmera, a leve no
  meio, e no fundo do estádio fique com o que já existe.
- Cadeira vazia de estádio fica fechada. Aberta só onde tem gente, mais umas soltas.

**Conferido.** Vistas de frente, de trás e em cinco fileiras no three.js. Sem a marca do encosto da foto. Não foram postas em nenhum estádio: isso é da sessão dos estádios.
