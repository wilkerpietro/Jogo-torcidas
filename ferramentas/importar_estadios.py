#!/usr/bin/env python3
"""
Importa os estadios do prototipo antigo para dados/estadios.js.

A planilha que gera dados/times.js traz o nome do estadio e a capacidade,
mas nao diz em que bairro ele fica — e sem isso nao da pra desenhar o mapa
da cidade nem dizer por onde o bonde passa. O prototipo antigo
(legado/unity/data.js) tem os 76 estadios com bairro e mandantes, entao ele
vira a fonte desse arquivo e de mais nada.

Os ids de cidade divergem entre os dois lados (o antigo chama 'salvador' o
que aqui e 'bahia'), mas a lista de bairros e identica nos trinta mapas.
E por ela que as pracas sao pareadas: conjunto de bairros igual, mesma
cidade. Nome nao serve — 'Campinas' virou 'Regiao de Campinas'.

    python3 ferramentas/importar_estadios.py
"""
import json, pathlib, re, sys, unicodedata

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FONTE = RAIZ / 'legado' / 'unity' / 'data.js'
SAIDA = RAIZ / 'dados' / 'estadios.js'

# O mesmo estadio com dois nomes. O legado escreve um, a planilha de times
# escreve o outro, e sem esta tabela o jogo desenha dois pinos pro mesmo
# gramado: o Rio ficava com quatro estadios pra tres campos, e Recife
# tambem. Nao e caso de acento (isso o identificador resolve) — sao nomes
# de verdade diferentes pra mesma praca de jogo.
APELIDOS = {
    'engenhao': ['Nilton Santos'],            # Botafogo
    'estadio-dos-aflitos': ['Aflitos'],       # Nautico
}


# A lotacao de verdade de estadio que nenhum clube da planilha aponta, e
# que o legado traz com numero de preenchimento. So entra aqui o que se
# sabe. (O Serra Dourada saiu daqui em 25/12/2026, com o estádio.)
# o clássico que tem casa própria, seja quem for o mandante: o Re-Pa no Mangueirão
CLASSICOS = {
    'mangueirao': [['remo', 'paysandu']],
}
CAPACIDADE = {
}


# A CISÃO DAS PRAÇAS DE VÁRIAS CIDADES (o dono, 01/10/2026: "agora as
# sedes das torcidas e os estádios tem que ficar obrigatoriamente na sua
# cidade"). O bairro de cada estádio é o da cidade do clube dele: o legado
# punha o Jonas Duarte (Anápolis) em Aparecida de Goiânia e o Dutrinha
# (Mixto, Cuiabá) no Alto da Serra, que virou Rondonópolis; e os bairros
# que mudaram de nome (Teresina I, Criciúma I...) ou saíram (Mesquita,
# Pouso Alegre) mudam aqui. O Estádio Regional (sem clube) fica na cidade
# do meio do Interior de Minas, Patos de Minas.
BAIRRO = {
    'albertao': 'Teresina I',
    'fumeirao': 'Arapiraca I',
    'etelvino-mendonca': 'Itabaiana I',
    'jonas-duarte': 'Anápolis',
    'estadio-regional': 'Patos de Minas I',
    'dutrinha': 'Tijucal',
    'giulite-coutinho': 'Nova Iguaçu',
    'heriberto-hulse': 'Criciúma I',
    'arena-conda': 'Chapecó I',
    'arena-joinville': 'Joinville I',
    'junco': 'Sobral I',
    'arena-romeirao': 'Juazeiro do Norte I',
    'cornelio-de-barros': 'Salgueiro I',
    'lacerdao': 'Caruaru I',
    'germano-kruger': 'Ponta Grossa I',
    'estadio-do-cafe': 'Londrina I',
    'maiao': 'Mirassol I',
    'santa-cruz': 'Ribeirão Preto I',
    'jorge-ismael-de-biasi': 'Novo Horizonte I',
}
# o id do legado que não é o nosso (o nome da praça, não o da capital)
RENOMEAR_PRACA = {'cuiaba': 'mato-grosso', 'campinas': 'regiao-de-campinas', 'florianopolis': 'litoral-catarinense',
                  'maceio': 'alagoas', 'salvador': 'bahia', 'meio_norte': 'maranhao', 'interior_de_mg': 'interior-de-minas'}
