#!/usr/bin/env python3
"""
Importa a planilha do autor para os arquivos de dados do jogo.

    python3 ferramentas/importar_planilha.py dados/fonte/Book_3_1.xlsx

Gera dados/times.js. As cidades e as torcidas tem fonte propria,
mais rica, e sao geradas por outros dois importadores:

    importar_bairros.py   -> dados/cidades.js  (le tambem esta planilha,
                             so pro efetivo de rua: guardas, PMs, choque)
    importar_relacoes.py  -> dados/torcidas.js

Rodar de novo depois de editar a planilha; nada e escrito a mao.
"""
import json, pathlib, sys, unicodedata

try:
    import openpyxl
except ImportError:
    sys.exit('falta openpyxl: pip install openpyxl')

RAIZ = pathlib.Path(__file__).resolve().parent.parent

# nomes de cor da planilha -> hex. Tons escolhidos pra ler bem sobre fundo escuro.
CORES = {
    'branco':'#e9e9e9', 'preto':'#151515', 'vermelho':'#c8102e', 'verde':'#0f7a3d',
    'azul':'#1b4f9c', 'azul claro':'#4a9fd8', 'azul marinho':'#122a52',
    'amarelo':'#e8c020', 'grena':'#6e1a2b', 'cinza':'#8a8a8a',
}
PADRAO = '#8a8a8a'

# a aba Times chama de Meio-Norte o que a aba Cidades chama de Maranhao.
# E a mesma praca (Sao Luis, Imperatriz, Teresina) — o GDD 18.3 ja trata
# Piaui e Maranhao juntos. Apelido resolve sem mexer na planilha.
APELIDOS_MAPA = {'meio-norte': 'maranhao'}

# Correcoes de regional pedidas pelo autor depois da planilha. O Nordestao
# tem de ficar com 16 clubes e o Nordestao Serie B com 18, que e o que os
# formatos de 2 grupos de 8 e 2 grupos de 9 pedem.
REGIONAL_CORRIGIDO = {
    'floresta': 'Nordestão Série B',
}


CLUBE_TROCADO = {
    'rio-negro': {'id': 'sao-raimundo', 'nome': 'São Raimundo',
                  'nomeCompleto': 'São Raimundo Esporte Clube', 'sigla': 'SRA',
                  'alcunha': 'Tufão da Colina', 'estadio': 'Estádio da Colina',
                  'capacidade': 10000, 'cores': ['#3A79BB', '#e9e9e9'],
                  'fundacao': 1918, 'mascote': 'Tufão'},
}

