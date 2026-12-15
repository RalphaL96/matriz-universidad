# Universidad Matriz · guion 21: interiores de los 8 kioscos de la feria de comida (PB-13).
# Colección UM_kioscos (fuera del IFC). Texturas en kio_tex\ junto al .blend (gen_kio.py).
# Oculta (no borra) las cajas 'Puesto N · cocina' y 'Puesto N · mostrador' del IFC y arma en su lugar un kiosco abierto:
# muros con ventana de servicio y puerta lateral, azulejo de técnica, línea caliente bajo campana conectada a la chimenea,
# mostrador interior con el equipo de cada comida, mostrador de la feria con la técnica al frente, rótulo, luz y cocineros.
# Ningún objeto nuevo lleva 'Puesto ' en el nombre: el guion 20 sigue midiendo los puestos del IFC (banderola y menú no se mueven).
# Uso: exec del archivo; luego dn['kio_build']() ; dn['kio_camaras']() ; dn['kio_corte'](True|False)
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix

sc = bpy.context.scene
D = os.path.dirname(os.path.abspath(bpy.data.filepath)); TEX = os.path.join(D, 'kio_tex')
M = 14.4
KX0 = 0.35 * M; KX1 = KX0 + 3.4; MX1 = KX1 + 0.9; H = 3.2; T = 0.12      # caja del puesto (um_ifc.py) y mostrador
HX0, HX1 = KX0 + T, KX0 + T + 0.75                                       # línea caliente contra el fondo
FX0, FX1 = KX1 - T - 0.75, KX1 - T                                        # mostrador interior bajo la ventana
DX0, DX1 = 6.10, 7.00
ZF = 1.0                                                                   # tablero del mostrador interior (a la vista sobre el de la feria)                                                     # puerta en el muro sur (da al paso de 1,8 m entre puestos)
def Y0(i): return 4 * M + i * 7.2 + 0.9
# (número, comida, facultad) — aprobados por el usuario el 15 dic 2026, de sur a norte
KIO = [(1, 'arepera', 'MAT'), (2, 'cachapas', 'LUZ'), (3, 'empanadas', 'PIG'), (4, 'parrilla', 'MAT'),
       (5, 'almuerzo', 'COD'), (6, 'pasta', 'COD'), (7, 'cafe', 'OND'), (8, 'jugos', 'PIG')]
LUZ_TIRA = 2.2; LUZ_FUEGO = 6.0; LUZ_W = 260.0          # tira lineal, brasas, luz de área por kiosco (W)

def lin(hexs):
    h = hexs.lstrip('#')
    f = lambda v: (lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4)(int(v, 16) / 255)
    return (f(h[0:2]), f(h[2:4]), f(h[4:6]))
INK, PAPER = lin('#0E0E13'), lin('#EEEBE5')
FAC = {'PIG': lin('#F644B9'), 'MAT': lin('#F45340'), 'LUZ': lin('#FCDE3D'), 'OND': lin('#4490FE'), 'COD': lin('#49DE78')}

def mat(name, c, rough=0.5, metal=0.0, emis=0.0, emis_col=None, alpha=1.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Emission Color'].default_value = (*(emis_col or c), 1); b.inputs['Emission Strength'].default_value = emis
    if alpha < 1:
        b.inputs['Transmission Weight'].default_value = 1.0; b.inputs['IOR'].default_value = 1.45
        b.inputs['Roughness'].default_value = 0.02
    m.diffuse_color = (*c, 1); return m

def mat_img(name, fn, rough=0.35, interp='Closest'):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes):
        if n.type not in ('BSDF_PRINCIPLED', 'OUTPUT_MATERIAL'): nt.nodes.remove(n)
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, fn), check_existing=True)
    t.interpolation = 'Cubic' if interp == 'Cubic' else 'Linear'; t.extension = 'CLIP'
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough; b.inputs['Emission Strength'].default_value = 0.0
    return m

MT = {}
def _mats():
    muro = bpy.data.materials.get('Muro interior')           # el papel del modelo (um_materiales_v1.py), si existe
    MT.update({
        'muro': muro or mat('kio_muro', PAPER, 0.6), 'tinta': mat('kio_tinta', INK, 0.45),
        'acero': mat('kio_acero', lin('#A9ADB2'), 0.28, metal=0.95), 'acero_mate': mat('kio_acero_mate', lin('#8E9196'), 0.5, metal=0.9),
        'hierro': mat('kio_hierro', lin('#1F1F22'), 0.55, metal=0.6), 'madera': mat('kio_madera', lin('#B8895A'), 0.45),
        'piso': mat('kio_piso_antideslizante', lin('#5B5E62'), 0.75), 'goma': mat('kio_goma', lin('#2A2B2E'), 0.9),
        'vidrio': mat('kio_vidrio', (0.92, 0.95, 0.96), alpha=0.1), 'figura': mat('kio_figura', lin('#26262C'), 0.8),
        'delantal': mat('kio_delantal', PAPER, 0.8), 'barro': mat('kio_barro', lin('#9C4A2F'), 0.85),
        'luz': mat('kio_luz_tira', (1, 1, 1), 0.5, emis=LUZ_TIRA, emis_col=(1.0, 0.90, 0.76)),
        'fuego': mat('kio_fuego', lin('#FF7A1A'), 0.5, emis=LUZ_FUEGO, emis_col=(1.0, 0.36, 0.06)),
        'brasa': mat('kio_brasa', lin('#3A1A12'), 0.9, emis=1.2, emis_col=(1.0, 0.25, 0.05)),
        'aceite': mat('kio_aceite', lin('#D8A21E'), 0.05),
        'nevera_luz': mat('kio_nevera_luz', (1, 1, 1), 0.4, emis=1.4, emis_col=(0.88, 0.94, 1.0)),
    })
    for k, h in {'masa': '#E8D3A0', 'arepa': '#D7AE6C', 'cachapa': '#E6B33F', 'carne': '#5E301C', 'pollo': '#C98B4E',
                 'queso': '#F3EEDC', 'aguacate': '#9DBF5A', 'caraota': '#2A1D1A', 'arroz': '#F2EFE6', 'tajada': '#D98B2B',
                 'tomate': '#C9352B', 'pasta': '#EBC67A', 'salsa': '#A8261C', 'cafe': '#3B2416', 'pan': '#C98A3E',
                 'naranja': '#F08A1C', 'fresa': '#D2283A', 'mango': '#F5B82E', 'lechosa': '#F2803A', 'patilla': '#E8505B',
                 'limon': '#7DB843', 'leche': '#F5F1E8', 'chocolate': '#4A2A1A', 'empanada': '#D99A3A', 'quesillo': '#E9C266'}.items():
        MT[k] = mat('kio_comida_' + k, lin(h), 0.55)
    for f, c in FAC.items(): MT[f] = mat('kio_color_' + f, c, 0.4)
    MT['campana'] = MT['acero']; MT['campana_luz'] = MT['luz']        # objetos aparte: el corte los quita

