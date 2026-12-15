# Guion 21 · interiores de los kioscos de la feria

Copiar `um_kioscos_v1.py`, `um_cola_fondo_kio.py` y la carpeta `kio_tex\` a `matriz-medios\` (junto a `universidad_matriz_bim.blend`).

    blender -b universidad_matriz_bim.blend --python um_cola_fondo_kio.py -- prueba
    set UM_GUARDAR=1 && blender -b universidad_matriz_bim.blend --python um_cola_fondo_kio.py -- final

Respeta `BLENDER_OCUPADO.txt`. Log en `um_cola_kio.txt`, renders en `kio_renders\`, respaldo `universidad_matriz_bim_prev21.blend`.
