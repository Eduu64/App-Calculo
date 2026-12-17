#!/usr/bin/env python3
"""Importa temario y preguntas desde ITA-Lectura.html (Drive) a src/app/data/ita.json.

Uso: python tools/importar-ita.py "ruta/a/ITA-Lectura.html"
El JSON está en .gitignore: el repositorio es público y el temario no se sube.
"""
import io, json, re, sys
from pathlib import Path

s = io.open(sys.argv[1], encoding="utf-8").read()


def constante(nombre):
    marca = f"const {nombre}="
    return json.JSONDecoder().raw_decode(s[s.index(marca) + len(marca):])[0]


def limpiar(h):
    h = re.sub(r"<(script|style)\b.*?</\1>", "", h, flags=re.S)
    h = re.sub(r"\son\w+=\"[^\"]*\"", "", h)
    # Los estilos en línea fijan colores claros y rompen el tema oscuro (los SVG se respetan).
    partes = re.split(r"(<svg\b.*?</svg>)", h, flags=re.S)
    return "".join(p if p.startswith("<svg") else re.sub(r"\sstyle=\"[^\"]*\"", "", p) for p in partes).strip()


temas = constante("TEMAS")
material = {}
for n, cuerpo in re.findall(r'<article id="t(\d+)">(.*?)</article>', s, flags=re.S):
    teoria, chuleta = cuerpo.split('<div data-part="chuleta">')
    teoria = teoria.split('<div data-part="teoria">', 1)[1]
    chuleta = re.sub(r'<a href="#sumario">.*?</a>', '', chuleta, flags=re.S)
    # El navegador ignora los </div> sobrantes al insertar cada bloque.
    material[int(n)] = (limpiar(teoria), limpiar(chuleta))

preguntas = [
    {"id": f"{q['e']}-{q['n']}", "e": q["e"], "n": q["n"], "t": q["t"], "q": q["q"], "o": q["o"], "a": q["a"],
     **({"nota": limpiar(q["nota"])} if q.get("nota") else {})}
    for q in constante("BANK")
]
datos = {
    "temas": [{"n": t["n"], "titulo": t["titulo"], "teoria": material.get(t["n"], ("", ""))[0],
               "chuleta": material.get(t["n"], ("", ""))[1]} for t in temas],
    "preguntas": preguntas,
}
destino = Path(__file__).resolve().parent.parent / "src/app/data/ita.json"
destino.write_text(json.dumps(datos, ensure_ascii=False), encoding="utf-8")
print(len(datos["temas"]), "temas,", sum(bool(t["teoria"]) for t in datos["temas"]), "con teoría,", len(preguntas), "preguntas")
