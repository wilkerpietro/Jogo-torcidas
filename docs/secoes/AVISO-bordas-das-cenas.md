## AVISO À SESSÃO PRINCIPAL: toda cena fecha a borda com cavaletes e grades (dono, 25/12/2026)

**O pedido, nas palavras dele.** "Avise a sessão principal que todas as cenas terão cavaletes e grades que limitarão as cenas nas respectivas bordas pro jogador entender que dali
não passa."

(O recado direto entre as sessões foi recusado pelo sistema, por isso ele está aqui.)

- **Já cuidadas neste ramo**: rua, praça, pista, bairros, CT e casa de piscina.
- **Faltam, com as outras sessões**: os arredores e os estádios; e, no `claude/luta-dinamica`, o bar, a subsede, a sede, as tretas, as emboscadas e as lojas do assalto.
- **As peças estão prontas**: `gradil_leve`, `gradil`, `cavalete`, `cavalete_placa`, `barreira` e `cone`, no three.js (`cenario3d/js/pecas3d.js`) e no Blender.
- **No Blender a borda sai sozinha**: `P.fechar_bordas(K, M)` antes do `K.terminar(...)` lê onde se anda e fecha cada boca. A barreira fica rente à beira do tabuleiro, atrás
  do ponto de fuga, então quem corre continua sumindo na ponta da rua.
