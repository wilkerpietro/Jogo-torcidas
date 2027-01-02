/* Dicionário da fatia "menu": a tela inicial, as Configurações, o
   cofre visto do menu, a seleção de torcida (os três passos) e o HTML
   estático do index.html. Ver docs/I18N.md. */
TO.i18n.registrar({
  /* ---------- menu principal (index.html) ---------- */
  'Organizada':      {es:'Organizada',      en:'Organizada'},
  'Continuar':       {es:'Continuar',       en:'Continue'},
  'Novo jogo':       {es:'Nuevo juego',     en:'New game'},
  'Carregar jogo':   {es:'Cargar partida',  en:'Load game'},
  'Configurações':   {es:'Configuración',   en:'Settings'},
  'Conquistas':      {es:'Logros',          en:'Achievements'},
  'Créditos':        {es:'Créditos',        en:'Credits'},
  'v0.4.0 · o feed é o jogo': {es:'v0.4.0 · el feed es el juego', en:'v0.4.0 · the feed is the game'},

  /* ---------- configurações ---------- */
  'Idioma': {es:'Idioma', en:'Language'},
  'O idioma vale pro jogo inteiro neste navegador. As mensagens que um save já tinha continuam na língua em que foram escritas.':
    {es:'El idioma vale para todo el juego en este navegador. Los mensajes que una partida guardada ya tenía siguen en el idioma en que fueron escritos.',
     en:'The language applies to the whole game in this browser. Messages a saved game already had stay in the language they were written in.'},

  /* ---------- cofre visto do menu ---------- */
  'O save guardado não abriu — pode ser de outra versão do jogo.':
    {es:'La partida guardada no abrió: puede ser de otra versión del juego.',
     en:"The saved game didn't open — it may be from another version of the game."},
  'Não deu pra importar: {motivo}': {es:'No se pudo importar: {motivo}', en:"Couldn't import: {motivo}"},
  'Este navegador não guarda o save.': {es:'Este navegador no guarda la partida.', en:"This browser doesn't keep saved games."},
  'Nenhuma vaga ocupada neste navegador. Dá pra trazer um save de arquivo ou de texto aqui embaixo.':
    {es:'No hay ninguna ranura ocupada en este navegador. Puedes traer una partida desde un archivo o desde texto aquí abajo.',
     en:'No slot is in use in this browser. You can bring a save from a file or from text down here.'},
  'Autosave':  {es:'Autoguardado', en:'Autosave'},
  'Vaga {n}':  {es:'Ranura {n}',   en:'Slot {n}'},
  'semana {s} de {a}': {es:'semana {s} de {a}', en:'week {s} of {a}'},
  'Jogar':     {es:'Jugar',        en:'Play'},
  'Esse save não abriu — pode ser de outra versão.':
    {es:'Esa partida no abrió: puede ser de otra versión.', en:"That save didn't open — it may be from another version."},
  'De fora do navegador': {es:'Desde fuera del navegador', en:'From outside the browser'},
  'arquivo .json ou texto compactado': {es:'archivo .json o texto comprimido', en:'.json file or compressed text'},
  'De arquivo': {es:'Desde archivo', en:'From file'},
  'De texto':   {es:'Desde texto',   en:'From text'},
  'Cole o texto do save.': {es:'Pega el texto de la partida.', en:'Paste the save text.'},
  'Colar um save': {es:'Pegar una partida', en:'Paste a save'},
  'Não deu: {motivo}': {es:'No se pudo: {motivo}', en:"Didn't work: {motivo}"},
  'as vagas deste navegador': {es:'las ranuras de este navegador', en:"this browser's slots"},

  /* ---------- seleção de torcida ---------- */
  'Seleção de torcida':     {es:'Selección de barra',     en:'Choose your firm'},
  'O presidente da torcida':{es:'El presidente de la barra', en:"The firm's president"},
  'Selecionar torcida':     {es:'Elegir barra',           en:'Choose firm'},
  'Começar a partida':      {es:'Empezar la partida',     en:'Start the game'},
  'Voltar ao menu':         {es:'Volver al menú',         en:'Back to menu'},
  'escolha ao lado':        {es:'elige al lado',          en:'pick one alongside'},
  'passo 4 de 4 · {nome} · quem é o presidente':
    {es:'paso 4 de 4 · {nome} · quién es el presidente', en:"step 4 of 4 · {nome} · who's the president"},
  'passo 3 de 4 · {nome} · o modo de jogo':
    {es:'paso 3 de 4 · {nome} · el modo de juego', en:'step 3 of 4 · {nome} · game mode'},
  'passo 1 de 4 · país, liga e clube · {n} clubes em 10 países':
    {es:'paso 1 de 4 · país, liga y club · {n} clubes en 10 países', en:'step 1 of 4 · country, league and club · {n} clubs in 10 countries'},
  'passo 2 de 4 · {nome} · escolha a torcida':
    {es:'paso 2 de 4 · {nome} · elige la barra', en:'step 2 of 4 · {nome} · choose the firm'},
  'Modo de jogo': {es:'Modo de juego', en:'Game mode'},
  'Modo rápido': {es:'Modo rápido', en:'Quick mode'},
  'Modo detalhista': {es:'Modo detallista', en:'Detailed mode'},
  'O jogo a jogo: calendário do clube, caravanas, brigas, membros e caixa.':
    {es:'Partido a partido: el calendario del club, las caravanas, las peleas, los miembros y la caja.', en:"Game by game: the club's calendar, caravans, fights, members and cash."},
  'A diretoria manda mensagem sugerindo os ataques aos rivais':
    {es:'La directiva manda mensajes sugiriendo los ataques a los rivales', en:'The board messages you suggesting attacks on rivals'},
  'Os rivais podem atacar a gente': {es:'Los rivales nos pueden atacar', en:'Rivals can attack us'},
  'Diplomacia, festas e assaltos chegam como mensagem':
    {es:'Diplomacia, fiestas y asaltos llegan como mensaje', en:'Diplomacy, parties and robberies arrive as messages'},
  'Sem domínio de bairros, sem pixação e sem reunião mensal':
    {es:'Sin dominio de barrios, sin pintadas y sin reunión mensual', en:'No neighbourhood control, no graffiti and no monthly meeting'},
  'O jogo inteiro: tudo do rápido e a disputa pela cidade.':
    {es:'El juego entero: todo lo del rápido y la disputa por la ciudad.', en:'The whole game: everything in quick mode plus the fight for the city.'},
  'A cidade em bairros, com domínio de cada torcida':
    {es:'La ciudad en barrios, con el dominio de cada barra', en:'The city split into neighbourhoods, each with its controlling firm'},
  'Pixações, recrutamento por bairro e ação social':
    {es:'Pintadas, reclutamiento por barrio y acción social', en:'Graffiti, recruiting by neighbourhood and community action'},
  'Os alvos de domínio do mês': {es:'Los objetivos de dominio del mes', en:"The month's control targets"},
  'A reunião mensal da diretoria na sede': {es:'La reunión mensual de la directiva en la sede', en:'The monthly board meeting at the HQ'},
  'O modo fica no save: não dá pra trocar depois que a partida começa.':
    {es:'El modo queda en la partida guardada: no se puede cambiar después de empezar.', en:"The mode is saved with the game: it can't be changed once the game starts."},
  'Você é o presidente da <b>{nome}</b>. É o seu boneco que desce nas cenas — quando ele estiver preso, ferido ou fora da escalação, você assume o membro mais forte que estiver de pé.':
    {es:'Eres el presidente de <b>{nome}</b>. Es tu muñeco el que baja a las escenas: cuando esté preso, herido o fuera de la convocatoria, controlas al miembro más fuerte que siga en pie.',
     en:"You are the president of <b>{nome}</b>. Your figure is the one who goes down into the scenes — when he's jailed, injured or left out, you take over the strongest member still standing."},
  'nome do presidente': {es:'nombre del presidente', en:"president's name"},
  'Sortear outro':      {es:'Sortear otro',          en:'Draw another'},
  'Onde você torce':    {es:'Dónde alientas',        en:'Where you support'},
  'País':  {es:'País',  en:'Country'},
  'Liga':  {es:'Liga',  en:'League'},
  'Clube': {es:'Club',  en:'Club'},
  '{n} clubes': {es:'{n} clubes', en:'{n} clubs'},
  'sem torcidas': {es:'sin barras', en:'no firms'},
  'sem torcida':  {es:'sin barra',  en:'no firm'},
  'clube ou cidade…': {es:'club o ciudad…', en:'club or city…'},
  '{cidade} - {uf} · fundada em {ano}': {es:'{cidade} - {uf} · fundada en {ano}', en:'{cidade} - {uf} · founded in {ano}'},
  'Escolha uma das torcidas acima pra ver a ficha.':
    {es:'Elige una de las barras de arriba para ver la ficha.', en:'Pick one of the firms above to see its sheet.'},
  'Divisão':          {es:'División',          en:'Division'},
  'Estádio':          {es:'Estadio',           en:'Stadium'},
  'Aliados / Rivais': {es:'Aliados / Rivales', en:'Allies / Rivals'},
  'Rivalidade máxima':{es:'Rivalidad máxima',  en:'Top rivalry'},

  /* ---------- a coluna de navegação ---------- */
  'Feed':           {es:'Feed',            en:'Feed'},
  'Sala do presidente': {es:'Despacho del presidente', en:"President's office"},
  'Financeiro':     {es:'Finanzas',        en:'Finances'},
  'Calendário':     {es:'Calendario',      en:'Calendar'},
  'Competições':    {es:'Competiciones',   en:'Competitions'},
  'Ranking':        {es:'Ranking',         en:'Ranking'},
  'Diplomacia':     {es:'Diplomacia',      en:'Diplomacy'},
  'Notícias':       {es:'Noticias',        en:'News'},
  'Jogo':           {es:'Partida',         en:'Game'},
  'Menu principal': {es:'Menú principal',  en:'Main menu'},
  'Mapa da cidade': {es:'Mapa de la ciudad', en:'City map'},

  /* ---------- o dia de jogo e o relatório (index.html) ---------- */
  'Velocidade da cena': {es:'Velocidad de la escena', en:'Scene speed'},
  'PM': {es:'Policía', en:'Police'},
  'O golpe vira sozinho pro rival mais perto e sempre entra':
    {es:'El golpe gira solo hacia el rival más cercano y siempre entra', en:'The blow turns to the nearest rival on its own and always lands'},
  'Bater':    {es:'Golpear',  en:'Hit'},
  '· Defender':{es:'· Defender', en:'· Block'},
  '· Agarrar': {es:'· Agarrar',  en:'· Grab'},
  '· Chamar':  {es:'· Llamar',   en:'· Rally'},
  'Pedra':    {es:'Piedra',   en:'Stone'},
  'Bomba':    {es:'Bomba',    en:'Bomb'},
  'Recuar':   {es:'Retroceder', en:'Fall back'},
  'Fugir':    {es:'Huir',     en:'Flee'},
  'Câmera':   {es:'Cámara',   en:'Camera'},
  'Perto do líder ou a cena inteira do alto':
    {es:'Cerca del líder o la escena entera desde arriba', en:'Close to the leader or the whole scene from above'},
  'Entrar pelo portão': {es:'Entrar por el portón', en:'Go in through the gate'},
  'Fim da noite':       {es:'Fin de la noche',     en:'End of the night'},
  'Voltar pra sede':    {es:'Volver a la sede',    en:'Back to HQ'},
  'Retrospectiva':      {es:'Resumen del año',     en:'Year in review'}
});
