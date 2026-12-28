"""O CATÁLOGO: o nome de cada peça e quem a monta. `fazer(nome)` devolve a peça pronta (guardada: pedir de novo não custa nada)."""
from oficina import cobrir
from materiais import MATERIAIS
import veiculos as V, pesados as S, fardas as F, porta as R, torcida as T, cavalo as K, mobilia as MO, urbano as U, fachada as FA, festa as FE, arvores as AR, praia as PR, metro as MT, cadeiras as CA, campo as CM, calcada as CL
CORES = ['#d9dadb', '#1b1c1f', '#8d9195', '#7d1512', '#f0efeb', '#1f3560', '#4a4d51', '#b9b2a0', '#2f4a3a', '#c4c7ca', '#a9402a', '#5d6f7f']
# (quem tem farda tem cor certa: lataria e lataria2)
CORES_DE = {'viatura': ('#eceded', '#2b3138'), 'viatura_picape': ('#eceded', '#2b3138'), 'viatura_hatch': ('#eceded', '#2b3138'), 'choque_van': ('#2a2f35', None), 'choque_onibus': ('#2a2f35', '#1b1e22'), 'ambulancia': ('#f2f2ef', None), 'base_movel': ('#eceded', '#2b3138'),
            'moto_pm': ('#eceded', '#2b3138'), 'kombi': ('#f0eee6', '#7fa3b0'), 'furgao': ('#f0efeb', None), 'van': ('#f0efeb', None), 'micro': ('#f0efeb', '#3b6ea5'), 'onibus_urbano': ('#f0efeb', '#2f7d4f'), 'onibus': ('#e9e9e6', '#b81f1c'), 'moto_entrega': ('#b3201b', '#1d1e20'),
            # a porta do estádio (as duas cores da lona)
            'espetinho': ('#b3201b', '#f0efe9'), 'cerveja': ('#e8b21a', '#b3201b'), 'pipoca': ('#f0efe9', None), 'lanche': ('#b3201b', '#e8b21a'), 'camelo': ('#1d5fa8', '#f0efe9'), 'varal_camisas': ('#1d5fa8', '#f0efe9'), 'banca_caldo': ('#2f7a55', '#f0efe9'), 'tenda_revista': ('#1f3560', '#1f3560'), 'catracas': ('#1f6a3c', None), 'bilheteria': ('#e6e4dc', '#1f3560'),
            **{n: ('#1d4e9e', '#f0efe9') for n in ('palco_show', 'tenda_bar', 'camarote', 'portico_festa', 'mesa_bolo')},
            **{n: ('#e0a512', None) for n in ('cadeira_concha', 'cadeira_concha_leve')}, **{n: ('#0f62b8', None) for n in ('assento_baixo', 'assento_baixo_leve')}, **{'cadeira_recolhivel_' + n: ('#b3161f', None) for n in ('aberta', 'fechada', 'aberta_leve', 'fechada_leve')},
            **{n: ('#1b2a4a', '#c8302a') for n in ('banco_reservas', 'banco_reservas_7', 'cobertura_banco', 'banco_simples', 'mesa_arbitro', 'tunel_vestiario', 'pedestal_bola', 'quebra_onda', 'bandeira_escanteio')}, **{'placa_led_%d' % k: ('#1b2a4a', None) for k in range(1, 7)}, **{n: ('#e8eaec', None) for n in ('alambrado_vidro',)}, **{n: ('#8d959b', None) for n in ('alambrado_grade', 'portao_alambrado', 'alambrado_barra', 'divisoria_setor', 'placar_eletronico')},
            'carrinho_mate': ('#d8553a', '#e9c06a'),
            'guarda_sol_praia': ('#d8453a', '#f4efe6'), 'barco_pesca': ('#1d6fa8', '#f0efe9'), 'jangada': ('#d8453a', '#f0efe9'), 'pranchas': ('#e8772e', '#2f8f5a'), 'carrinho_picole': ('#1d5fa8', '#f0efe9'),
            **{n: ('#e6e8ea', '#1f4f94') for n in ('trem_ponta', 'trem_meio', 'entrada_metro', 'totem_metro', 'maquina_bilhete', 'banco_estacao', 'placa_estacao', 'cobertura_plataforma', 'cabine_bilhete')},
            'toldo_lona': ('#1d4e9e', '#f0efe9'), 'totem_entrada': ('#1d4e9e', None), 'mastros': ('#1d4e9e', '#f0efe9'), 'motos_fila': ('#8d1a16', '#23262b'), 'porta_enrolar': ('#9aa3aa', None), 'porta_enrolar_aberta': ('#9aa3aa', None), 'cerca_ripa': ('#dcdcd6', None), 'tapume': ('#c08d57', None),
            'barraca_frutas': ('#2f7a45', '#f0efe9'), 'barraca_pastel': ('#e2a51a', '#f0efe9'), 'barraca_churros': ('#8a4a24', '#f3e6cc'), 'barraca_coco': ('#1f7a4a', '#f0efe9'), 'barraca_milho': ('#e8b21a', '#2f7a45'), 'barraca_acai': ('#5b2468', '#f0efe9'), 'barraca_flores': ('#c93a72', '#f0efe9'), 'barraca_celular': ('#1d4e9e', '#f0efe9'), 'barraca_brinquedos': ('#b3201b', '#e8b21a'),
            'banca_jornal': ('#24584a', None), 'chaveiro': ('#c9981c', None), 'bike_cafe': ('#3f7f86', '#e6dcc4'), 'bicicleta': ('#7d1512', None), 'palco': ('#1f3560', '#20242a'), 'cachorro': ('#b98148', None), 'cadeiras_calcada': ('#eceae5', None), 'capelinha': (None, '#7fa3c9'),
            'trailer': ('#e2ad1a', '#f0efe9'), 'quiosque': ('#e6d9b8', None), 'orelhao': ('#1d4e9e', None),
            'cavalo': ('#7a4a2a', None), 'cavalaria': ('#5a3620', None), 'mesa_bar': ('#eceae5', None), **{n: ('#b3201b', '#f0efe9') for n in T.TODAS}}
