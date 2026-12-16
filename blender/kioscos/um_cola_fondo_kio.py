# Universidad Matriz · kioscos de la feria: arma UM_kioscos (guion 21) y renderiza.
# blender -b universidad_matriz_bim.blend --python um_cola_fondo_kio.py -- [prueba|final]   (env UM_SOLO=cam1,cam2 ; UM_GUARDAR=1 guarda, copia antes _prev21)
# Respeta el turno compartido BLENDER_OCUPADO.txt.
import bpy, os, sys, time, traceback, json, shutil
D = os.path.dirname(os.path.abspath(bpy.data.filepath))
MODO = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'prueba'
LOGP = os.path.join(D, 'um_cola_kio.txt'); LOCK = os.path.join(D, 'BLENDER_OCUPADO.txt')
def w(s):
    with open(LOGP, 'a', encoding='utf-8') as f: f.write(time.strftime('%H:%M:%S ') + s + '\n')
w('inicio kio %s pid %d' % (MODO, os.getpid()))
if os.path.exists(LOCK) and 'kioscos' not in open(LOCK, encoding='utf-8', errors='ignore').read():
    w('OCUPADO por otro hilo: ' + open(LOCK, encoding='utf-8', errors='ignore').read()[:200]); w('fin kio'); sys.exit(0)
open(LOCK, 'w', encoding='utf-8').write('kioscos (feria) pid %d %s\n' % (os.getpid(), time.strftime('%H:%M')))
TIPOS = ['1_arepera', '2_cachapas', '3_empanadas', '4_parrilla', '5_almuerzo', '6_pasta', '7_cafe', '8_jugos']
Q = [('cam_kio_' + t, 'um_render_kio_%02d_%s.png' % (i + 1, t[2:])) for i, t in enumerate(TIPOS)]
Q += [('cam_kio_' + t + '_dentro', 'um_render_kio_%02d_%s_dentro.png' % (i + 1, t[2:])) for i, t in enumerate(TIPOS)]
Q += [('cam_kio_corte_%d_%d' % (a, a + 1), 'um_render_kio_corte_%d_%d.png' % (a, a + 1)) for a in (1, 3, 5, 7)]
only = os.environ.get('UM_SOLO')
if only: Q = [q for q in Q if q[0] in only.split(',') or q[1] in only.split(',')]
try:
    for n in ('um_materiales_v1.py', 'um_iluminacion_v1.py', 'um_graficas_v1.py', 'um_kioscos_v1.py'):
        p = os.path.join(D, n); t = time.time()
        if not os.path.exists(p): w('falta ' + n); continue
        exec(compile(open(p, encoding='utf-8').read(), p, 'exec'), {'__name__': '__main__'})
        w('script %s %.1f s' % (n, time.time() - t))
    dn = bpy.app.driver_namespace
    if not bpy.data.collections.get('UM_graficas') and 'graf_build' in dn:
        w('graf_build (faltaba UM_graficas) ' + json.dumps(dn['graf_build'](), ensure_ascii=False))
    info = dn['kio_build'](); w('build ' + json.dumps(info, ensure_ascii=False))
    w('camaras ' + json.dumps(dn['kio_camaras']()))
    if 'ilum_escena' in dn: dn['ilum_escena']('dia')
    if 'graf_temporada' in dn: dn['graf_temporada']('Matriz')
    if os.environ.get('UM_GUARDAR') == '1':
        src = bpy.data.filepath; bk = os.path.join(D, 'universidad_matriz_bim_prev21.blend')
        if not os.path.exists(bk): shutil.copy2(src, bk)    # respaldo = estado ANTES del guion 21
        bpy.ops.wm.save_mainfile(); w('GUARDADO ' + src)
    os.makedirs(os.path.join(D, 'kio_renders'), exist_ok=True)
    if 'graf_temporada' in dn: dn['graf_temporada']('Prueba')     # la pizarra de menú solo cuelga en Prueba y Tiraje
    if 'um_sol' in dn: dn['um_sol']()                                # sol de la mañana (este): entra por la ventana de servicio
    for c, f in Q:
        try:
            if not bpy.data.objects.get(c): w('sin camara ' + c); continue
            dn['kio_corte']('corte' in c)
            out = os.path.join(D, 'kio_renders', f if MODO == 'final' else 'prueba_' + f)
            s = dn['um_render'](c, out, pct=(100 if MODO == 'final' else 40), limite=(110 if MODO == 'final' else 20))
            w('render %s %s' % (c, s))
        except Exception:
            w('ERROR %s %s' % (c, traceback.format_exc()[-800:]))
        finally:
            dn['kio_corte'](False)
    if 'graf_temporada' in dn: dn['graf_temporada']('Matriz')
    if 'um_sol' in dn: dn['um_sol']()
except Exception:
    w('ERROR general ' + traceback.format_exc()[-1500:])
finally:
    try:
        if 'kioscos' in open(LOCK, encoding='utf-8', errors='ignore').read(): os.remove(LOCK)
    except Exception: pass
w('fin kio')