# O ESTÁDIO DE CADA CLUBE É UM DOS DO JOGO (o dono, 03/10/2026: "O avaí
# joga onde, por exemplo? Ele deve jogar no seu estádio, a Ressacada, veja
# caso a caso pra corrigir"). A planilha escreve o nome popular ou um
# estádio que o jogo não tem ("Ressacada", "Ligga Arena", "Baenão"); o
# jogo então inventava um estádio fantasma num bairro sorteado, fora da
# planta, e o de verdade ficava sem mandante. Aqui vai o nome exato de
# dados/estadios.js (a lotação desses clubes, em times.js, foi acertada à
# mão com a do estádio — a planilha traz a do estádio antigo). Sem estádio
# próprio no jogo, o clube manda no da praça que a torcida dele já dizia
# (Remo, Paysandu e Águia no Mangueirão; Portuguesa no Morumbi).
# 14/11/2026, o dono: o São José volta pro Passo d'Areia, o Ypiranga/RS vai
# pro Colosso da Lagoa e o Pelotas pra Boca do Lobo — os três ganharam o
# estádio deles modelado.
# 15/11/2026, o dono pediu o Jayme Cintra: o Paulista de Jundiaí sai do Nabi Abi
# Chedid (que fica só com o Bragantino) e manda no Jayme Cintra.
# 15/11/2026, o dono: "fazer o do Noroeste separado" — o Noroeste sai do Santa Cruz
# (que fica só com o Botafogo-SP) e manda no Alfredo de Castilho, em Bauru.
# 15/11/2026, o dono: "depois Maião, e depois o do Ituano" — o Ituano sai do Maião (que
# fica só com o Mirassol) e manda no Novelli Júnior, em Itu.
# 15/11/2026, o dono: "faça o estádio do Novorizontino, depois Inter de Limeira e XV de Piracicaba" —
# a Inter de Limeira sai do Jorge Ismael de Biasi e manda no Limeirão.
# 15/11/2026, o dono: "A MRV arena já foi feita? Do Atlético Mineiro" — o Atlético sai do Mineirão e manda na Arena MRV.
# 15/11/2026, o dono: "Vamos fazer o estádio de athletic, Mamoré e URT separado também" — o Athletic sai do Estádio Regional
# e manda no Joaquim Portugal (a Arena Sicredi, em São João del-Rei).
# 15/11/2026, o dono: "Vamos pro do Mamoré" — o Mamoré sai do Estádio Regional e manda no Bernardo Rubinger de Queiroz.
# 15/11/2026, o dono: "vamos pro da URT agora" — o Estádio Regional (nome genérico do protótipo) vira o Zama Maciel, o da URT.
# 16/11/2026, o dono: "Goiás com o serrinha, vila com o OBA. Remo e Paysandu com o mangueirão mesmo" — o Goiás e o Vila Nova
# saem do Serra Dourada (que fica sem mandante) e mandam na Serrinha (o Hailé Pinheiro) e no OBA (o Onésio Brasileiro Alvarenga).
# 16/11/2026, o dono: "o Americano ganha estádio próprio" e "Vamos pro estádio do americano de Campos", com as fotos do
# Godofredo Cruz antigo (demolido em 2014) — o Americano sai do Raulino de Oliveira (que fica só com o Volta Redonda).
# 16/11/2026, o dono mandou as fotos do "Ary de Oliveira e Souza" — o Goytacaz sai do Raulino de Oliveira e manda no
# Ary de Oliveira e Souza (o Aryzão, em Campos dos Goytacazes).
# 16/11/2026, o dono: "Vamos pro estádio de Madureira agora" — o Madureira sai da Moça Bonita (que fica só com o Bangu)
# e manda no Conselheiro Galvão (o Aniceto Moscoso, no bairro de Madureira).
# 15/11/2026, o dono: "vamos pro estádio do XV" — o XV de Piracicaba sai do Jorge Ismael de Biasi
# (que fica só com o Novorizontino) e manda no Barão de Serra Negra.
# 15/11/2026, o dono pediu o Canindé na vez de São Paulo: a Portuguesa sai do
# Morumbi e volta a mandar no Canindé.
# 15/11/2026, o dono: "separe o estádio do Maringá também" — o Maringá sai do
# Germano Krüger (que fica só com o Operário) e manda no Willie Davids.
# 16/11/2026, o dono, com as fotos do Zinho de Oliveira: "vamos separar o águia de marabá" — o Águia sai do
# Mangueirão (que fica com o Remo e o Paysandu) e manda no Zinho de Oliveira, em Marabá.
# 16/11/2026, o dono: "inicie pelo estádio carlos zamith" e, perguntado quem manda nele, "Amazonas, Manaus" — os dois
# saem da Arena da Amazônia (que fica sem clube e sai da lista) e mandam no Carlos Zamith.
# 17/11/2026, o dono: "vamos pros últimos estádios que faltam, os do Maranhão/Piauí. Castelão, Albertão e Frei Epifânio" — o
# Imperatriz sai do Castelão de São Luís (que fica com o Sampaio Corrêa e o Moto Club) e manda no Frei Epifânio, em Imperatriz.
# 17/11/2026, o dono, com as fotos do Marizão: "Vamos pro estádio do Sousa, ele vai ter estádio próprio agora" — o Sousa sai do
# Almeidão (que fica só com o Botafogo/PB) e manda no Marizão (o Antônio Mariz, em Sousa).
# 25/12/2026, o dono: "Deixe o serra dourada pra lá, cada um dos times de Goiânia tem seu estádio agora" — o Goiás manda na
# Serrinha (o Hailé Pinheiro) e o Vila Nova no OBA (o Onésio Brasileiro Alvarenga); o Serra Dourada sai da lista.
# 26/12/2026, o dono: o Paysandu joga em casa na Curuzu; o clássico com o Remo segue no Mangueirão (`classicos`, em dados/estadios.js).
ESTADIO_CORRIGIDO = {
 'sao-bernardo':'Estadio Primeiro de Maio','santo-andre':'Estadio Bruno Daniel','sao-caetano':'Estadio Anacleto Campanella',
 'amazonas':'Carlos Zamith','manaus':'Carlos Zamith',
 'remo':'Mangueirao','paysandu':'Curuzu','aguia-de-maraba':'Zinho de Oliveira','tuna-luso':'Estádio do Souza',
 'atletico-mineiro':'Arena MRV','ceilandia':'Bezerrão','paulista-de-jundiai':'Jayme Cintra','uniao-rondonopolis':'Dutrinha',
 'athletico':'Arena da Baixada','avai':'Estadio da Ressacada','barra':'Estadio da Ressacada',
 'goias':'Serrinha','vila-nova':'OBA','atletico-go':'Antonio Accyoly',
 'athletic':'Joaquim Portugal','mamore':'Bernardo Rubinger de Queiroz','urt':'Zama Maciel',
 'ypiranga-pe':'Cornélio de Barros','inter-de-limeira':'Limeirão','xv-de-piracicaba':'Barão de Serra Negra',
 'noroeste':'Alfredo de Castilho','ituano':'Novelli Júnior','iguatu':'Arena Romeirão','maringa':'Willie Davids',
 'caxias':'Estadio Centenario','ypiranga-rs':'Colosso da Lagoa','pelotas':'Boca do Lobo',
 'nacional':'Estádio da Colina','sao-raimundo':'Estádio da Colina','moto-club':'Castelão','imperatriz':'Frei Epifânio',
 'treze':'Amigão','sousa':'Marizão','sergipe':'Batistão','madureira':'Conselheiro Galvão',
 'goytacaz':'Ary de Oliveira e Souza','americano':'Godofredo Cruz',
 'portuguesa':'Canindé','sao-jose':"Passo d'Areia",
}


