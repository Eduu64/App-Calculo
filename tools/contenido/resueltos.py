"""Ejercicios resueltos de Ingenieros: comprueba los cálculos y los coloca en cada tema.
   python tools/contenido/resueltos.py           solo comprueba
   python tools/contenido/resueltos.py --poner   además los inserta (repetible)"""
import math, re, sys, pathlib
from math import sin, cos, tan, atan, asin, acos, log, pi, sqrt, exp
RAIZ = pathlib.Path(__file__).resolve().parents[2] / 'contenido'
def det(m):
    if len(m) == 1: return m[0][0]
    return sum((-1)**j*m[0][j]*det([r[:j]+r[j+1:] for r in m[1:]]) for j in range(len(m)))
def mm(a, b): return [[sum(x*y for x, y in zip(r, c)) for c in zip(*b)] for r in a]
def D(f, x, h=1e-6): return (f(x+h)-f(x-h))/(2*h)
def D2(f, x, h=1e-4): return (f(x+h)-2*f(x)+f(x-h))/h**2
def I(f, a, b, n=2000):
    h = (b-a)/n
    return h/3*(f(a)+f(b)+sum((4 if i % 2 else 2)*f(a+i*h) for i in range(1, n)))
ENT = dict(globals())
def leer(ruta):
    for t in re.split(r'^@@ ', ruta.read_text('utf8').replace('\r\n', '\n'), flags=re.M)[1:]:
        cab, resto = t.split('\n', 1)
        p = [x.strip() for x in cab.split(' | ')]
        partes = re.split(r'^--(usa|pasos|res|ojo|chk)\n', resto, flags=re.M)
        d = dict(zip(partes[1::2], (x.strip() for x in partes[2::2])))
        yield dict(tema=p[0], sec=p[1], tit=p[2], tipo=p[3], org=p[4] if len(p) > 4 else '', enun=partes[0].strip(), **d)
def caja(e):
    org = {'propia': 'Propio', 'oficial': 'Examen · ', 'adaptada': 'Adaptado · '}[e['tipo']] + e['org']
    return (f":::resuelto {e['tit']} | {org}\n{e['enun']}\n\n**Fórmula clave.** {e['usa']}\n\n**Paso a paso.**\n\n{e['pasos']}\n\n"
            f"**Resultado.** {e['res']}\n\n**Para el examen.** {e['ojo']}\n:::")
mal, n = 0, 0
por = {}
for f in sorted((RAIZ/'ing-resueltos').glob('*.txt')):
    for e in leer(f):
        n += 1
        faltan = [k for k in ('usa', 'pasos', 'res', 'ojo', 'chk') if not e.get(k)]
        if faltan or (e['tipo'] != 'propia' and not e['org']): print('FALTA', e['tema'], e['tit'], faltan); mal += 1; continue
        try: ok = eval(e['chk'], dict(ENT))
        except Exception as x: ok = repr(x)
        if ok is not True: print('MAL', e['tema'], e['tit'], ok); mal += 1
        por.setdefault(e['tema'], []).append(e)
for tema, es in por.items():
    r = RAIZ/'ing'/f'ing-{tema}.md'
    b = r.read_bytes().decode('utf8'); crlf = '\r\n' in b; s = b.replace('\r\n', '\n')
    s = re.sub(r'\n:::resuelto [^\n]*\n.*?\n:::(?=\n)\n', '', s, flags=re.S)
    for e in es:
        m = list(re.finditer(r'^## ' + re.escape(e['sec']) + r'\n', s, flags=re.M))
        if len(m) != 1: print('SECCIÓN', tema, e['sec'], len(m)); mal += 1; continue
        fin = re.search(r'^#{1,2} ', s[m[0].end():], flags=re.M)
        i = m[0].end() + (fin.start() if fin else len(s))
        s = s[:i].rstrip('\n') + '\n\n' + caja(e) + '\n\n' + s[i:]
    if '--poner' in sys.argv and not mal: r.write_bytes((s.replace('\n', '\r\n') if crlf else s).encode('utf8'))
print(n, 'ejercicios,', mal, 'fallos'); sys.exit(1 if mal else 0)
