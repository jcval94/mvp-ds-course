"""Agrega el archivo público de ProPublica (compas-scores-two-years.csv) en conteos sin datos personales."""
import csv, sys, hashlib
from collections import Counter
src, out = sys.argv[1], sys.argv[2]
r = list(csv.DictReader(open(src, encoding='utf-8')))
assert len(r) == 7214
GR = {'African-American': 'negras', 'Caucasian': 'blancas'}
c = Counter((GR[x['race']], int(x['decile_score']), x['two_year_recid']) for x in r if x['race'] in GR)
with open(out + '/conteos_por_puntaje.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, lineterminator='\n'); w.writerow(['grupo', 'puntaje', 'no_volvio', 'volvio'])
    for g in ['negras', 'blancas']:
        for d in range(1, 11):
            w.writerow([g, d, c[(g, d, '0')], c[(g, d, '1')]])
regla = lambda x: int(x['age']) < 25 or int(x['priors_count']) >= 4
compas = lambda x: int(x['decile_score']) >= 5
with open(out + '/regla_dos_datos.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, lineterminator='\n'); w.writerow(['metodo', 'grupo', 'senalada', 'no_volvio', 'volvio'])
    for nombre, fn in (('puntaje_5_o_mas', compas), ('menor_de_25_o_4_antecedentes', regla)):
        for g, filtro in (('negras', 'African-American'), ('blancas', 'Caucasian'), ('todas', None)):
            filas = [x for x in r if filtro is None or x['race'] == filtro]
            k = Counter((fn(x), x['two_year_recid']) for x in filas)
            for s in (True, False):
                w.writerow([nombre, g, 'si' if s else 'no', k[(s, '0')], k[(s, '1')]])
print(hashlib.sha256(open(src, 'rb').read()).hexdigest())