def sem_acento(t):
    return ''.join(c for c in unicodedata.normalize('NFD', t)
                   if unicodedata.category(c) != 'Mn')


def cor(nome):
    if not nome:
        return None
    chave = sem_acento(str(nome).strip().lower())
    return CORES.get(chave, PADRAO)


def ident_mapa(v):
    return APELIDOS_MAPA.get(ident(v), ident(v))


def ident(texto):
    """id estavel, sem acento nem espaco — serve de chave entre os arquivos"""
    t = sem_acento(str(texto).strip().lower())
    saida = ''.join(c if c.isalnum() else '-' for c in t)
    while '--' in saida:
        saida = saida.replace('--', '-')
    return saida.strip('-')


def texto(v):
    if v is None:
        return ''
    s = str(v).strip()
    return '' if s == '-' else s


def inteiro(v, padrao=0):
    try:
        return int(float(v))
    except (TypeError, ValueError):
        return padrao


def escrever(caminho, cabecalho, nome_campo, itens):
    linhas = ',\n'.join('  ' + json.dumps(i, ensure_ascii=False) for i in itens)
    (RAIZ / caminho).write_text(
        f'/* {cabecalho}\n'
        f'   GERADO por ferramentas/importar_planilha.py — nao editar a mao.\n'
        f'   {len(itens)} registros. */\n'
        f'{nome_campo} = [\n{linhas}\n];\n', encoding='utf-8')
    print(f'  {caminho}: {len(itens)} registros')


