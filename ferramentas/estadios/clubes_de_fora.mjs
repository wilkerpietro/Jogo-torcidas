/* OS CLUBES DE FORA DO BRASIL E O ESTÁDIO GENÉRICO DE CADA UM (29/12/2026). O dono: "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso". O jogo acha o estádio pela lista `clubes` da
   ficha; sem ela, a partida caía na cena certa pelo tamanho, mas a chegada não. A régua é a do jogo (`faixaDoEstadio`): até 15 mil lugares, 10; até 32 mil, ou sem capacidade, 20; acima, 40.
   Tirada de `TO.dados.times`. Clube novo sem estádio próprio entra aqui; `ferramentas/estadios/conferir_clubes.mjs` diz se falta algum. */
const l = t => t.trim().split(/\s+/);
export const CLUBES_DE_FORA = {
  10: l(`
  barracas-central riestra almagro almirante-brown agropecuario brown-de-adrogue defensores-de-belgrano defensores-unidos deportivo-madryn deportivo-maipu deportivo-moron estudiantes-rc 
  estudiantes-ba gimnasia-mendoza guemes mitre racing-de-cordoba san-miguel san-telmo talleres-re tristan-suarez villa-dalmine acassuso argentino-de-merlo argentino-de-quilmes canuelas 
  colegiales comunicaciones deportivo-armenio dock-sud el-porvenir excursionistas fenix ituzaingo jj-urquiza laferrere midland sacachispas uai-urquiza villa-san-carlos deportivo-merlo 
  the-strongest real-tomayapo san-antonio palestino huachipato audax-italiano o-higgins nublense deportes-iquique union-la-calera deportes-limache cobreloa magallanes curico-unido 
  san-marcos-de-arica deportes-copiapo rangers santiago-morning deportes-recoleta san-luis barnechea deportes-santa-cruz aguilas-doradas alianza-fc envigado fortaleza-ceif la-equidad 
  llaneros jaguares bogota-fc tigres-fc orsomarso real-santander barranquilla-fc leones inter-de-palmira internacional-de-bogota real-cundinamarca independiente-del-valle mushuc-runa 
  libertad-equ libertad guarani-par nacional-par sportivo-ameliano general-caballero trinidense 2-de-mayo recoleta tembetary adt alianza-atletico los-chankas juan-pablo-ii 
  comerciantes-unidos ayacucho-fc alianza-universidad liverpool wanderers racing-uru cerro-largo progreso boston-river plaza-colonia miramar-misiones juventud river-plate-uru 
  montevideo-city-torque zamora academia-puerto-cabello portuguesa-ven `),
  20: l(`
  estudiantes belgrano instituto argentinos defensa-y-justicia tigre central-cordoba godoy-cruz union sarmiento independiente-rivadavia san-martin-sj all-boys arsenal atlanta central-norte 
  chacarita chaco-for-ever ferro gimnasia-jujuy gimnasia-y-tiro nueva-chicago patronato quilmes atletico-rafaela san-martin-tucuman temperley always-ready wilstermann aurora guabira 
  nacional-potosi independiente-petrolero universitario-de-vinto u-catolica cobresal union-espanola coquimbo-unido everton la-serena santiago-wanderers deportes-concepcion u-de-concepcion 
  deportes-antofagasta deportes-temuco once-caldas deportes-tolima bucaramanga deportivo-pasto deportivo-pereira boyaca-chico union-magdalena atletico-huila real-cartagena patriotas aucas 
  deportivo-cuenca delfin orense tecnico-universitario macara vinotinto manta olimpia sportivo-luqueno sporting-cristal sport-huancayo atletico-grau sport-boys utc defensor-sporting danubio 
  cerro caracas carabobo metropolitanos deportivo-la-guaira angostura ucv `),
  40: l(`
  boca-juniors river-plate racing independiente san-lorenzo velez gimnasia newell-s rosario-central talleres lanus banfield huracan platense atletico-tucuman aldosivi alvarado colon 
  los-andes deportivo-espanol bolivar blooming oriente-petrolero gv-san-jose abb real-oruro colo-colo universidad-de-chile atletico-nacional millonarios america-de-cali 
  independiente-medellin deportivo-cali junior santa-fe cucuta-deportivo boca-juniors-de-cali atletico-fc barcelona-sc emelec ldu-quito u-catolica-equ el-nacional cerro-porteno universitario 
  alianza-lima melgar cienciano cusco-fc deportivo-garcilaso penarol nacional-uru deportivo-tachira estudiantes-de-merida monagas rayo-zuliano anzoategui `)
};