# O Estádio do Trabalhador não é de clube nenhum da praça: o do Volta
# Redonda é o Raulino de Oliveira (a lotação e o mandante saem de times.js)
TIRAR = {'estadio-do-trabalhador'}
NOVOS = [
    {'nome': 'Raulino de Oliveira', 'mapa': 'suburbio-carioca', 'bairro': 'Volta Redonda'},
    {'nome': 'Colosso da Lagoa', 'mapa': 'interior-do-rs', 'bairro': 'Erechim'},
    {'nome': 'Boca do Lobo', 'mapa': 'interior-do-rs', 'bairro': 'Pelotas II'},
    {'nome': 'Willie Davids', 'mapa': 'interior-do-pr', 'bairro': 'Maringá I'},
    {'nome': 'Jayme Cintra', 'mapa': 'regiao-de-campinas', 'bairro': 'Jundiaí'},
    {'nome': 'Alfredo de Castilho', 'mapa': 'interior-de-sp', 'bairro': 'Bauru'},
    {'nome': 'Novelli Júnior', 'mapa': 'interior-de-sp', 'bairro': 'Itu'},
    {'nome': 'Limeirão', 'mapa': 'interior-de-sp', 'bairro': 'Limeira'},
    {'nome': 'Barão de Serra Negra', 'mapa': 'interior-de-sp', 'bairro': 'Piracicaba'},
    # 15/11/2026, o dono: "A MRV arena já foi feita? Do Atlético Mineiro" — o Atlético sai do Mineirão e manda na Arena MRV
    # (no bairro Califórnia; no mapa do jogo, o vizinho Coração Eucarístico).
    {'nome': 'Arena MRV', 'mapa': 'belo-horizonte', 'bairro': 'Coração Eucarístico'},
    # o Athletic sai do Estádio Regional e manda no Joaquim Portugal (a Arena Sicredi, em São João del-Rei).
    {'nome': 'Joaquim Portugal', 'mapa': 'interior-de-minas', 'bairro': 'São João del-Rei II'},
    # o Mamoré sai do Estádio Regional e manda no Bernardo Rubinger de Queiroz, em Patos de Minas.
    {'nome': 'Bernardo Rubinger de Queiroz', 'mapa': 'interior-de-minas', 'bairro': 'Patos de Minas II'},
    # o Estádio Regional (nome genérico do protótipo, em Patos de Minas) vira o Zama Maciel, o da URT.
    {'nome': 'Zama Maciel', 'mapa': 'interior-de-minas', 'bairro': 'Patos de Minas I'},
    # 16/11/2026, o dono: "Vamos pro estádio de Madureira agora" — o Madureira sai da Moça Bonita e manda no Conselheiro Galvão.
    {'nome': 'Conselheiro Galvão', 'mapa': 'suburbio-carioca', 'bairro': 'Madureira'},
    # 16/11/2026, o dono mandou as fotos do "Ary de Oliveira e Souza" — o Goytacaz sai do Raulino de Oliveira e manda nele.
    {'nome': 'Ary de Oliveira e Souza', 'mapa': 'suburbio-carioca', 'bairro': 'Campos dos Goytacazes II'},
    # 16/11/2026, o dono: "o Americano ganha estádio próprio" — o Godofredo Cruz antigo (demolido em 2014), pelas fotos dele.
    {'nome': 'Godofredo Cruz', 'mapa': 'suburbio-carioca', 'bairro': 'Campos dos Goytacazes I'},
    # 16/11/2026, o dono: "vamos separar o águia de marabá" — o Águia sai do Mangueirão e manda no Zinho de Oliveira.
    {'nome': 'Zinho de Oliveira', 'mapa': 'belem', 'bairro': 'Marabá'},
    # 16/11/2026, o dono: o Amazonas e o Manaus saem da Arena da Amazônia e mandam no Carlos Zamith.
    {'nome': 'Carlos Zamith', 'mapa': 'manaus', 'bairro': 'Sâo José Operário'},
    # 25/12/2026, o dono: cada time de Goiânia no seu estádio — a Serrinha fica no Setor Bela Vista (no mapa do jogo, o vizinho Setor
    # Marista) e o OBA no Setor Leste Universitário (o vizinho Vila Nova).
    {'nome': 'Serrinha', 'mapa': 'goiania', 'bairro': 'Setor Marista'},
    {'nome': 'OBA', 'mapa': 'goiania', 'bairro': 'Vila Nova'},
    # 26/12/2026, o dono: o Paysandu joga em casa na Curuzu (no Marco).
    {'nome': 'Curuzu', 'mapa': 'belem', 'bairro': 'Marco'},
    # 17/11/2026, o dono: "Vamos pro estádio do Sousa, ele vai ter estádio próprio agora" — o Sousa sai do Almeidão e manda no Marizão.
    {'nome': 'Marizão', 'mapa': 'paraiba', 'bairro': 'Sousa'},
    # 17/11/2026, o dono lista o Frei Epifânio entre os estádios que faltam — o Imperatriz sai do Castelão de São Luís e manda nele.
    {'nome': 'Frei Epifânio', 'mapa': 'maranhao', 'bairro': 'Imperatriz'},
]


