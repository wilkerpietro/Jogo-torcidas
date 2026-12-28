## O quarteirão do estádio é da sessão dos estádios (28/12/2026)

**O pedido.** O dono, na sessão dos arredores: "A modelagem do quarteirão do estádio é toda da sessão modelagem dos estádios, ok?".

**Como fica a divisão**
- **Sessão dos estádios**: tudo o que está no mesmo quarteirão do estádio: ele, a fachada, os muros, as entradas, os ginásios, as casas e os prédios vizinhos dele e a calçada em volta.
- **Sessão dos arredores**: as ruas (o asfalto e a pintura), a calçada e a primeira fileira de casas do outro lado, a cauda da visitante, o contorno e as chegadas.

**O que já estava feito no quarteirão, e passa pra sessão dos estádios como está**
- **Presidente Vargas**: em `arredores/fontes/estadio-presidente-vargas/`, os arquivos `pv_quarteirao.py` (as casas, o condomínio e a Federação) e `pv_ex.py` (o ginásio, os muros e as três
  entradas em arco), e as calçadas `gin`, `laranja` e `cauda` de `pv_chao.py`. Os números das casas são 1201 a 1206 e de 1401 pra cima. Lido nas faixas do Street View; falta comparar foto e jogo.
- **Vila Belmiro**: `vila_ex.py` (as fachadas do estádio) e as calçadas `est_s`, `est_o`, `est_n` e `est_l` de `vila_chao.py`.

**Pedido à sessão dos estádios**: os dois lados saem no mesmo `.casa_a_casa.json` e no mesmo `.chao.json`, gerados pelo `monta.sh`. Mexer nas fontes e rodar o `monta.sh`, e não editar o `.json` à mão, pra
os ramos juntarem sem perder nada.