def main():
    origem = sys.argv[1] if len(sys.argv) > 1 else 'dados/fonte/Book_3_1.xlsx'
    wb = openpyxl.load_workbook(RAIZ / origem, data_only=True)

    # ---------------- cidades ----------------
    # o mapa sai dos quarteiroes; o resto e efetivo de rua e de policia
    cidades = []
    for r in list(wb['Níveis de cidades'].iter_rows(values_only=True))[1:]:
        if not r[0]:
            continue
        quart = inteiro(r[7], 64)
        lado = {144: 12, 100: 10, 64: 8}.get(quart, 8)
        cidades.append({
            'id': ident(r[0]), 'nome': texto(r[0]),
            'torcedores': inteiro(r[1]),
            'nivel': inteiro(texto(r[2]).replace('Nível', '').strip(), 3),
            'guardas': inteiro(r[3]), 'pms': inteiro(r[4]), 'choque': inteiro(r[5]),
            'personagens': inteiro(r[6]),
            'quarteiroes': quart, 'grade': [lado, lado],
            'npcsPorQuarteirao': round(float(r[8] or 0), 2),
        })

    # ---------------- times ----------------
    times = []
    for r in list(wb['Times'].iter_rows(values_only=True))[1:]:
        if not r[0]:
            continue
        cores = [c for c in (cor(r[8]), cor(r[9]),
                             cor(r[11]) if texto(r[10]).lower() == 'sim' else None) if c]
        times.append({
            'id': ident(r[0]), 'nome': texto(r[0]), 'nomeCompleto': texto(r[1]),
            'sigla': texto(r[2]), 'alcunha': texto(r[3]),
            'cidade': texto(r[4]), 'uf': texto(r[5]),
            'estadio': ESTADIO_CORRIGIDO.get(ident(r[0]), texto(r[6])), 'capacidade': inteiro(r[7]),
            'cores': cores or [PADRAO],
            'fundacao': inteiro(r[12]), 'mascote': texto(r[13]),
            'qualidade': inteiro(r[14]),
            'divisao': texto(r[15]), 'mapa': ident_mapa(r[16]),
            'regional': REGIONAL_CORRIGIDO.get(ident(r[0]), texto(r[17])),
        })
        # O RIO NEGRO VIRA O SÃO RAIMUNDO (o dono, 03/10/2026: "eu quero
        # tirar o rio negro pra colocar o São Raimundo/AM, por isso que
        # existe a força azul"): mesma praça, mesma divisão, mesma vaga.
        if times[-1]['id'] == 'rio-negro':
            times[-1].update(CLUBE_TROCADO['rio-negro'])

    # ---------------- torcidas ----------------
    por_time = {t['nome'].lower(): t for t in times}
    torcidas, sem_time = [], []
    for r in list(wb['Torcidas'].iter_rows(values_only=True))[1:]:
        if not r[0]:
            continue
        nome_time = texto(r[2])
        t = por_time.get(nome_time.lower())
        if not t:
            sem_time.append(nome_time)
        fund = r[1]
        torcidas.append({
            'id': ident(r[0]), 'nome': texto(r[0]),
            'fundacao': fund.year if hasattr(fund, 'year') else inteiro(fund),
            'time': t['id'] if t else ident(nome_time),
            'timeNome': nome_time,
            'mapa': ident_mapa(r[3]),
            'cores': [cor(r[4]) or PADRAO, cor(r[5]) or PADRAO],
            'linha': cor(r[6]) or PADRAO,
            'membros': inteiro(r[7]),
        })

    # cidades.js NAO e escrito aqui. Quem manda nele e
    # ferramentas/importar_bairros.py, que junta o JSON de bairros com o
    # efetivo de rua desta planilha. Escrever aqui apagaria os 348 bairros.
    escrever('dados/times.js', 'TIMES — clubes, estadios e divisoes',
             'TO.dados.times', times)
    # torcidas.js tambem nao: vem de ferramentas/importar_relacoes.py,
    # que tem bairro-sede e o grafo de relacoes.

    # ---------------- conferencia ----------------
    print('\nconferencia:')
    mapas = {c['id'] for c in cidades}
    orfaos_t = sorted({t['mapa'] for t in times if t['mapa'] not in mapas})
    orfaos_o = sorted({o['mapa'] for o in torcidas if o['mapa'] not in mapas})
    print(f"  cidades por grade: " + ', '.join(
        f"{lado}x{lado}={sum(1 for c in cidades if c['grade'][0]==lado)}"
        for lado in (12, 10, 8)))
    print(f'  times sem cidade conhecida: {orfaos_t or "nenhum"}')
    print(f'  torcidas sem cidade conhecida: {orfaos_o or "nenhum"}')
    if sem_time:
        print(f'  torcidas cujo time nao esta na aba Times: {sorted(set(sem_time))}')
    else:
        print('  todas as torcidas apontam pra um time existente')
    semt = [c['nome'] for c in cidades
            if not any(t['mapa'] == c['id'] for t in times)]
    print(f'  cidades sem nenhum time: {semt or "nenhuma"}')


if __name__ == '__main__':
    main()