def identificador(txt):
    """mesma regra dos outros importadores: 'Arena Castelão' -> 'arena-castelao'"""
    txt = unicodedata.normalize('NFD', str(txt or ''))
    txt = ''.join(c for c in txt if unicodedata.category(c) != 'Mn')
    txt = re.sub(r'[^a-z0-9]+', '-', txt.lower())
    return txt.strip('-')


def bloco(fonte, nome):
    marca = f'DATA.{nome} = ['
    i = fonte.index(marca)
    j = fonte.index('\n];', i)
    return json.loads(fonte[i + len(marca) - 1:j + 2])


def carregar_nossas_cidades():
    txt = (RAIZ / 'dados' / 'cidades.js').read_text(encoding='utf-8')
    i, j = txt.index('['), txt.rindex(']')
    return json.loads(txt[i:j + 1])


def main():
    if not FONTE.exists():
        sys.exit(f'fonte ausente: {FONTE}')
    legado = FONTE.read_text(encoding='utf-8')
    cid_legado = bloco(legado, 'cidades')
    estadios = bloco(legado, 'estadios')
    times_legado = bloco(legado, 'times')
    nossas = carregar_nossas_cidades()

    # pareia praca por conjunto de bairros: o mesmo conjunto, ou (a praca
    # que ganhou bairros depois, como o Interior de SP) a unica daqui que
    # tem todos os do legado
    por_bairros = {frozenset(b['nome'] for b in c['bairros']): c['id'] for c in nossas}
    de_para = {}
    for c in cid_legado:
        chave = frozenset(b['nome'] for b in c['bairros'])
        if chave in por_bairros:
            de_para[c['id']] = por_bairros[chave]
            continue
        contem = [cid for bs, cid in por_bairros.items() if chave and chave <= bs]
        if len(contem) == 1:
            de_para[c['id']] = contem[0]
            continue
        # (a praça que trocou bairros depois — a cisão das cidades, que
        # renomeou os bairros dos interiores: pelo id, com a mesma troca de
        # nome do importar_bairros.py)
        pelo_id = RENOMEAR_PRACA.get(c['id'], c['id'].replace('_', '-'))
        if pelo_id in {x['id'] for x in nossas}:
            de_para[c['id']] = pelo_id
    faltando = [c['id'] for c in cid_legado if c['id'] not in de_para]
    if faltando:
        print(f'  AVISO: {len(faltando)} pracas do legado sem par aqui: {faltando}')

    # O mandante quem diz e o nosso times.js: cada clube ja aponta o estadio
    # pelo nome. A lista do legado esta furada (metade vazia) e nao vale como
    # fonte pra isso.
    txt_times = (RAIZ / 'dados' / 'times.js').read_text(encoding='utf-8')
    nossos_times = json.loads(txt_times[txt_times.index('['):txt_times.rindex(']') + 1])
    # So vale o clube DA MESMA PRACA: o Treze (Campina Grande) aponta pro
    # "Presidente Vargas" dele, que tem o mesmo nome do de Fortaleza, e
    # sem isto virava mandante em Fortaleza.
    manda_em = {}
    for t in nossos_times:
        manda_em.setdefault(identificador(t.get('estadio')), []).append(t)

    saida = []
    # (03/10/2026: o dono tirou o Felipe Santiago, Fortaleza — o Floresta joga
    # no Presidente Vargas. O legado/ não está mais no repositório; o
    # estadios.js foi editado à mão com esta mesma regra.)
    # (03/10/2026, mesma regra: saíram o Zinho de Oliveira, Belém — o
    # Águia joga no Mangueirão —, o Canindé — a Portuguesa no Morumbi — e o
    # Passo d'Areia — o São José na Arena do Grêmio.)
    # (14/11/2026: o Passo d'Areia volta — o São José manda nele de novo —, e entram o
    # Colosso da Lagoa e a Boca do Lobo, na lista NOVOS.)
    # (15/11/2026: o Canindé volta — a Portuguesa manda nele de novo, e o Morumbi fica só com o São Paulo.)
    # (15/11/2026: sai o Estadio Regional — o nome genérico vira o Zama Maciel, na lista NOVOS.)
    # (16/11/2026: o Zinho de Oliveira volta — o Águia manda nele de novo, na lista NOVOS —, e sai a Arena da
    # Amazônia, que ficou sem clube: o Amazonas e o Manaus mandam no Carlos Zamith.)
    TIRAR = set(TIRAR) | {'felipe-santiago', 'estadio-regional', 'arena-da-amazonia', 'serra-dourada'}
    legado_e_novos = [e for e in estadios if identificador(e['nome']) not in TIRAR] + \
        [{'nome': n['nome'], 'mapaNovo': n['mapa'], 'bairroEstadio': n['bairro']} for n in NOVOS]
    for e in sorted(legado_e_novos, key=lambda x: x['nome']):
        mapa = e.get('mapaNovo') or de_para.get(e['cidadeId'])
        if not mapa:
            continue
        eid = identificador(e['nome'])
        apelidos = APELIDOS.get(eid, [])
        # o clube que aponta pro apelido manda aqui, nao num estadio novo
        clubes = [t for t in manda_em.get(eid, []) if t.get('mapa') == mapa]
        for ap in apelidos:
            for t in manda_em.get(identificador(ap), []):
                if t.get('mapa') == mapa and t not in clubes:
                    clubes.append(t)
        mandantes = [t['id'] for t in clubes]
        # A LOTACAO DE VERDADE: a da planilha (times.js), quando os clubes
        # da praca que mandam aqui dizem a mesma. A do legado e de
        # preenchimento em metade dos estadios (35 mil, 60 mil, 15 mil
        # redondos: o Presidente Vargas de Fortaleza tinha 60 mil, e tem
        # 20.268), e ela decide o modelo 3D (ate 15 mil, o de 10; de 15 a
        # 35 mil, o de 20; acima, o de 40). Sem planilha, a do legado, ou a
        # da tabela de correcao abaixo.
        caps = sorted({t.get('capacidade') for t in clubes if t.get('capacidade')})
        capacidade = caps[0] if len(caps) == 1 else (CAPACIDADE.get(eid) or e.get('capacidade') or 0)
        reg = {
            'id': eid,
            'nome': e['nome'],
            'mapa': mapa,
            'bairro': BAIRRO.get(eid) or e.get('bairroEstadio') or '',
            'capacidade': capacidade,
            'mandantes': mandantes,
        }
        if apelidos:
            reg['apelidos'] = apelidos
        if eid in CLASSICOS:
            reg['classicos'] = CLASSICOS[eid]
        saida.append(reg)

    linhas = [
        '/* ESTADIOS — 76 pracas de jogo, com o bairro de cada uma',
        '   GERADO por ferramentas/importar_estadios.py — nao editar a mao.',
        '   Fonte: legado/unity/data.js (prototipo antigo). */',
        'TO.dados.estadios = [',
    ]
    for e in saida:
        linhas.append('  ' + json.dumps(e, ensure_ascii=False) + ',')
    if len(linhas) > 4:
        linhas[-1] = linhas[-1][:-1]
    linhas.append('];')
    SAIDA.write_text('\n'.join(linhas) + '\n', encoding='utf-8')

    com_bairro = sum(1 for e in saida if e['bairro'])
    ligados = {c for e in saida for c in e['mandantes']}
    orfaos = [t['nome'] for t in nossos_times if t['id'] not in ligados]
    print(f'  {len(saida)} estadios, {com_bairro} com bairro, '
          f'{len(ligados)} clubes com estadio mapeado')
    if orfaos:
        print(f'  AVISO: {len(orfaos)} clubes sem estadio no legado: '
              + ', '.join(orfaos[:6]) + ('...' if len(orfaos) > 6 else ''))
    print(f'\n{SAIDA.relative_to(RAIZ)}  —  {SAIDA.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
