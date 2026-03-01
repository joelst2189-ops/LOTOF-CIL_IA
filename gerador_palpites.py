#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

import itertools
from collections import Counter

# Últimos 10 sorteios da Lotofácil
sorteios = [
    [1, 3, 4, 5, 9, 10, 11, 12, 14, 15, 20, 21, 22, 23, 24],  # 3618
    [2, 4, 7, 8, 10, 11, 12, 13, 16, 19, 20, 21, 22, 23, 25], # 3617
    [1, 4, 5, 6, 10, 11, 13, 14, 16, 18, 19, 20, 21, 23, 24], # 3616
    [2, 3, 6, 7, 8, 9, 10, 11, 14, 15, 17, 18, 21, 23, 25],   # 3615
    [2, 4, 5, 6, 9, 10, 11, 12, 14, 15, 16, 17, 20, 23, 25],  # 3614
    [1, 3, 4, 7, 9, 10, 11, 12, 15, 16, 18, 20, 21, 22, 23],  # 3613
    [4, 6, 8, 9, 11, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25], # 3612
    [1, 2, 3, 4, 5, 6, 10, 11, 12, 14, 15, 17, 18, 19, 25],   # 3611
    [1, 3, 5, 7, 8, 10, 13, 14, 17, 20, 21, 22, 23, 24, 25],  # 3610
    [2, 5, 6, 8, 9, 10, 11, 12, 13, 17, 19, 20, 22, 24, 25],  # 3609
]

# Conjuntos para filtros
PRIMOS = {2, 3, 5, 7, 11, 13, 17, 19, 23}
FIBONACCI = {1, 2, 3, 5, 8, 13, 21}
MULTIPLOS_3 = {3, 6, 9, 12, 15, 18, 21, 24}
MOLDURA = {1, 2, 3, 4, 5, 6, 7, 10, 15, 20, 21, 25}  # Posições nas bordas do volante
CENTRO = {8, 9, 11, 12, 13, 14, 16, 17, 18, 19, 22, 23, 24}  # Centro do volante

# Mapa de linhas e colunas (volante 5x5)
POSICOES = {
    'linha1': {1, 2, 3, 4, 5},
    'linha2': {6, 7, 8, 9, 10},
    'linha3': {11, 12, 13, 14, 15},
    'linha4': {16, 17, 18, 19, 20},
    'linha5': {21, 22, 23, 24, 25},
    'col1': {1, 6, 11, 16, 21},
    'col2': {2, 7, 12, 17, 22},
    'col3': {3, 8, 13, 18, 23},
    'col4': {4, 9, 14, 19, 24},
    'col5': {5, 10, 15, 20, 25},
}

def analisar_jogo(jogo):
    """Analisa um jogo e retorna suas estatísticas"""
    jogo_set = set(jogo)

    # Contadores básicos
    impares = sum(1 for n in jogo if n % 2 == 1)
    pares = 15 - impares
    soma = sum(jogo)

    # Filtros de grupos
    primos = len(jogo_set & PRIMOS)
    fibonacci = len(jogo_set & FIBONACCI)
    multiplos_3 = len(jogo_set & MULTIPLOS_3)

    # Filtros visuais
    moldura = len(jogo_set & MOLDURA)
    centro = 15 - moldura

    # Distribuição por linhas e colunas
    linhas = {f'linha{i}': len(jogo_set & POSICOES[f'linha{i}']) for i in range(1, 6)}
    colunas = {f'col{i}': len(jogo_set & POSICOES[f'col{i}']) for i in range(1, 6)}

    # Verificar sequências
    jogo_ordenado = sorted(jogo)
    max_sequencia = 1
    sequencia_atual = 1
    for i in range(len(jogo_ordenado) - 1):
        if jogo_ordenado[i + 1] - jogo_ordenado[i] == 1:
            sequencia_atual += 1
            max_sequencia = max(max_sequencia, sequencia_atual)
        else:
            sequencia_atual = 1

    # Repetidos do último sorteio (3618)
    sorteio_3618 = set(sorteios[0])
    repetidos = len(jogo_set & sorteio_3618)

    return {
        'jogo': sorted(jogo),
        'impares': impares,
        'pares': pares,
        'soma': soma,
        'primos': primos,
        'fibonacci': fibonacci,
        'multiplos_3': multiplos_3,
        'moldura': moldura,
        'centro': centro,
        'linhas': linhas,
        'colunas': colunas,
        'max_sequencia': max_sequencia,
        'repetidos': repetidos,
    }