COL = None
def _col():
    global COL
    COL = bpy.data.collections.get('UM_kioscos')
    if COL:
        for o in list(COL.objects):
            d = o.data; bpy.data.objects.remove(o, do_unlink=True)
            if d is not None and d.users == 0:
                (bpy.data.meshes if isinstance(d, bpy.types.Mesh) else bpy.data.lights).remove(d)
    else:
        COL = bpy.data.collections.new('UM_kioscos'); sc.collection.children.link(COL)
    return COL

# ---------- geometría ----------
BM = {}
def bm_of(k):
    if k not in BM: BM[k] = bmesh.new()
    return BM[k]
def rbox(k, cx, cy, z0, z1, lx, ly, ang=0.0):
    bm = bm_of(k); c, s = math.cos(ang), math.sin(ang)
    v = [bm.verts.new((cx + x * c - y * s, cy + x * s + y * c, z)) for z in (z0, z1)
         for x, y in ((-lx / 2, -ly / 2), (lx / 2, -ly / 2), (lx / 2, ly / 2), (-lx / 2, ly / 2))]
    for f in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
        bm.faces.new([v[i] for i in f])
def box(k, x0, y0, x1, y1, z0, z1): rbox(k, (x0 + x1) / 2, (y0 + y1) / 2, z0, z1, x1 - x0, y1 - y0)
def cyl(k, x, y, z0, z1, r0, r1=None, seg=16):
    bmesh.ops.create_cone(bm_of(k), cap_ends=True, segments=seg, radius1=r0, radius2=r0 if r1 is None else r1,
                          depth=z1 - z0, matrix=Matrix.Translation((x, y, (z0 + z1) / 2)))
def cylh(k, p, q, r, seg=10):
    p, q = Vector(p), Vector(q); d = q - p
    bmesh.ops.create_cone(bm_of(k), cap_ends=True, segments=seg, radius1=r, radius2=r, depth=d.length,
                          matrix=Matrix.Translation((p + q) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4())
def esfera(k, x, y, z, r, sub=1):
    bmesh.ops.create_icosphere(bm_of(k), subdivisions=sub, radius=r, matrix=Matrix.Translation((x, y, z)))
def cupula(k, x, y, z, r):
    bm = bm_of(k); ret = bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=10, radius=r, matrix=Matrix.Translation((x, y, z)))
    bmesh.ops.delete(bm, geom=[v for v in ret['verts'] if v.co.z < z - 1e-4], context='VERTS')
