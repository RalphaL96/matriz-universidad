# Texturas de los kioscos de la feria (guion 21): azulejo de técnica, frente del mostrador y rótulo.
# python3 gen_kio.py <carpeta_salida>
import sys, os, random
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'kio_tex'); os.makedirs(OUT, exist_ok=True)
COL = {'PIG': '#F644B9', 'MAT': '#F45340', 'LUZ': '#FCDE3D', 'OND': '#4490FE', 'COD': '#49DE78'}
INK, PAPER = (14, 14, 19), (238, 235, 229)
# (número, nombre del rótulo, facultad)  — sur a norte; aprobados por el usuario el 15 dic 2026
KIO = [(1, 'AREPERA', 'MAT'), (2, 'CACHAPAS', 'LUZ'), (3, 'EMPANADAS', 'PIG'), (4, 'PARRILLA', 'MAT'),
       (5, 'ALMUERZO', 'COD'), (6, 'PASTA Y PIZZA', 'COD'), (7, 'CAFÉ Y PAN', 'OND'), (8, 'JUGOS Y POSTRES', 'PIG')]
def hx(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def mix(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def glyph(d, f, X, Y, s, col, rnd, t):
    """La técnica de la facultad en una celda; t ∈ [0,1] es la intensidad de la unidad (el degradado vive en la unidad)."""
    if f == 'PIG':
        r = s * (.14 + .36 * t); d.ellipse([X + s / 2 - r, Y + s / 2 - r, X + s / 2 + r, Y + s / 2 + r], fill=col)
    elif f == 'MAT':
        m = s * .08; w = max(2, int(s * .05)); k = 2 + int(round(t * 6))
        if t > .45: d.polygon([(X + m, Y + m), (X + s - m, Y + m), (X + m, Y + s - m)], fill=col)
        else: d.line([(X + m, Y + m), (X + s - m, Y + m), (X + m, Y + s - m), (X + m, Y + m)], fill=col, width=w)
        for j in range(1, k):
            u = j / k; d.line([(X + m + (s - 2 * m) * u, Y + s - m), (X + s - m, Y + m + (s - 2 * m) * u)], fill=col, width=w)
        d.line([(X + s - m, Y + m), (X + s - m, Y + s - m), (X + m, Y + s - m)], fill=col, width=w)
    elif f == 'LUZ':
        d.rounded_rectangle([X + s * .10, Y + s * .10, X + s * .90, Y + s * .90], radius=s * .16, fill=col)
    elif f == 'OND':
        n = 1 + int(round(t * 3))
        for k in range(n):
            y0 = Y + s * (.74 - k * .24); d.rectangle([X + s * .10, y0, X + s * .90, y0 + s * .17], fill=col)
    elif f == 'COD':
        w = max(3, int(s * (.06 + .2 * t)))
        if rnd.random() < .5:
            d.arc([X - s / 2, Y - s / 2, X + s / 2, Y + s / 2], 0, 90, fill=col, width=w); d.arc([X + s / 2, Y + s / 2, X + s * 1.5, Y + s * 1.5], 180, 270, fill=col, width=w)
        else:
            d.arc([X + s / 2, Y - s / 2, X + s * 1.5, Y + s / 2], 90, 180, fill=col, width=w); d.arc([X - s / 2, Y + s / 2, X + s / 2, Y + s * 1.5], 270, 360, fill=col, width=w)

def celdas(f, cols, rows, fg, bg, junta, px=96, out=None, sat_luz=False):
    """Paño de cols × rows celdas. Crece de izquierda a derecha (y un poco hacia arriba). junta = color de la junta (None = sin junta)."""
    S = px; im = Image.new('RGB', (cols * S, rows * S), bg); rnd = random.Random(7)
    for a in range(cols):
        for b in range(rows):
            t = .15 + .85 * ((a / (cols - 1)) * .8 + (1 - b / max(rows - 1, 1)) * .2)
            tile = Image.new('RGB', (S, S), bg); d = ImageDraw.Draw(tile)
            c = mix(bg, fg, .25 + .75 * t) if f == 'LUZ' else fg
            glyph(d, f, 0, 0, S, c, rnd, t)
            if junta:
                d.rectangle([0, 0, S - 1, S - 1], outline=junta, width=max(1, S // 40))
            im.paste(tile, (a * S, b * S))
    im.save(out); return out

def rotulo(n, nombre, f, out, W=5.4, H=0.6, ppm=400):
    """Banda del rótulo: color pleno de la facultad, número y nombre en tinta, en una sola línea (sin viudas)."""
    w, h = int(W * ppm), int(H * ppm); im = Image.new('RGB', (w, h), hx(COL[f])); d = ImageDraw.Draw(im)
    ft = ImageFont.truetype(os.path.join(HERE, 'Saira-800.ttf'), int(h * .46))
    num = '%02d' % n; pad = int(h * .30)
    d.text((pad, h / 2), num, font=ft, fill=INK, anchor='lm')
    nb = d.textbbox((0, 0), num, font=ft); x = pad + (nb[2] - nb[0]) + int(h * .45)
    d.rectangle([x - int(h * .24), int(h * .28), x - int(h * .24) + max(3, int(h * .025)), int(h * .72)], fill=INK)   # filete, separado del texto
    d.text((x, h / 2), nombre, font=ft, fill=INK, anchor='lm')
    im.save(out)

if __name__ == '__main__':
    for n, nombre, f in KIO:
        # azulejo de 15 cm detrás de la línea caliente: 34 × 8 celdas = 5,10 × 1,20 m, técnica en color sobre papel, junta clara
        celdas(f, 34, 8, hx(COL[f]), PAPER, (205, 201, 194), out=os.path.join(OUT, 'kio_azulejo_%d.png' % n))
        # frente del mostrador hacia la feria: 36 × 6 celdas = 5,40 × 0,90 m, técnica en color sobre tinta
        celdas(f, 36, 6, hx(COL[f]), INK, None, out=os.path.join(OUT, 'kio_frente_%d.png' % n))
        rotulo(n, nombre, f, os.path.join(OUT, 'kio_rotulo_%d.png' % n))
    print('ok', len(os.listdir(OUT)))
