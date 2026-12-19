"""Convierte la copia de Rdatasets del conjunto «Heart Disease» (Cleveland) de la UCI a pacientes.csv, en español.

Uso:  python -I convertir.py heartdisease_tbl_df.csv > pacientes.csv

Entrada: https://raw.githubusercontent.com/vincentarelbundock/Rdatasets/master/csv/CardioDataSets/heartdisease_tbl_df.csv
(303 pacientes, 9 variables; copia del archivo procesado de Cleveland de la UCI, CC BY 4.0). Solo cambia los nombres y
las etiquetas al español y agrega la columna `grupo`: 100 pacientes van al sobre sellado (se abren solo en el cuaderno del
caso) con un sorteo fijo (random.Random(1984), el año del libro de Breiman y colegas); los otros 203 se abren en la página.
"""
import csv
import random
import sys

DOLOR = {"Typical angina": "angina_tipica", "Atypical angina": "angina_atipica",
         "Non-anginal pain": "no_anginoso", "Asymptomatic": "asintomatico"}
SI_NO = {"Yes": "si", "No": "no", "TRUE": "si", "FALSE": "no"}

filas = list(csv.DictReader(open(sys.argv[1], encoding="utf-8", newline="")))
ids = [int(f["rownames"]) for f in filas]
assert ids == list(range(1, 304)), "se esperaban los 303 pacientes en orden"
orden = ids[:]
random.Random(1984).shuffle(orden)
sellados = set(orden[:100])
w = csv.writer(sys.stdout, lineterminator="\n")
w.writerow(["paciente", "edad", "sexo", "dolor", "presion", "colesterol", "azucar_alta", "fc_max", "angina_esfuerzo",
            "arteria_estrechada", "grupo"])
for f in filas:
    n = int(f["rownames"])
    w.writerow([n, f["Age"], {"Male": "hombre", "Female": "mujer"}[f["Sex"]], DOLOR[f["ChestPain"]], f["BP"], f["Cholesterol"],
                SI_NO[f["BloodSugar"]], f["MaximumHR"], SI_NO[f["ExerciseInducedAngina"]], SI_NO[f["HeartDisease"]],
                "sellado" if n in sellados else "abierto"])