def plano(name, C, n, w, h, m):
    """Lámina con imagen: C centro, n normal hacia quien mira; la derecha de quien mira es arriba × n."""
    C = Vector(C); n = Vector(n).normalized(); up = Vector((0, 0, 1)); r = up.cross(n).normalized()
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    vs = [bm.verts.new(C + r * (sx * w / 2) + up * (sy * h / 2)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    f = bm.faces.new(vs)
    for l, (a, b) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = (a, b)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new(name, me); COL.objects.link(o); return o
def flush(prefix):
    for k, bm in BM.items():
        me = bpy.data.meshes.new(prefix + '_' + k); bm.to_mesh(me); bm.free()
        if k in ('figura', 'delantal', 'barro') or k in ('naranja', 'fresa', 'mango', 'limon', 'lechosa', 'pan'):
            for p in me.polygons: p.use_smooth = True
        o = bpy.data.objects.new(me.name, me); COL.objects.link(o); me.materials.append(MT[k])
        if k in ('luz', 'campana_luz'): o.visible_shadow = False
    BM.clear()

rnd = random.Random(21)
def cocinero(x, y, h=None, gorro=True):
    h = h or rnd.uniform(1.62, 1.82)
    bmesh.ops.create_cone(bm_of('figura'), cap_ends=True, segments=12, radius1=0.21, radius2=0.11, depth=h * 0.84, matrix=Matrix.Translation((x, y, h * 0.42)))
    bmesh.ops.create_icosphere(bm_of('figura'), subdivisions=2, radius=h * 0.068, matrix=Matrix.Translation((x, y, h * 0.93)))
    bmesh.ops.create_cone(bm_of('delantal'), cap_ends=True, segments=12, radius1=0.225, radius2=0.15, depth=h * 0.50, matrix=Matrix.Translation((x, y, h * 0.30)))
    if gorro: cyl('delantal', x, y, h * 0.975, h * 1.04, h * 0.062)
def cliente(x, y, h=None):
    h = h or rnd.uniform(1.58, 1.84)
    bmesh.ops.create_cone(bm_of('figura'), cap_ends=True, segments=12, radius1=0.21, radius2=0.10, depth=h * 0.84, matrix=Matrix.Translation((x, y, h * 0.42)))
    bmesh.ops.create_icosphere(bm_of('figura'), subdivisions=2, radius=h * 0.068, matrix=Matrix.Translation((x, y, h * 0.93)))

# ---------- piezas de cocina (y0..y1 a lo largo del puesto; x según la línea) ----------
def mueble(y0, y1, x0=HX0, x1=HX1, h=0.86, top='acero'):
    box('acero_mate', x0, y0 + 0.005, x1, y1 - 0.005, 0.10, h - 0.04); box('tinta', x0 + 0.04, y0 + 0.02, x1 - 0.04, y1 - 0.02, 0.0, 0.10)
    box(top, x0, y0, x1, y1, h - 0.04, h)
    # tiradores: una línea por puerta de 0,6
    n = max(1, int(round((y1 - y0) / 0.6))); xf = x1 if x0 == HX0 else x0
    for j in range(n):
        yc = y0 + (j + 0.5) * (y1 - y0) / n; s = 1 if x0 == HX0 else -1
        box('acero', xf, yc - 0.12, xf + s * 0.02, yc + 0.12, h - 0.16, h - 0.13) if s > 0 else box('acero', xf - 0.02, yc - 0.12, xf, yc + 0.12, h - 0.16, h - 0.13)
def plancha(y0, y1):
    mueble(y0, y1); box('hierro', HX0 + 0.05, y0 + 0.04, HX1 - 0.04, y1 - 0.04, 0.86, 0.90)
    box('acero', HX0, y0, HX0 + 0.06, y1, 0.86, 1.02)
def budare(y0, y1, n=2, comida='arepa', k=4):
    mueble(y0, y1); w = (y1 - y0) / n
    for j in range(n):
        yc = y0 + (j + 0.5) * w; xc = (HX0 + HX1) / 2; r = min(0.30, w / 2 - 0.04)
        cyl('hierro', xc, yc, 0.86, 0.89, r + 0.02, seg=24); cyl('brasa', xc, yc, 0.855, 0.862, r - 0.04, seg=24)
        for q in range(k):
            a = q * 2 * math.pi / k + j; cyl(comida, xc + 0.15 * math.cos(a), yc + 0.15 * math.sin(a), 0.89, 0.915, 0.075, seg=14)
def fogon(y0, y1, ollas=(('caraota', 0.18, 0.30), ('arroz', 0.16, 0.22))):
    mueble(y0, y1); box('hierro', HX0 + 0.04, y0 + 0.03, HX1 - 0.04, y1 - 0.03, 0.86, 0.90)
    w = (y1 - y0) / len(ollas)
    for j, (c, r, h) in enumerate(ollas):
        yc = y0 + (j + 0.5) * w; xc = (HX0 + HX1) / 2
        cyl('acero', xc, yc, 0.90, 0.90 + h, r, seg=20); cyl(c, xc, yc, 0.90 + h - 0.03, 0.90 + h - 0.01, r - 0.012, seg=20)
        cylh('acero', (xc + r, yc, 0.90 + h - 0.05), (xc + r + 0.07, yc, 0.90 + h - 0.05), 0.012)
def freidora(y0, y1=None, cestas=2):
    y1 = y1 or y0 + 0.45
    box('acero_mate', HX0, y0, HX1, y1, 0.0, 0.92); box('aceite', HX0 + 0.08, y0 + 0.05, HX1 - 0.12, y1 - 0.05, 0.92, 0.925)
    box('acero', HX0, y0, HX0 + 0.10, y1, 0.92, 1.10)
    for j in range(cestas):
        yc = y0 + (j + 0.5) * (y1 - y0) / cestas
        box('hierro', HX0 + 0.12, yc - 0.08, HX0 + 0.45, yc + 0.08, 0.93, 1.06); cylh('tinta', (HX0 + 0.45, yc, 1.05), (HX0 + 0.75, yc, 1.10), 0.014)
def parrilla(y0, y1, cortes=8):
    box('tinta', HX0, y0, HX1, y1, 0.0, 0.74); box('brasa', HX0 + 0.06, y0 + 0.06, HX1 - 0.06, y1 - 0.06, 0.74, 0.78)
    for q in range(int((y1 - y0) / 0.12)):
        esfera('fuego', rnd.uniform(HX0 + 0.12, HX1 - 0.12), rnd.uniform(y0 + 0.1, y1 - 0.1), 0.78, 0.035, 0)
    box('acero', HX0, y0, HX1, y0 + 0.03, 0.74, 0.92); box('acero', HX0, y1 - 0.03, HX1, y1, 0.74, 0.92)
    box('acero', HX0, y0, HX0 + 0.03, y1, 0.74, 1.02)
    for q in range(int((y1 - y0) / 0.045)):
        cylh('acero', (HX0 + 0.04, y0 + 0.03 + q * 0.045, 0.88), (HX1 - 0.02, y0 + 0.03 + q * 0.045, 0.88), 0.006, 6)
    for q in range(cortes):
        c = 'carne' if q % 3 else 'pollo'; yc = y0 + 0.2 + q * (y1 - y0 - 0.4) / max(cortes - 1, 1)
        rbox(c, rnd.uniform(HX0 + 0.25, HX1 - 0.2), yc, 0.886, 0.92, 0.22, 0.12, rnd.uniform(-0.3, 0.3))
def nevera(y0, ancho=0.70, vidrio=False, frente=('naranja', 'leche', 'limon')):
    x0, x1 = HX0, HX0 + 0.72
    box('acero', x0, y0, x1, y0 + ancho, 0.0, 2.02); box('tinta', x1, y0 + 0.02, x1 + 0.005, y0 + ancho - 0.02, 0.08, 0.10)
    if vidrio:
        box('nevera_luz', x1 - 0.05, y0 + 0.05, x1 - 0.04, y0 + ancho - 0.05, 0.15, 1.90)
        for z in (0.35, 0.75, 1.15, 1.55):
            for q in range(5):
                cyl(frente[(q + int(z * 4)) % len(frente)], x1 - 0.12, y0 + 0.1 + q * (ancho - 0.2) / 4, z, z + 0.24, 0.035, seg=10)
        box('vidrio', x1 + 0.002, y0 + 0.04, x1 + 0.012, y0 + ancho - 0.04, 0.12, 1.94)
    else:
        box('acero_mate', x1, y0 + 0.02, x1 + 0.01, y0 + ancho - 0.02, 1.05, 1.98); box('acero_mate', x1, y0 + 0.02, x1 + 0.01, y0 + ancho - 0.02, 0.12, 1.02)
    cylh('acero', (x1 + 0.04, y0 + ancho - 0.08, 0.95), (x1 + 0.04, y0 + ancho - 0.08, 1.30), 0.012)
def fregadero(y0, y1):
    mueble(y0, y1); box('acero_mate', HX0 + 0.12, y0 + 0.06, HX1 - 0.12, y1 - 0.06, 0.70, 0.861)
    cylh('acero', (HX0 + 0.06, (y0 + y1) / 2, 0.86), (HX0 + 0.06, (y0 + y1) / 2, 1.20), 0.015)
    cylh('acero', (HX0 + 0.06, (y0 + y1) / 2, 1.20), (HX0 + 0.30, (y0 + y1) / 2, 1.16), 0.013)
def horno_pizza(y0, y1):
    xc = HX0 + 0.62; yc = (y0 + y1) / 2; r = min(0.6, (y1 - y0) / 2 - 0.05)
    box('tinta', HX0, y0, HX0 + 1.25, y1, 0.0, 0.95); cupula('barro', xc, yc, 0.95, r)
    box('tinta', xc + r - 0.15, yc - 0.24, xc + r + 0.04, yc + 0.24, 0.95, 1.30)
    box('fuego', xc + r + 0.041, yc - 0.18, xc + r + 0.045, yc + 0.18, 0.98, 1.20)
    cylh('campana', (xc, yc, 0.95 + r * 0.9), (xc, yc, 2.12), 0.10)
    cyl('pasta', xc + r + 0.25, yc, 0.97, 0.99, 0.15, seg=20); cyl('salsa', xc + r + 0.25, yc, 0.99, 0.995, 0.13, seg=20)
def horno_conv(y0):
    mueble(y0, y0 + 0.80); box('acero', HX0, y0 + 0.02, HX1 - 0.02, y0 + 0.78, 0.86, 1.48)
    box('tinta', HX1 - 0.02, y0 + 0.08, HX1, y0 + 0.62, 0.95, 1.40); box('fuego', HX1 - 0.03, y0 + 0.12, HX1 - 0.025, y0 + 0.58, 1.0, 1.35)
def campana(y0, y1, chim_y):
    box('campana', HX0, y0, HX0 + 1.15, y1, 2.10, 2.60); box('campana', HX0 + 0.05, y0 + 0.05, HX0 + 1.10, y1 - 0.05, 2.08, 2.10)
    for q in range(3):
        yc = y0 + (q + 0.5) * (y1 - y0) / 3; box('campana_luz', HX0 + 0.60, yc - 0.25, HX0 + 0.95, yc + 0.25, 2.075, 2.08)
    box('campana', KX0 + 0.40, chim_y - 0.40, KX0 + 1.20, chim_y + 0.40, 2.60, H)          # ducto al pie de la chimenea del IFC

def mostrador_int(y0, y1, top='acero'):
    mueble(y0, y1, FX0, FX1, h=ZF, top=top)
def bandejas(y0, y1, comidas, z=ZF, x0=None, x1=None, filas=2):
    """Baño María / vitrina: bandejas GN embutidas con comida."""
    x0 = x0 or FX0 + 0.08; x1 = x1 or FX1 - 0.06
    n = math.ceil(len(comidas) / filas); w = (y1 - y0) / n; d = (x1 - x0) / filas
    for q, c in enumerate(comidas):
        a, b = q % n, q // n
        ya, xa = y0 + a * w, x0 + b * d
        box('acero', xa + 0.01, ya + 0.01, xa + d - 0.01, ya + w - 0.01, z - 0.06, z + 0.005)
        box(c, xa + 0.03, ya + 0.03, xa + d - 0.03, ya + w - 0.03, z, z + 0.02)
def vitrina(y0, y1, comidas, alta=0.42, luz=True):
    z = ZF + 0.02; bandejas(y0, y1, comidas, z=z)
    box('vidrio', FX1 - 0.02, y0, FX1, y1, z, z + alta)                 # vidrio hacia el cliente
    box('vidrio', FX0 + 0.12, y0, FX1, y1, z + alta, z + 0.01 + alta)
    box('acero', FX0 + 0.10, y0, FX0 + 0.12, y1, z, z + 0.01 + alta)
    for yy in (y0, y1 - 0.02): box('acero', FX0 + 0.10, yy, FX1, yy + 0.02, z, z + 0.01 + alta)
    if luz: box('luz', FX0 + 0.2, y0 + 0.05, FX1 - 0.1, y1 - 0.05, z - 0.005 + alta, z - 0.002 + alta)
def estante(y0, y1, z=1.75, frascos=('caraota', 'arroz', 'tomate', 'masa'), x0=None):
    """Repisa en el muro norte o sur (paralela a x)."""
    x0 = x0 or HX1 + 0.2
    box('acero', x0, y0, x0 + 1.2, y1, z, z + 0.03)
    for q in range(6):
        cyl(frascos[q % len(frascos)], x0 + 0.1 + q * 0.2, (y0 + y1) / 2, z + 0.03, z + 0.22, 0.07, seg=12)
def platos(y, comidas, n=3, x=None):
    x = x or (KX1 + MX1) / 2
    for q in range(n):
        yy = y + q * 0.35; cyl('muro', x, yy, 1.05, 1.065, 0.13, seg=20); cyl(comidas[q % len(comidas)], x, yy, 1.065, 1.09, 0.08, seg=16)
def licuadora(x, y, c):
    box('tinta', x - 0.09, y - 0.09, x + 0.09, y + 0.09, (ZF + 0.00), (ZF + 0.16)); cyl('vidrio', x, y, (ZF + 0.16), (ZF + 0.46), 0.075, 0.09, seg=14)
    cyl(c, x, y, (ZF + 0.17), (ZF + 0.36), 0.07, 0.083, seg=14); cyl('tinta', x, y, (ZF + 0.46), (ZF + 0.50), 0.092, seg=14)
def frutero(x, y, frutas):
    cyl('madera', x, y, 0.90, 0.96, 0.22, 0.26, seg=20)
    for q, c in enumerate(frutas * 3):
        a = q * 2.4; rr = 0.06 + 0.12 * ((q * 37) % 10) / 10
        esfera(c, x + rr * math.cos(a), y + rr * math.sin(a), 1.0 + 0.03 * (q % 3), 0.05 + 0.01 * (q % 2), 2)
def cafetera(x, y, fac):
    box(fac, x - 0.28, y - 0.40, x + 0.28, y + 0.40, (ZF + 0.00), (ZF + 0.48)); box('acero', x - 0.30, y - 0.42, x + 0.30, y + 0.42, (ZF + 0.48), (ZF + 0.52))
    for d in (-0.22, 0.0, 0.22):
        box('acero', x - 0.36, y + d - 0.05, x - 0.28, y + d + 0.05, (ZF + 0.20), (ZF + 0.26)); cylh('tinta', (x - 0.36, y + d, (ZF + 0.22)), (x - 0.48, y + d, (ZF + 0.18)), 0.015)
        cyl('muro', x - 0.32, y + d, (ZF + 0.00), (ZF + 0.07), 0.035, 0.045, seg=12)
    for q in range(8): cyl('muro', x - 0.18 + (q % 4) * 0.12, y - 0.2 + (q // 4) * 0.4, (ZF + 0.52), (ZF + 0.58), 0.035, 0.045, seg=12)
def molino(x, y, c='cafe'):
    box('tinta', x - 0.10, y - 0.12, x + 0.10, y + 0.12, (ZF + 0.00), (ZF + 0.30)); cyl('vidrio', x, y, (ZF + 0.30), (ZF + 0.58), 0.06, 0.11, seg=14)
    cyl(c, x, y, (ZF + 0.31), (ZF + 0.46), 0.058, 0.09, seg=14)
def caja_registradora(y):
    box('tinta', MX1 - 0.40, y - 0.18, MX1 - 0.12, y + 0.18, 1.05, 1.09); rbox('tinta', MX1 - 0.30, y, 1.09, 1.33, 0.03, 0.30, 0)
    box('nevera_luz', MX1 - 0.285, y - 0.14, MX1 - 0.28, y + 0.14, 1.12, 1.30)

# ---------- caparazón común ----------
def caparazon(i, n, f):
    y0 = Y0(i); y1 = y0 + 5.4; a, b = y0 + T, y1 - T
    box('muro', KX0, y0, KX0 + T, y1, 0.0, H)                                                    # fondo
    box('muro', KX0, y1 - T, KX1, y1, 0.0, H)                                                    # norte
    box('muro', KX0, y0, DX0, y0 + T, 0.0, H); box('muro', DX1, y0, KX1, y0 + T, 0.0, H)          # sur, con puerta
    box('muro', DX0, y0, DX1, y0 + T, 2.10, H)
    box('tinta', DX0 + 0.02, y0 + 0.04, DX1 - 0.02, y0 + 0.08, 0.0, 2.08)                         # hoja de puerta
    box('acero', DX1 - 0.10, y0 - 0.01, DX1 - 0.08, y0 + 0.13, 1.0, 1.15)
    box('muro', KX1 - T, y0, KX1, y1, 0.0, 0.95); box('muro', KX1 - T, y0, KX1, y1, 2.45, H)      # frente: ventana de servicio
    box('acero', KX1 - T, y0 + T, KX1, y0 + T + 0.04, 0.95, 2.45); box('acero', KX1 - T, b - 0.04, KX1, b, 0.95, 2.45)
    box('tinta', KX1 - T - 0.26, a, KX1 - T, b, 2.27, 2.45)                                        # caja de la santamaría
    box('piso', KX0 + T, a, KX1 - T, b, 0.0, 0.012)
    box('luz', 6.6, a + 0.4, 6.68, b - 0.4, H - 0.04, H - 0.005); box('luz', 7.9, a + 0.4, 7.98, b - 0.4, H - 0.04, H - 0.005)
    # mostrador de la feria: cuerpo de tinta, tablero de madera, apoyapié
    box('tinta', KX1, y0, MX1, y1, 0.0, 1.0); box('madera', KX1 - 0.02, y0, MX1 + 0.05, y1, 1.0, 1.05)
    cylh('acero', (MX1 + 0.18, y0 + 0.1, 0.22), (MX1 + 0.18, y1 - 0.1, 0.22), 0.025)
    for yy in (y0 + 0.3, (y0 + y1) / 2, y1 - 0.3): cylh('acero', (MX1, yy, 0.22), (MX1 + 0.18, yy, 0.22), 0.015)
    # caballete de la pizarra del guion 20 (centro x 10,48 · y y0+0,25 · z 1,45): la pizarra ya no flota
    yb = y0 + 0.25; xb = 0.7 * M + 0.4 - 0.02          # borde del alero (PUESTOS x1 + 0,4 = 10,48) menos 2 cm
    for d in (-0.27, 0.27): cylh('tinta', (xb - 0.05, yb + d, 0.0), (xb - 0.01, yb + d, 1.92), 0.016, 8)
    cylh('tinta', (xb - 0.35, yb, 0.0), (xb - 0.03, yb, 1.80), 0.014, 8)
    box('tinta', xb - 0.015, yb - 0.31, xb - 0.002, yb + 0.31, 0.99, 1.91)
    # láminas: azulejo de técnica, frente del mostrador, rótulo
    plano('kio_%d_azulejo' % n, (HX0 + 0.004, (a + b) / 2, 1.50), (1, 0, 0), 5.10, 1.20, mat_img('kio_azulejo_%d' % n, 'kio_azulejo_%d.png' % n, 0.15))
    plano('kio_%d_frente' % n, (MX1 + 0.004, (y0 + y1) / 2, 0.52), (1, 0, 0), 5.40, 0.90, mat_img('kio_frente_%d' % n, 'kio_frente_%d.png' % n, 0.4))
    plano('kio_%d_rotulo' % n, (KX1 + 0.004, (y0 + y1) / 2, 2.84), (1, 0, 0), 5.40, 0.60, mat_img('kio_rotulo_%d' % n, 'kio_rotulo_%d.png' % n, 0.5, 'Cubic'))
    return y0, y1, a, b

# ---------- un interior por comida ----------
def interior(tipo, f, y0, y1, a, b):
    cy_ = y0 + 2.7                                        # chimenea del IFC al centro del puesto
    campana(a + 0.25, b - 0.25, cy_)
    ax = (HX1 + FX0) / 2                                   # pasillo de trabajo
    if tipo == 'arepera':
        nevera(a, 0.70); budare(a + 0.70, a + 2.30, 2, 'arepa', 5); plancha(a + 2.30, a + 3.40)
        freidora(a + 3.40, a + 3.85); fregadero(a + 3.85, b)
        mostrador_int(a, b); vitrina(a + 0.9, b - 0.3, ['pollo', 'aguacate', 'queso', 'caraota', 'carne', 'queso', 'tomate', 'pollo'])
        bandejas(a + 0.1, a + 0.8, ['masa', 'masa'], filas=1)
        for q in range(4): cyl('masa', FX0 + 0.2, a + 0.2 + q * 0.15, ZF + 0.005, ZF + 0.03, 0.07, seg=12)
        cocinero(ax - 0.2, a + 1.5); cocinero(ax + 0.3, a + 3.6); platos(y0 + 1.2, ['arepa', 'arepa', 'arepa'])
        estante(b - 0.30, b - 0.05)
    elif tipo == 'cachapas':
        nevera(a, 0.70); budare(a + 0.70, a + 3.10, 3, 'cachapa', 3); plancha(a + 3.10, a + 3.95); fregadero(a + 3.95, b)
        mostrador_int(a, b)
        box('tinta', FX0 + 0.1, a + 0.15, FX0 + 0.5, a + 0.6, ZF, ZF + 0.35); cyl('acero', FX0 + 0.3, a + 0.38, ZF + 0.35, ZF + 0.55, 0.1, 0.16)  # molino de maíz
        for q in range(9): cylh('cachapa', (FX0 + 0.22 + (q % 3) * 0.12, a + 0.9 + (q // 3) * 0.12, ZF + 0.02), (FX0 + 0.22 + (q % 3) * 0.12, a + 0.9 + (q // 3) * 0.12, ZF + 0.18), 0.04, 10)  # jojotos
        vitrina(a + 1.6, b - 0.3, ['queso', 'queso', 'carne', 'pollo', 'leche', 'queso'])
        cocinero(ax - 0.1, a + 1.8); cocinero(ax + 0.3, a + 0.8); platos(y0 + 1.5, ['cachapa', 'cachapa'], 2)
        estante(b - 0.30, b - 0.05, frascos=('cachapa', 'masa', 'leche'))
    elif tipo == 'empanadas':
        nevera(a, 0.70); freidora(a + 0.70, a + 1.15); freidora(a + 1.15, a + 1.60); freidora(a + 1.60, a + 2.05)
        mueble(a + 2.05, a + 3.9, top='madera')
        for q in range(10): rbox('masa', HX0 + 0.25 + (q % 2) * 0.25, a + 2.25 + (q // 2) * 0.32, 0.86, 0.875, 0.16, 0.16, 0.3)
        cyl('madera', HX0 + 0.4, a + 3.55, 0.90, 0.95, 0.04, seg=10)
        fregadero(a + 3.9, b)
        mostrador_int(a, b); vitrina(a + 0.4, b - 1.0, ['empanada', 'empanada', 'empanada', 'tajada', 'empanada', 'empanada'], luz=True)
        for q in range(14): rbox('empanada', FX0 + 0.25 + (q % 2) * 0.25, a + 0.6 + (q // 2) * 0.48, ZF + 0.03, ZF + 0.06, 0.17, 0.09, 0.4)
        bandejas(b - 0.95, b - 0.1, ['salsa', 'aguacate'], filas=1)
        cocinero(ax - 0.2, a + 1.2); cocinero(ax, a + 3.0); platos(y0 + 1.0, ['empanada'] * 3)
        estante(b - 0.30, b - 0.05, frascos=('aceite', 'masa', 'queso'))
    elif tipo == 'parrilla':
        nevera(a, 0.70); parrilla(a + 0.70, a + 3.30, 10); mueble(a + 3.30, a + 4.20, top='madera')
        for q in range(3): rbox('carne', HX0 + 0.35, a + 3.5 + q * 0.22, 0.86, 0.90, 0.26, 0.16, 0.1)
        fregadero(a + 4.20, b)
        mostrador_int(a, b); vitrina(a + 0.3, a + 2.8, ['carne', 'carne', 'pollo', 'carne', 'pollo', 'carne'])
        bandejas(a + 2.9, b - 0.2, ['tajada', 'arroz', 'aguacate', 'tomate'])
        cocinero(ax - 0.3, a + 1.5); cocinero(ax + 0.2, a + 3.6); platos(y0 + 0.9, ['carne', 'pollo', 'carne'])
        cylh('acero', (HX1 + 0.05, a + 1.2, 1.25), (HX1 + 0.05, a + 2.8, 1.25), 0.015)        # barra de utensilios
        for q in range(4): cylh('hierro', (HX1 + 0.05, a + 1.4 + q * 0.4, 1.24), (HX1 + 0.08, a + 1.4 + q * 0.4, 0.98), 0.01)
    elif tipo == 'almuerzo':
        nevera(a, 0.70); fogon(a + 0.70, a + 2.50, (('caraota', 0.18, 0.30), ('arroz', 0.17, 0.26), ('carne', 0.18, 0.30)))
        fogon(a + 2.50, a + 3.60, (('salsa', 0.17, 0.32), ('tajada', 0.15, 0.10))); fregadero(a + 3.60, a + 4.40); nevera(a + 4.46, b - a - 4.46)
        mostrador_int(a, b)
        bandejas(a + 0.2, b - 0.2, ['caraota', 'arroz', 'carne', 'tajada', 'pollo', 'aguacate', 'arroz', 'tomate', 'caraota', 'carne'])
        box('vidrio', FX1 - 0.02, a + 0.2, FX1, b - 0.2, ZF + 0.02, ZF + 0.45); box('vidrio', FX0 + 0.25, a + 0.2, FX1, b - 0.2, ZF + 0.45, ZF + 0.46)
        cocinero(ax - 0.2, a + 1.4); cocinero(ax + 0.3, a + 3.2); platos(y0 + 1.0, ['caraota', 'arroz', 'carne'])
        for q in range(6): box('muro', FX0 + 0.05, a + 0.3 + q * 0.11, FX0 + 0.25, a + 0.36 + q * 0.11, ZF + 0.0, ZF + 0.07)
    elif tipo == 'pasta':
        nevera(a, 0.70); fogon(a + 0.70, a + 2.0, (('pasta', 0.20, 0.36), ('salsa', 0.17, 0.24))); fregadero(a + 2.0, a + 2.70)
        horno_pizza(a + 2.70, b)
        mostrador_int(a, b, top='madera')
        for q in range(3): cyl('masa', FX0 + 0.35, a + 0.6 + q * 0.55, ZF, ZF + 0.015, 0.22, seg=24)
        cyl('pasta', FX0 + 0.35, a + 0.6, ZF + 0.015, ZF + 0.025, 0.2, seg=24); cyl('salsa', FX0 + 0.35, a + 0.6, ZF + 0.025, ZF + 0.03, 0.18, seg=24)
        vitrina(a + 2.4, b - 0.2, ['salsa', 'queso', 'tomate', 'aguacate', 'pasta', 'carne'])
        cocinero(ax - 0.1, a + 1.3); cocinero(ax + 0.2, a + 3.2); platos(y0 + 1.0, ['pasta', 'salsa', 'pasta'])
        estante(a + 0.05, a + 0.30, frascos=('pasta', 'tomate', 'salsa'))
    elif tipo == 'cafe':
        nevera(a, 0.70, vidrio=True, frente=('leche', 'naranja', 'leche')); horno_conv(a + 0.70); horno_conv(a + 1.50)
        mueble(a + 2.30, a + 3.8)
        for q in range(4):                                                                   # bandejas de horno con cachitos
            box('acero', HX0 + 0.05, a + 2.4 + q * 0.35, HX1 - 0.1, a + 2.7 + q * 0.35, 0.86, 0.87)
            for p in range(3): cylh('pan', (HX0 + 0.15 + p * 0.17, a + 2.46 + q * 0.35, 0.89), (HX0 + 0.15 + p * 0.17, a + 2.64 + q * 0.35, 0.89), 0.03, 8)
        fregadero(a + 3.8, b)
        mostrador_int(a, b)
        cafetera(FX0 + 0.35, a + 0.85, f); molino(FX0 + 0.3, a + 1.55); molino(FX0 + 0.3, a + 1.85)
        vitrina(a + 2.2, b - 0.2, ['pan', 'pan', 'quesillo', 'pan', 'chocolate', 'pan'], alta=0.48)
        for q in range(12): cylh('pan', (FX0 + 0.25 + (q % 3) * 0.18, a + 2.4 + (q // 3) * 0.5, ZF + 0.05), (FX0 + 0.25 + (q % 3) * 0.18, a + 2.6 + (q // 3) * 0.5, ZF + 0.05), 0.035, 8)
        cocinero(ax + 0.2, a + 0.9, gorro=False); cocinero(ax - 0.2, a + 3.0)
        platos(y0 + 0.8, ['cafe', 'pan', 'cafe']); caja_registradora(y1 - 0.8)
    elif tipo == 'jugos':
        nevera(a, 0.70, vidrio=True, frente=('naranja', 'fresa', 'mango', 'lechosa')); nevera(a + 0.72, 0.70, vidrio=True, frente=('quesillo', 'chocolate', 'leche'))
        mueble(a + 1.44, a + 3.9)
        for q in range(5): frutero((HX0 + HX1) / 2, a + 1.70 + q * 0.47, [('naranja', 'mango'), ('fresa', 'patilla'), ('lechosa', 'mango'), ('limon', 'naranja'), ('patilla', 'fresa')][q])
        fregadero(a + 3.9, b)
        mostrador_int(a, b)
        for q, c in enumerate(['naranja', 'fresa', 'mango', 'lechosa', 'leche', 'chocolate']): licuadora(FX0 + 0.3, a + 0.3 + q * 0.38, c)
        box('acero', FX0 + 0.08, a + 2.6, FX1 - 0.1, a + 3.2, ZF, ZF + 0.45)                    # máquina de merengadas
        for q in range(3): cyl('acero', FX0 + 0.45, a + 2.7 + q * 0.2, ZF + 0.45, ZF + 0.7, 0.07, seg=12)
        vitrina(a + 3.3, b - 0.15, ['quesillo', 'chocolate', 'fresa', 'quesillo'])
        cocinero(ax, a + 1.2, gorro=False); cocinero(ax + 0.3, a + 3.0, gorro=False)
        platos(y0 + 0.9, ['naranja', 'fresa', 'mango']); caja_registradora(y1 - 0.8)

def kio_build():
    _mats(); _col()
    ocultos = 0
    for o in bpy.data.objects:                         # las cajas del IFC se ocultan, no se borran (el IFC queda igual)
        if o.type == 'MESH' and 'Puesto ' in o.name and ('· cocina' in o.name or '· mostrador' in o.name):
            o.hide_render = True; o.hide_viewport = True; o.hide_set(True); ocultos += 1
    for i, (n, tipo, f) in enumerate(KIO):
        y0, y1, a, b = caparazon(i, n, f)
        interior(tipo, f, y0, y1, a, b)
        # clientes en la feria
        cliente(MX1 + 0.45, y1 - 0.35)
        flush('kio_%d' % n)
        L = bpy.data.lights.new('kio_%d_luz' % n, 'AREA'); L.shape = 'RECTANGLE'; L.size = 2.8; L.size_y = 4.8
        L.energy = LUZ_W; L.color = (1.0, 0.88, 0.74)
        lo = bpy.data.objects.new('kio_%d_luz' % n, L); COL.objects.link(lo); lo.location = ((KX0 + KX1) / 2, (y0 + y1) / 2, H - 0.06)
    return {'kioscos': len(KIO), 'ocultos_ifc': ocultos, 'objetos': len(COL.objects)}

def _cam(name, loc, target, lens, expo=0.0):
    o = bpy.data.objects.get(name)
    if not o:
        o = bpy.data.objects.new(name, bpy.data.cameras.new(name)); sc.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.data.type = 'PERSP'; o.data.lens = lens; o.data.clip_start = 0.1; o.data.clip_end = 3000
    o['um_exposicion'] = float(expo); return o

def kio_camaras():
    out = []
    for i, (n, tipo, f) in enumerate(KIO):
        y0 = Y0(i); ym = y0 + 2.7
        out.append(_cam('cam_kio_%d_%s' % (n, tipo), (MX1 + 2.5, ym - 0.95, 1.95), (KX0 + 0.3, ym + 0.45, 1.15), 17, 0.3).name)
        out.append(_cam('cam_kio_%d_%s_dentro' % (n, tipo), (FX0 - 0.02, y0 + 0.30, 1.78), (HX0 + 0.2, y0 + 4.3, 1.0), 12, 0.5).name)
    # corte: sin aleros ni chimeneas, desde lo alto del lado de la feria
    # (x < 10,8: fuera del techo de vidrio de la feria)
    for i in (0, 2, 4, 6):
        out.append(_cam('cam_kio_corte_%d_%d' % (i + 1, i + 2), (10.6, Y0(i) + 0.4, 8.2), (6.2, Y0(i) + 7.2, 0.0), 15, 0.2).name)
    return out

def kio_corte(on=True):
    """Quita para el render los aleros y chimeneas de los puestos (y los ductos), para ver los interiores desde arriba."""
    k = 0
    for o in bpy.data.objects:
        if 'Puesto ' in o.name and ('· alero' in o.name or '· chimenea' in o.name):
            o.hide_render = on; k += 1
        if o.name.startswith('graf_feria_banderola'): o.hide_render = on
        if o.name.startswith('kio_') and ('_campana' in o.name or o.name.endswith('_rotulo')): o.hide_render = on
    return k

dn = bpy.app.driver_namespace
dn['kio_build'] = kio_build; dn['kio_camaras'] = kio_camaras; dn['kio_corte'] = kio_corte
result = 'kioscos listo'