PECAS = {n: (lambda n=n: V.carro(n)) for n in V.CARROS}
PECAS.update({n: (lambda n=n: S.caixote(n)) for n in ('kombi', 'van', 'micro', 'onibus_urbano')})
PECAS.update(onibus=F.caravana, furgao=lambda: S.caixote('furgao', fechado=True), caminhao=S.caminhao, caminhao_madeira=lambda: S.caminhao('caminhao_madeira', 'madeira'), moto=S.moto, moto_entrega=lambda: S.moto('moto_entrega', 'entrega'), motoneta=S.bis,
             viatura=lambda: F.viatura('suv', 'viatura', tatica=True), viatura_picape=lambda: F.viatura('picape', 'viatura_picape', 'prefixo1', tatica=True), viatura_hatch=lambda: F.viatura('hatch', 'viatura_hatch', 'prefixo2'),
             choque_van=F.choque_van, choque_onibus=F.choque_onibus, moto_pm=lambda: S.moto('moto_pm', 'pm'), ambulancia=F.ambulancia, base_movel=F.base_movel)
PECAS.update(R.TODAS); PECAS.update(T.TODAS); PECAS.update(K.TODAS); PECAS.update(MO.TODAS); PECAS.update(U.TODAS); PECAS.update(FA.TODAS); PECAS.update(FE.TODAS); PECAS.update(AR.TODAS); PECAS.update(PR.TODAS); PECAS.update(MT.TODAS); PECAS.update(CA.TODAS); PECAS.update(CM.TODAS); PECAS.update(CL.TODAS)
_prontas = {}
def fazer(nome):
    if nome not in _prontas: _prontas[nome] = cobrir(PECAS[nome]().pronta(), MATERIAIS) if not nome.endswith('_leve') else PECAS[nome]().pronta(); _prontas[nome]['nome'] = nome
    return _prontas[nome]