def validar_jogo(stats):
    """Valida se um jogo atende a TODOS os critérios"""
    # 1. Balanceamento Fundamental
    if not ((stats['impares'] == 8 and stats['pares'] == 7) or
            (stats['impares'] == 7 and stats['pares'] == 8)):
        return False, "Paridade incorreta"

    if not (180 <= stats['soma'] <= 220):
        return False, "Soma fora do intervalo"

    # 2. Filtros de Grupos Específicos
    if not (4 <= stats['primos'] <= 6):
        return False, "Primos fora do intervalo"

    if not (3 <= stats['fibonacci'] <= 5):
        return False, "Fibonacci fora do intervalo"

    if not (4 <= stats['multiplos_3'] <= 6):
        return False, "Múltiplos de 3 fora do intervalo"

    # 3. Filtros Visuais e Posicionais
    if not (9 <= stats['moldura'] <= 11):
        return False, "Moldura fora do intervalo"

    if not (4 <= stats['centro'] <= 6):
        return False, "Centro fora do intervalo"

    # Distribuição de linhas e colunas
    for linha, count in stats['linhas'].items():
        if count == 0 or count == 5:
            return False, f"{linha} vazia ou cheia"

    for col, count in stats['colunas'].items():
        if count == 0 or count == 5:
            return False, f"{col} vazia ou cheia"

    # Sequências
    if stats['max_sequencia'] > 4:
        return False, "Sequência muito longa"

    # 4. Filtro Temporal
    if not (8 <= stats['repetidos'] <= 10):
        return False, "Repetidos fora do intervalo"

    return True, "Válido"

def gerar_palpites(quantidade=10):
    """Gera palpites inteligentes baseado em análise estatística"""
    import random

    palpites_validos = []
    tentativas = 0
    max_tentativas = 500000

    # Combinar números frequentes dos últimos sorteios
    freq_counter = Counter()
    for sorteio in sorteios:
        freq_counter.update(sorteio)

    # Top números mais frequentes
    top_numeros = [num for num, _ in freq_counter.most_common(25)]

    print(f"Numeros mais frequentes nos ultimos 10 sorteios: {sorted(top_numeros)}")
    print(f"Gerando {quantidade} palpites...\n")

    # Estratégia: combinar números frequentes com variações
    while len(palpites_validos) < quantidade and tentativas < max_tentativas:
        tentativas += 1

        # Variar a estratégia
        if tentativas % 3 == 0:
            # Usar números frequentes como base
            num_frequentes = random.randint(8, 12)
            base = set(random.sample(top_numeros[:15], num_frequentes))

            # Completar com números menos frequentes
            pool = set(range(1, 26)) - base
            complemento = set(random.sample(list(pool), 15 - len(base)))
            jogo = list(base | complemento)
        else:
            # Seleção aleatória pura
            jogo = random.sample(range(1, 26), 15)

        # Validar
        stats = analisar_jogo(jogo)
        valido, msg = validar_jogo(stats)

        if valido:
            # Verificar se não é duplicado
            jogo_ordenado = tuple(sorted(jogo))
            duplicado = any(tuple(p['jogo']) == jogo_ordenado for p in palpites_validos)

            if not duplicado:
                palpites_validos.append(stats)
                print(f"[OK] Palpite {len(palpites_validos)} valido (tentativa {tentativas})")

    return palpites_validos

def exibir_resultado(palpites):
    """Exibe os palpites com validação"""
    print("\n" + "="*80)
    print("PALPITES GERADOS PARA LOTOFACIL")
    print("="*80)

    for i, stats in enumerate(palpites, 1):
        jogo_str = "-".join(f"{n:02d}" for n in stats['jogo'])
        print(f"\nJOGO {i}: {jogo_str}")
        print("-" * 80)
        print(f"Validacao:")
        print(f"  [OK] Impares: {stats['impares']} | Pares: {stats['pares']}")
        print(f"  [OK] Soma: {stats['soma']}")
        print(f"  [OK] Primos: {stats['primos']} | Fibonacci: {stats['fibonacci']} | Multiplos de 3: {stats['multiplos_3']}")
        print(f"  [OK] Moldura: {stats['moldura']} | Centro: {stats['centro']}")
        print(f"  [OK] Distribuicao Linhas: {list(stats['linhas'].values())}")
        print(f"  [OK] Distribuicao Colunas: {list(stats['colunas'].values())}")
        print(f"  [OK] Max. Sequencia: {stats['max_sequencia']}")
        print(f"  [OK] Repetidos do sorteio 3618: {stats['repetidos']}")

if __name__ == "__main__":
    palpites = gerar_palpites(10)
    exibir_resultado(palpites)
