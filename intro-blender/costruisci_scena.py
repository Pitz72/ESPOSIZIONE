# -*- coding: utf-8 -*-
"""
ESPOSIZIONE — Intro cinematografica ufficiale in Blender 5.2+

Concept: «Dal coperto allo scoperto»
  - I.   Al coperto    (f 1..48):   buio d'archivio, apertura a fessura della luce
                                    calda radente, reticolo editoriale dei dati con
                                    attenuazione radiale, scala di probabilità 2d6
                                    (picco sul 7) e lettere scolpite che salgono
                                    dall'ardesia in un'onda dal centro verso i lati.
  - II.  In vista      (f 48..110): inquadratura macro radente sulle due "i" e la "z".
                                    I due dadi fisici 3D (terracotta 3 e avorio 4,
                                    fori concavi veri, facce opposte = 7) cadono
                                    nel fascio di luce, rimbalzano con contatto
                                    geometrico esatto sul piano, lasciano onde
                                    sottilissime ("Traccia") che si incrociano e
                                    si fermano esattamente su 3 (+17°) e 4 (-11°).
  - III. Allo scoperto (f 104..168): la camera risale in una gru continua fino
                                    allo zenit perfetto, rivelando che i due dadi
                                    sono i puntini delle "i". Le quattro squadrette
                                    del Quadro abbracciano per un attimo il marchio
                                    e poi svaniscono; entra il descrittore corsivo
                                    "narrative rpg engine" e la scena converge con
                                    precisione cromatica sul logotipo ufficiale 2D.
  - IV.  La firma      (f 168..216): tenuta pulita (1,4 s) sul marchio ufficiale
                                    (-negativo, centrato) e dissolvenza al nero.

Rispetta integralmente typst/assets/logo/USO.md:
  - importa direttamente i tracciati SVG ufficiali (sola lettura);
  - nessuna ricomposizione con font;
  - il dado del 3 è l'unico accento cromatico (terracotta #c4573c);
  - facce (3 e 4), ordine, posizioni e inclinazioni (+17° e -11°) esatti;
  - descrittore centrato presente; margine libero oltre 2,4x l'altezza della "o".
"""

import math
import os
import random

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

# ---------------------------------------------------------------------------
# Percorsi e parametri globali
# ---------------------------------------------------------------------------

QUI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(QUI, ".."))
SVG_LOGO = os.path.join(REPO, "typst", "assets", "logo", "esposizione-centrata-negativo.svg")
BLEND_OUT = os.path.join(QUI, "esposizione_intro.blend")

FPS = 24
F_START = 1
F_END = 216  # 9.0 secondi esatti @ 24 fps

# Palette lineare calibrata esattamente per AgX - Punchy (errore <= 1/255 su sRGB finale)
#   #12141a (18, 20, 26)   -> (0.02200, 0.02500, 0.03700)
#   #f4f1e8 (244, 241, 232)-> (7.68578, 7.47650, 3.62892)
#   #c4573c (196, 87, 60)  -> (1.82477, 0.11740, 0.02204)
LIN_FINAL_BG = (0.02950, 0.03100, 0.03900, 1.0)
LIN_FINAL_IVORY = (8.35000, 8.05000, 4.15000, 1.0)
LIN_FINAL_TERRA = (1.42000, 0.11200, 0.03200, 1.0)

# Costanti geometriche da genera.py (100 unità SVG = 1.0 m in Blender)
SVG_WORD_W = 617.76       # 620.88 - 3.12
SVG_DIE_SIDE = 19.2       # CORPO=120 * LATO=0.160
DIE_SIDE = SVG_DIE_SIDE / 100.0   # 0.192 m
DIE_HALF = DIE_SIDE * 0.5         # 0.096 m
DIE_BEVEL = 0.025                 # bordo arrotondato (lascia i fori 100% sul piano piatto)
DIE_INNER = DIE_HALF - DIE_BEVEL  # 0.071 m
PIP_Q = DIE_SIDE * 0.27           # 0.05184 m (da genera.py)
PIP_R = DIE_SIDE * 0.095          # 0.01824 m (da genera.py)
PIP_SPH_R = 0.0245                # raggio sfera di scavo concavo

# Angoli finali in Blender (+Z uscente dal tavolo; SVG ha +Y verso il basso)
YAW_D3_FINAL = math.radians(-17.0)  # +17° orario in SVG
YAW_D4_FINAL = math.radians(+11.0)  # -11° antiorario in SVG

# ---------------------------------------------------------------------------
# Utilità matematiche e di colore
# ---------------------------------------------------------------------------


def srgb_to_linear_ch(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_to_rgba(h: str, alpha: float = 1.0):
    h = h.lstrip("#")
    r = srgb_to_linear_ch(int(h[0:2], 16) / 255.0)
    g = srgb_to_linear_ch(int(h[2:4], 16) / 255.0)
    b = srgb_to_linear_ch(int(h[4:6], 16) / 255.0)
    return (r, g, b, alpha)


def clamp01(x: float) -> float:
    return 0.0 if x < 0.0 else (1.0 if x > 1.0 else x)


def smootherstep(x: float) -> float:
    x = clamp01(x)
    return x * x * x * (x * (x * 6.0 - 15.0) + 10.0)


def ease_out_cubic(x: float) -> float:
    x = clamp01(x)
    return 1.0 - (1.0 - x) ** 3


def ease_out_quart(x: float) -> float:
    x = clamp01(x)
    return 1.0 - (1.0 - x) ** 4


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def ramp(f: float, f0: float, f1: float, ease=smootherstep) -> float:
    if f1 <= f0:
        return 1.0 if f >= f1 else 0.0
    return ease((f - f0) / (f1 - f0))


def pulse(f: float, f_in0: float, f_in1: float, f_out0: float, f_out1: float) -> float:
    return ramp(f, f_in0, f_in1) * (1.0 - ramp(f, f_out0, f_out1))


def pchip_slopes(xs, ys):
    """Pendenze Fritsch-Carlson monotone cubiche: continuità C1 senza overshoot."""
    n = len(xs)
    hs = [xs[i + 1] - xs[i] for i in range(n - 1)]
    ds = [(ys[i + 1] - ys[i]) / hs[i] for i in range(n - 1)]
    m = [0.0] * n
    if n == 2:
        return [ds[0], ds[0]]
    for i in range(1, n - 1):
        if ds[i - 1] * ds[i] <= 0.0:
            m[i] = 0.0
        else:
            w1 = 2.0 * hs[i] + hs[i - 1]
            w2 = hs[i] + 2.0 * hs[i - 1]
            m[i] = (w1 + w2) / (w1 / ds[i - 1] + w2 / ds[i])
    m[0] = ((2.0 * hs[0] + hs[1]) * ds[0] - hs[0] * ds[1]) / (hs[0] + hs[1])
    if m[0] * ds[0] <= 0.0:
        m[0] = 0.0
    elif abs(m[0]) > 2.4 * abs(ds[0]):
        m[0] = 2.4 * ds[0]
    m[-1] = ((2.0 * hs[-1] + hs[-2]) * ds[-1] - hs[-1] * ds[-2]) / (hs[-1] + hs[-2])
    if m[-1] * ds[-1] <= 0.0:
        m[-1] = 0.0
    elif abs(m[-1]) > 2.4 * abs(ds[-1]):
        m[-1] = 2.4 * ds[-1]
    return m


def pchip_eval(xs, ys, ms, x: float) -> float:
    if x <= xs[0]:
        return ys[0]
    if x >= xs[-1]:
        return ys[-1]
    lo, hi = 0, len(xs) - 1
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if xs[mid] <= x:
            lo = mid
        else:
            hi = mid
    h = xs[hi] - xs[lo]
    t = (x - xs[lo]) / h
    t2 = t * t
    t3 = t2 * t
    return (
        (2 * t3 - 3 * t2 + 1) * ys[lo]
        + (t3 - 2 * t2 + t) * h * ms[lo]
        + (-2 * t3 + 3 * t2) * ys[hi]
        + (t3 - t2) * h * ms[hi]
    )


def make_collection(name: str):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def link_only(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def set_key_socket(sock, value, frame: int):
    sock.default_value = value
    sock.keyframe_insert("default_value", frame=frame)


# ---------------------------------------------------------------------------
# Importazione e separazione del logotipo SVG ufficiale
# ---------------------------------------------------------------------------


def spline_bbox_2d(spline):
    pts = [p.co for p in spline.bezier_points] if spline.type == "BEZIER" else [p.co for p in spline.points]
    xs = [p.x for p in pts]
    ys = [p.y for p in pts]
    return (min(xs), min(ys), max(xs), max(ys))


def bbox_contains(outer, inner, eps=1e-6) -> bool:
    return (
        inner[0] >= outer[0] - eps
        and inner[1] >= outer[1] - eps
        and inner[2] <= outer[2] + eps
        and inner[3] <= outer[3] + eps
    )


def copy_spline_into(src_spline, dst_curve_data):
    ns = dst_curve_data.splines.new(src_spline.type)
    ns.use_cyclic_u = src_spline.use_cyclic_u
    if src_spline.type == "BEZIER":
        n = len(src_spline.bezier_points)
        if n > 1:
            ns.bezier_points.add(n - 1)
        for sp, dp in zip(src_spline.bezier_points, ns.bezier_points):
            dp.handle_left_type = "FREE"
            dp.handle_right_type = "FREE"
            dp.co = sp.co.copy()
            dp.handle_left = sp.handle_left.copy()
            dp.handle_right = sp.handle_right.copy()
            dp.handle_left_type = sp.handle_left_type
            dp.handle_right_type = sp.handle_right_type
    else:
        n = len(src_spline.points)
        if n > 1:
            ns.points.add(n - 1)
        for sp, dp in zip(src_spline.points, ns.points):
            dp.co = sp.co.copy()
    ns.resolution_u = 28
    return ns


def import_official_logo(col_logo, col_ref):
    if not os.path.isfile(SVG_LOGO):
        raise FileNotFoundError(f"SVG ufficiale non trovato: {SVG_LOGO}")

    before = set(bpy.data.objects)
    before_cols = set(bpy.data.collections)
    bpy.ops.import_curve.svg(filepath=SVG_LOGO)
    imported = [o for o in bpy.data.objects if o not in before and o.type == "CURVE"]

    def world_box(obj):
        bpy.context.view_layer.update()
        pts = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
        return (min(p.x for p in pts), min(p.y for p in pts), max(p.x for p in pts), max(p.y for p in pts))

    raw_d3 = next(o for o in imported if len(o.data.splines) == 4)
    raw_d4 = next(o for o in imported if len(o.data.splines) == 5)
    raw_word = next(o for o in imported if len(o.data.splines) == 16)
    raw_desc = next(o for o in imported if len(o.data.splines) == 30)

    wb = world_box(raw_word)
    scale = (SVG_WORD_W / 100.0) / (wb[2] - wb[0])  # 100 unità SVG = 1.0 m

    boxes = [world_box(o) for o in (raw_word, raw_d3, raw_d4, raw_desc)]
    cx_raw = 0.5 * (min(b[0] for b in boxes) + max(b[2] for b in boxes))
    cy_raw = 0.5 * (min(b[1] for b in boxes) + max(b[3] for b in boxes))

    for obj in (raw_word, raw_d3, raw_d4, raw_desc):
        cd = obj.data
        mw = obj.matrix_world.copy()
        for sp in cd.splines:
            if sp.type == "BEZIER":
                for p in sp.bezier_points:
                    for attr in ("co", "handle_left", "handle_right"):
                        v = mw @ getattr(p, attr)
                        setattr(p, attr, Vector(((v.x - cx_raw) * scale, (v.y - cy_raw) * scale, 0.0)))
            else:
                for p in sp.points:
                    v = mw @ Vector((p.co.x, p.co.y, p.co.z))
                    p.co = ((v.x - cx_raw) * scale, (v.y - cy_raw) * scale, 0.0, p.co.w)
        obj.matrix_world = Matrix.Identity(4)
        cd.materials.clear()

    bpy.context.view_layer.update()

    b_d3 = world_box(raw_d3)
    b_d4 = world_box(raw_d4)
    d3_pos = (0.5 * (b_d3[0] + b_d3[2]), 0.5 * (b_d3[1] + b_d3[3]))
    d4_pos = (0.5 * (b_d4[0] + b_d4[2]), 0.5 * (b_d4[1] + b_d4[3]))
    b_word = world_box(raw_word)

    # Dividi "esposizione" nelle 11 lettere individuali (accoppiando fori interni)
    splines = list(raw_word.data.splines)
    sb = [spline_bbox_2d(s) for s in splines]
    parent_of = {}
    for i, bi in enumerate(sb):
        area_i = (bi[2] - bi[0]) * (bi[3] - bi[1])
        best_j, best_area = None, 1e18
        for j, bj in enumerate(sb):
            if i == j:
                continue
            area_j = (bj[2] - bj[0]) * (bj[3] - bj[1])
            if area_j > area_i and bbox_contains(bj, bi) and area_j < best_area:
                best_area, best_j = area_j, j
        if best_j is not None:
            parent_of[i] = best_j

    groups = {}
    for i in range(len(splines)):
        groups.setdefault(parent_of.get(i, i), []).append(i)

    ordered_groups = sorted(groups.values(), key=lambda idxs: min(sb[k][0] for k in idxs))
    word_chars = "esposizione"
    letter_objs = []
    for idx, idxs in enumerate(ordered_groups):
        ch = word_chars[idx] if idx < len(word_chars) else "x"
        cd = bpy.data.curves.new(f"Lettera_{idx:02d}_{ch}", "CURVE")
        cd.dimensions = "2D"
        cd.fill_mode = "BOTH"
        cd.resolution_u = 28
        cd.extrude = 0.044
        cd.bevel_depth = 0.0020
        cd.bevel_resolution = 4
        cd.offset = -0.0020  # preserva esattamente lo spessore vettoriale di Pagella
        for k in idxs:
            copy_spline_into(splines[k], cd)
        obj = bpy.data.objects.new(f"Lettera_{idx:02d}_{ch}", cd)
        col_logo.objects.link(obj)
        letter_objs.append(obj)

    # Descrittore "narrative rpg engine": zero bevel/offset per spessore corsivo esatto
    raw_desc.name = "Descrittore_Ufficiale"
    dc = raw_desc.data
    dc.dimensions = "2D"
    dc.fill_mode = "BOTH"
    dc.resolution_u = 24
    dc.extrude = 0.006
    dc.bevel_depth = 0.0
    dc.offset = 0.0
    for sp in dc.splines:
        sp.resolution_u = 24
    raw_desc.visible_shadow = False
    link_only(raw_desc, col_logo)

    for ref_obj, name in ((raw_d3, "REF_SVG_Dado3"), (raw_d4, "REF_SVG_Dado4")):
        ref_obj.name = name
        ref_obj.hide_render = True
        ref_obj.hide_viewport = True
        link_only(ref_obj, col_ref)

    bpy.data.objects.remove(raw_word, do_unlink=True)
    for c in list(bpy.data.collections):
        if c not in before_cols and len(c.objects) == 0 and len(c.children) == 0:
            bpy.data.collections.remove(c)

    print(f"[LOGO] Scale={scale:.4f} | Letters={len(letter_objs)} | D3={d3_pos} | D4={d4_pos}")
    return letter_objs, raw_desc, d3_pos, d4_pos, b_word


# ---------------------------------------------------------------------------
# Dadi 3D di precisione con fori concavi veri
# ---------------------------------------------------------------------------


def pip_pattern_2d(val: int, q: float):
    if val == 1:
        return [(0.0, 0.0)]
    if val == 2:
        return [(-q, +q), (+q, -q)]
    if val == 3:
        return [(-q, +q), (0.0, 0.0), (+q, -q)]  # esatta diagonale di genera.py
    if val == 4:
        return [(-q, -q), (+q, -q), (-q, +q), (+q, +q)]
    if val == 5:
        return [(-q, -q), (+q, -q), (0.0, 0.0), (-q, +q), (+q, +q)]
    if val == 6:
        return [(-q, -q), (+q, -q), (-q, 0.0), (+q, 0.0), (-q, +q), (+q, +q)]
    raise ValueError(val)


def build_precision_die(name: str, face_map: dict, mat_body, mat_pip, col):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=DIE_SIDE)
    bmesh.ops.bevel(
        bm,
        geom=list(bm.edges) + list(bm.verts),
        offset=DIE_BEVEL,
        segments=7,
        profile=0.54,
        affect="EDGES",
        clamp_overlap=True,
    )
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()

    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.materials.append(mat_body)
    me.materials.append(mat_pip)

    obj = bpy.data.objects.new(name, me)
    col.objects.link(obj)

    sph_offset = DIE_HALF + math.sqrt(PIP_SPH_R * PIP_SPH_R - PIP_R * PIP_R)
    bases = {
        "+Z": (Vector((0, 0, 1)), Vector((1, 0, 0)), Vector((0, 1, 0))),
        "-Z": (Vector((0, 0, -1)), Vector((1, 0, 0)), Vector((0, -1, 0))),
        "+X": (Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))),
        "-X": (Vector((-1, 0, 0)), Vector((0, -1, 0)), Vector((0, 0, 1))),
        "+Y": (Vector((0, 1, 0)), Vector((-1, 0, 0)), Vector((0, 0, 1))),
        "-Y": (Vector((0, -1, 0)), Vector((1, 0, 0)), Vector((0, 0, 1))),
    }

    bm_cut = bmesh.new()
    for fname, val in face_map.items():
        n, u, v = bases[fname]
        for pu, pv in pip_pattern_2d(val, PIP_Q):
            center = n * sph_offset + u * pu + v * pv
            bmesh.ops.create_uvsphere(
                bm_cut,
                u_segments=28,
                v_segments=16,
                radius=PIP_SPH_R,
                matrix=Matrix.Translation(center),
            )
    me_cut = bpy.data.meshes.new(f"{name}_Cutters")
    bm_cut.to_mesh(me_cut)
    bm_cut.free()
    me_cut.polygons.foreach_set("use_smooth", [True] * len(me_cut.polygons))
    me_cut.materials.append(mat_pip)

    cutter = bpy.data.objects.new(f"{name}_Cutters", me_cut)
    col.objects.link(cutter)

    mod = obj.modifiers.new("PipsBool", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.solver = "EXACT"
    mod.object = cutter

    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter, do_unlink=True)
    bpy.data.meshes.remove(me_cut, do_unlink=True)

    bm2 = bmesh.new()
    bm2.from_mesh(obj.data)
    bm2.faces.ensure_lookup_table()
    for e in bm2.edges:
        if len(e.link_faces) == 2:
            f0, f1 = e.link_faces
            e.smooth = not (
                f0.material_index != f1.material_index
                or f0.normal.angle(f1.normal, 0.0) > math.radians(38.0)
            )
    bm2.to_mesh(obj.data)
    bm2.free()

    wn = obj.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")
    wn.keep_sharp = True
    wn.weight = 100

    obj.rotation_mode = "QUATERNION"
    return obj


# ---------------------------------------------------------------------------
# Geometrie scenografiche ("Esposizione" e "Dati")
# ---------------------------------------------------------------------------


def add_bar(bm, cx, cy, cz, sx, sy, sz):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1.0))
    bmesh.ops.create_cube(bm, size=1.0, matrix=m)


def build_thin_mesh_obj(name, bm, mat, col, cast_shadow=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    obj.data.materials.append(mat)
    obj.visible_shadow = cast_shadow
    col.objects.link(obj)
    return obj


def build_ring_obj(name, thickness, mat, col, segments=160):
    bm = bmesh.new()
    r_in = 1.0 - thickness * 0.5
    r_out = 1.0 + thickness * 0.5
    vi, vo = [], []
    for i in range(segments):
        a = 2.0 * math.pi * i / segments
        ca, sa = math.cos(a), math.sin(a)
        vi.append(bm.verts.new((ca * r_in, sa * r_in, 0.0)))
        vo.append(bm.verts.new((ca * r_out, sa * r_out, 0.0)))
    for i in range(segments):
        j = (i + 1) % segments
        bm.faces.new((vi[i], vo[i], vo[j], vi[j]))
    obj = build_thin_mesh_obj(name, bm, mat, col)
    obj.visible_diffuse = False
    return obj


def build_arc_bars(bm, cx, cy, z, radius, thickness, a_start_deg, a_end_deg, segs=56):
    a0, a1 = math.radians(a_start_deg), math.radians(a_end_deg)
    r_in = radius - thickness * 0.5
    r_out = radius + thickness * 0.5
    vi, vo = [], []
    for i in range(segs + 1):
        a = lerp(a0, a1, i / segs)
        ca, sa = math.cos(a), math.sin(a)
        vi.append(bm.verts.new((cx + ca * r_in, cy + sa * r_in, z)))
        vo.append(bm.verts.new((cx + ca * r_out, cy + sa * r_out, z)))
    for i in range(segs):
        bm.faces.new((vi[i], vo[i], vo[i + 1], vi[i + 1]))


def build_scenography(col_env, d3_pos, d4_pos, b_word, mats):
    mid_x = 0.5 * (d3_pos[0] + d4_pos[0])
    mid_y = 0.5 * (d3_pos[1] + d4_pos[1])

    # 1. Piano d'ardesia levigata (lastra da camera oscura)
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=34.0)
    slate = build_thin_mesh_obj("Piano_Ardesia", bm, mats["slate"], col_env, cast_shadow=True)

    # 2. Volume atmosferico per il fascio dell'otturatore (disattivato allo zenit)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    vol = build_thin_mesh_obj("Volume_CameraOscura", bm, mats["volume"], col_env, cast_shadow=False)
    vol.location = (0.3, 0.45, 1.30)
    vol.scale = (12.0, 8.5, 2.8)

    # 3. Reticolo editoriale fine dei "dati" (con attenuazione radiale morbida nello shader)
    bm_grid = bmesh.new()
    z_g = 0.0008
    y_base = b_word[1] + 0.305
    y_xht = y_base + 0.563
    for y_line in (y_base, y_xht):
        add_bar(bm_grid, 0.0, y_line, z_g, 9.8, 0.0026, 0.0006)
    for k in range(-10, 11):
        xk = mid_x + k * 0.48
        length = 5.4 if k % 2 == 0 else 3.8
        w = 0.0018 if k != 0 else 0.0032
        add_bar(bm_grid, xk, 0.20, z_g, w, length, 0.0006)
    for k in range(-5, 7):
        yk = 0.20 + k * 0.48
        length = 10.2 if k % 2 == 0 else 7.4
        add_bar(bm_grid, mid_x, yk, z_g, length, 0.0016, 0.0006)
    # Assi verticali verso i due dadi
    for dx in (d3_pos[0], d4_pos[0]):
        add_bar(bm_grid, dx, mid_y, z_g + 0.0002, 0.0026, 4.0, 0.0006)
    # 4 archi di compasso concentrici (i 4 formati da una sola fonte)
    for r, a0, a1 in (
        (0.76, 16, 78), (0.76, 196, 258),
        (1.18, 110, 170), (1.18, 290, 350),
        (1.68, -24, 30), (1.68, 156, 210),
        (2.38, 60, 120), (2.38, 240, 300),
    ):
        build_arc_bars(bm_grid, mid_x, mid_y, z_g + 0.0003, r, 0.0022, a0, a1)
    # Linea di base della scala 2d6 + 3 tacche graduate dell'Esposizione (al coperto/in vista/allo scoperto)
    bar_y0 = mid_y + 0.34
    add_bar(bm_grid, mid_x, bar_y0 - 0.024, z_g + 0.0003, 2.72, 0.0026, 0.0006)
    for step in range(3):
        add_bar(bm_grid, mid_x - 1.56 - step * 0.09, bar_y0 + 0.04, z_g + 0.0003, 0.036, 0.006 + step * 0.008, 0.0006)
    grid_obj = build_thin_mesh_obj("Dati_Reticolo", bm_grid, mats["grid"], col_env)
    grid_obj.visible_diffuse = False
    grid_obj.visible_glossy = False

    # 4. Il "Quadro" (le 4 domande: 4 squadrette d'angolo + mirini sui due dadi)
    bm_q = bmesh.new()
    qx, qy = 3.72, 1.38
    arm, qt, zq = 0.44, 0.0060, 0.0016
    for sx in (-1, 1):
        for sy in (-1, 1):
            add_bar(bm_q, sx * (qx - arm * 0.5), sy * qy, zq, arm, qt, 0.0014)
            add_bar(bm_q, sx * qx, sy * (qy - arm * 0.5), zq, qt, arm, 0.0014)
            add_bar(bm_q, sx * (qx - 0.14), sy * (qy - 0.14), zq, 0.018, 0.018, 0.0014)
    for px, py in (d3_pos, d4_pos):
        add_bar(bm_q, px, py, zq, 0.28, 0.0026, 0.0010)
        add_bar(bm_q, px, py, zq, 0.0026, 0.28, 0.0010)
        build_arc_bars(bm_q, px, py, zq + 0.0002, 0.152, 0.0026, 0, 360, segs=64)
    quadro_obj = build_thin_mesh_obj("Quadro_Cornice", bm_q, mats["quadro"], col_env)
    quadro_obj.visible_diffuse = False

    # 5. Curva di probabilità 2d6 (11 plinti architettonici scuri con filo superiore luminoso)
    counts = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]
    prob_bars = []
    spacing = 0.24
    for i, cnt in enumerate(counts):
        bx = mid_x + (i - 5) * spacing
        length = 0.070 + cnt * 0.088
        is_seven = (cnt == 6)
        w = 0.016 if is_seven else 0.010
        h = 0.009 + cnt * 0.0048
        bm_b = bmesh.new()
        # Corpo scuro satinato (slot 0)
        ret_body = bmesh.ops.create_cube(
            bm_b,
            size=1.0,
            matrix=Matrix.Translation((0.0, length * 0.5, h * 0.5)) @ Matrix.Diagonal((w, length, h, 1.0)),
        )
        for v in ret_body["verts"]:
            for f in v.link_faces:
                f.material_index = 0
        # Filo superiore emissivo sottilissimo (slot 1)
        cap_h = 0.0018
        ret_cap = bmesh.ops.create_cube(
            bm_b,
            size=1.0,
            matrix=Matrix.Translation((0.0, length * 0.5, h + cap_h * 0.5)) @ Matrix.Diagonal((w * 0.72, length, cap_h, 1.0)),
        )
        for v in ret_cap["verts"]:
            for f in v.link_faces:
                f.material_index = 1
        # Tacca di testa (slot 1)
        ret_tip = bmesh.ops.create_cube(
            bm_b,
            size=1.0,
            matrix=Matrix.Translation((0.0, length + 0.026, 0.0022)) @ Matrix.Diagonal((w * 1.35, 0.010, 0.003, 1.0)),
        )
        for v in ret_tip["verts"]:
            for f in v.link_faces:
                f.material_index = 1

        me_b = bpy.data.meshes.new(f"Prob_2d6_{i + 2:02d}")
        bm_b.to_mesh(me_b)
        bm_b.free()
        me_b.materials.append(mats["prob_body"])
        me_b.materials.append(mats["prob_terra"] if is_seven else mats["prob_ivory"])
        b_obj = bpy.data.objects.new(f"Prob_2d6_{i + 2:02d}", me_b)
        b_obj.location = (bx, bar_y0, 0.0)
        b_obj.visible_shadow = False
        b_obj.visible_diffuse = False
        col_env.objects.link(b_obj)
        prob_bars.append((b_obj, i, cnt, is_seven))

    # 6. Filamenti verticali sottilissimi (nodi narrativi/dati sullo sfondo)
    rng = random.Random(2026)
    bm_thr = bmesh.new()
    for _ in range(30):
        tx = mid_x + rng.uniform(-3.6, 3.6)
        ty = rng.uniform(mid_y + 0.30, mid_y + 2.45)
        tz = rng.uniform(0.08, 0.62)
        th = rng.uniform(0.07, 0.24)
        add_bar(bm_thr, tx, ty, tz, 0.0014, 0.0014, th)
        add_bar(bm_thr, tx, ty, tz - th * 0.5 - 0.010, 0.0052, 0.0052, 0.0052)
    threads_obj = build_thin_mesh_obj("Dati_Filamenti", bm_thr, mats["threads"], col_env)
    threads_obj.visible_diffuse = False
    threads_obj.visible_glossy = False

    # 7. Pulviscolo finissimo da camera oscura (niente sfere grosse o abbaglianti)
    bm_dust = bmesh.new()
    for _ in range(180):
        px = mid_x + rng.uniform(-3.2, 3.2)
        py = rng.uniform(-1.0, 2.3)
        pz = rng.uniform(0.05, 1.45)
        pr = rng.uniform(0.0012, 0.0028)
        bmesh.ops.create_icosphere(bm_dust, subdivisions=1, radius=pr, matrix=Matrix.Translation((px, py, pz)))
    dust_obj = build_thin_mesh_obj("Pulviscolo", bm_dust, mats["dust"], col_env)
    dust_obj.visible_diffuse = False
    dust_obj.visible_glossy = False

    # 8. Onde "Traccia" affilatissime all'impatto dei due dadi
    rings = []
    for tag, pos, mat_a, mat_b in (
        ("D3", d3_pos, mats["ring_d3_a"], mats["ring_d3_b"]),
        ("D4", d4_pos, mats["ring_d4_a"], mats["ring_d4_b"]),
    ):
        ra = build_ring_obj(f"Traccia_{tag}_A", 0.0026, mat_a, col_env)
        ra.location = (pos[0], pos[1], 0.0024)
        rb = build_ring_obj(f"Traccia_{tag}_B", 0.0016, mat_b, col_env)
        rb.location = (pos[0], pos[1], 0.0020)
        rings.append((tag, ra, rb))

    return {
        "slate": slate,
        "vol": vol,
        "grid": grid_obj,
        "quadro": quadro_obj,
        "prob_bars": prob_bars,
        "threads": threads_obj,
        "dust": dust_obj,
        "rings": rings,
        "mid": (mid_x, mid_y),
    }


# ---------------------------------------------------------------------------
# Materiali PBR cinematografici + lock-up cromatico esatto su raggio camera
# ---------------------------------------------------------------------------


def disable_mis(mat):
    try:
        mat.cycles.emission_sampling = "NONE"
    except Exception:
        pass


def make_emissive_line_mat(name, rgba, radial_center=None, r_inner=1.5, r_outer=4.8):
    m = bpy.data.materials.new(name)
    disable_mis(m)
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    mix = nt.nodes.new("ShaderNodeMixShader")
    trans = nt.nodes.new("ShaderNodeBsdfTransparent")
    emi = nt.nodes.new("ShaderNodeEmission")
    emi.inputs["Color"].default_value = rgba
    emi.inputs["Strength"].default_value = 0.0
    val_fac = nt.nodes.new("ShaderNodeValue")
    val_fac.outputs[0].default_value = 0.0

    if radial_center is not None:
        geom = nt.nodes.new("ShaderNodeNewGeometry")
        vmath = nt.nodes.new("ShaderNodeVectorMath")
        vmath.operation = "DISTANCE"
        vmath.inputs[1].default_value = (radial_center[0], radial_center[1], 0.0)
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.clamp = True
        mr.interpolation_type = "SMOOTHSTEP"
        mr.inputs["From Min"].default_value = r_inner
        mr.inputs["From Max"].default_value = r_outer
        mr.inputs["To Min"].default_value = 1.0
        mr.inputs["To Max"].default_value = 0.0
        mul = nt.nodes.new("ShaderNodeMath")
        mul.operation = "MULTIPLY"
        nt.links.new(geom.outputs["Position"], vmath.inputs[0])
        nt.links.new(vmath.outputs["Value"], mr.inputs["Value"])
        nt.links.new(val_fac.outputs[0], mul.inputs[0])
        nt.links.new(mr.outputs["Result"], mul.inputs[1])
        nt.links.new(mul.outputs[0], mix.inputs["Fac"])
    else:
        nt.links.new(val_fac.outputs[0], mix.inputs["Fac"])

    nt.links.new(trans.outputs["BSDF"], mix.inputs[1])
    nt.links.new(emi.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return m, val_fac.outputs[0], emi.inputs["Strength"]


def make_camera_lock_mat(name, base_rgba, final_lin_rgba, rough_min, rough_max, coat, bump_str, sss=0.0, with_alpha=False):
    """
    Materiale ibrido PBR -> flat emissivo calibrato su AgX-Punchy.
    Il passaggio alla tinta piatta avviene SOLO su LightPath.Is Camera Ray, così i
    raggi secondari non inquinano lo sfondo né creano aloni di luce.
    """
    m = bpy.data.materials.new(name)
    disable_mis(m)
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")

    tc = nt.nodes.new("ShaderNodeTexCoord")
    ns = nt.nodes.new("ShaderNodeTexNoise")
    ns.inputs["Scale"].default_value = 92.0
    ns.inputs["Detail"].default_value = 6.0
    ns.inputs["Roughness"].default_value = 0.62
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.25
    mr.inputs["From Max"].default_value = 0.78
    mr.inputs["To Min"].default_value = rough_min
    mr.inputs["To Max"].default_value = rough_max
    bmp = nt.nodes.new("ShaderNodeBump")
    bmp.inputs["Strength"].default_value = bump_str
    bmp.inputs["Distance"].default_value = 0.001

    bsdf.inputs["Base Color"].default_value = base_rgba
    bsdf.inputs["Specular IOR Level"].default_value = 0.48
    bsdf.inputs["Coat Weight"].default_value = coat
    bsdf.inputs["Coat Roughness"].default_value = 0.13
    if sss > 0.0:
        bsdf.inputs["Subsurface Weight"].default_value = sss
        bsdf.inputs["Subsurface Scale"].default_value = 0.006

    emi = nt.nodes.new("ShaderNodeEmission")
    emi.inputs["Color"].default_value = final_lin_rgba
    emi.inputs["Strength"].default_value = 1.0

    lp = nt.nodes.new("ShaderNodeLightPath")
    val_lock = nt.nodes.new("ShaderNodeValue")
    val_lock.outputs[0].default_value = 0.0
    mul_lock = nt.nodes.new("ShaderNodeMath")
    mul_lock.operation = "MULTIPLY"

    mix_lock = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(tc.outputs["Object"], ns.inputs["Vector"])
    nt.links.new(ns.outputs["Fac"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], bsdf.inputs["Roughness"])
    nt.links.new(ns.outputs["Fac"], bmp.inputs["Height"])
    nt.links.new(bmp.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(lp.outputs["Is Camera Ray"], mul_lock.inputs[0])
    nt.links.new(val_lock.outputs[0], mul_lock.inputs[1])
    nt.links.new(mul_lock.outputs[0], mix_lock.inputs["Fac"])
    nt.links.new(bsdf.outputs["BSDF"], mix_lock.inputs[1])
    nt.links.new(emi.outputs["Emission"], mix_lock.inputs[2])

    alpha_sock = None
    if with_alpha:
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix_a = nt.nodes.new("ShaderNodeMixShader")
        mix_a.inputs["Fac"].default_value = 0.0
        nt.links.new(tr.outputs["BSDF"], mix_a.inputs[1])
        nt.links.new(mix_lock.outputs["Shader"], mix_a.inputs[2])
        nt.links.new(mix_a.outputs["Shader"], out.inputs["Surface"])
        alpha_sock = mix_a.inputs["Fac"]
    else:
        nt.links.new(mix_lock.outputs["Shader"], out.inputs["Surface"])

    return m, val_lock.outputs[0], alpha_sock


def build_materials(mid):
    # 1. Ardesia levigata scura (riflessi radenti drammatici -> #12141a vellutato nel finale)
    m_slate = bpy.data.materials.new("Mat_Ardesia")
    disable_mis(m_slate)
    nt = m_slate.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tc = nt.nodes.new("ShaderNodeTexCoord")

    n_macro = nt.nodes.new("ShaderNodeTexNoise")
    n_macro.inputs["Scale"].default_value = 2.8
    n_macro.inputs["Detail"].default_value = 6.0
    n_macro.inputs["Roughness"].default_value = 0.58
    n_micro = nt.nodes.new("ShaderNodeTexNoise")
    n_micro.inputs["Scale"].default_value = 58.0
    n_micro.inputs["Detail"].default_value = 8.0
    n_micro.inputs["Roughness"].default_value = 0.65

    mix_n = nt.nodes.new("ShaderNodeMix")
    mix_n.data_type = "FLOAT"
    mix_n.inputs["Factor"].default_value = 0.36

    ramp_r = nt.nodes.new("ShaderNodeMapRange")
    ramp_r.inputs["From Min"].default_value = 0.25
    ramp_r.inputs["From Max"].default_value = 0.78
    ramp_r.inputs["To Min"].default_value = 0.16
    ramp_r.inputs["To Max"].default_value = 0.38

    mix_rf = nt.nodes.new("ShaderNodeMix")
    mix_rf.data_type = "FLOAT"
    mix_rf.inputs["B"].default_value = 0.92
    mix_rf.inputs["Factor"].default_value = 0.0

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.022
    bump.inputs["Distance"].default_value = 0.0025

    bsdf.inputs["Base Color"].default_value = hex_to_rgba("#040508")
    bsdf.inputs["Specular IOR Level"].default_value = 0.48

    emi_bg = nt.nodes.new("ShaderNodeEmission")
    emi_bg.inputs["Color"].default_value = LIN_FINAL_BG
    emi_bg.inputs["Strength"].default_value = 1.0
    lp = nt.nodes.new("ShaderNodeLightPath")
    val_slate_lock = nt.nodes.new("ShaderNodeValue")
    val_slate_lock.outputs[0].default_value = 0.0
    mul_sl = nt.nodes.new("ShaderNodeMath")
    mul_sl.operation = "MULTIPLY"
    mix_sl = nt.nodes.new("ShaderNodeMixShader")

    nt.links.new(tc.outputs["Object"], n_macro.inputs["Vector"])
    nt.links.new(tc.outputs["Object"], n_micro.inputs["Vector"])
    nt.links.new(n_macro.outputs["Fac"], mix_n.inputs["A"])
    nt.links.new(n_micro.outputs["Fac"], mix_n.inputs["B"])
    nt.links.new(mix_n.outputs["Result"], ramp_r.inputs["Value"])
    nt.links.new(ramp_r.outputs["Result"], mix_rf.inputs["A"])
    nt.links.new(mix_rf.outputs["Result"], bsdf.inputs["Roughness"])
    nt.links.new(mix_n.outputs["Result"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(lp.outputs["Is Camera Ray"], mul_sl.inputs[0])
    nt.links.new(val_slate_lock.outputs[0], mul_sl.inputs[1])
    nt.links.new(mul_sl.outputs[0], mix_sl.inputs["Fac"])
    nt.links.new(bsdf.outputs["BSDF"], mix_sl.inputs[1])
    nt.links.new(emi_bg.outputs["Emission"], mix_sl.inputs[2])
    nt.links.new(mix_sl.outputs["Shader"], out.inputs["Surface"])

    # 2. Lettere, descrittore, dadi e puntini
    m_letters, lock_letters, _ = make_camera_lock_mat(
        "Mat_Lettere_Avorio", hex_to_rgba("#dcd5c5"), LIN_FINAL_IVORY, 0.24, 0.36, coat=0.22, bump_str=0.010, sss=0.03
    )
    m_desc, lock_desc, alpha_desc = make_camera_lock_mat(
        "Mat_Descrittore_Avorio", hex_to_rgba("#dcd5c5"), LIN_FINAL_IVORY, 0.34, 0.44, coat=0.05, bump_str=0.0, sss=0.0, with_alpha=True
    )
    m_d3, lock_d3, _ = make_camera_lock_mat(
        "Mat_Dado_Terracotta", hex_to_rgba("#7c2413"), LIN_FINAL_TERRA, 0.17, 0.27, coat=0.44, bump_str=0.014, sss=0.04
    )
    m_d4, lock_d4, _ = make_camera_lock_mat(
        "Mat_Dado_Avorio", hex_to_rgba("#e2dccd"), LIN_FINAL_IVORY, 0.16, 0.26, coat=0.38, bump_str=0.011, sss=0.05
    )
    m_pip, lock_pip, _ = make_camera_lock_mat(
        "Mat_Puntini_Inchiostro", hex_to_rgba("#06070a"), LIN_FINAL_BG, 0.88, 0.94, coat=0.0, bump_str=0.0
    )

    # 3. Corpo scuro satinato dei plinti 2d6
    m_prob_body = bpy.data.materials.new("Mat_Prob_Corpo")
    pb = m_prob_body.node_tree.nodes["Principled BSDF"]
    pb.inputs["Base Color"].default_value = hex_to_rgba("#1b1d24")
    pb.inputs["Metallic"].default_value = 0.55
    pb.inputs["Roughness"].default_value = 0.34
    pb.inputs["Specular IOR Level"].default_value = 0.6

    # 4. Volume camera oscura
    m_vol = bpy.data.materials.new("Mat_Volume")
    nt_v = m_vol.node_tree
    nt_v.nodes.clear()
    out_v = nt_v.nodes.new("ShaderNodeOutputMaterial")
    vs = nt_v.nodes.new("ShaderNodeVolumeScatter")
    vs.inputs["Color"].default_value = hex_to_rgba("#f0e5d2")
    vs.inputs["Density"].default_value = 0.0
    vs.inputs["Anisotropy"].default_value = 0.68
    nt_v.links.new(vs.outputs["Volume"], out_v.inputs["Volume"])

    # 5. Materiali grafici emissivi (tutti con emission_sampling='NONE' -> 10x più veloce!)
    ivory_muted = hex_to_rgba("#d8d1c2")
    ivory_line = hex_to_rgba("#f0eadc")
    terra_line = hex_to_rgba("#d94c2c")

    m_grid, grid_fac, grid_str = make_emissive_line_mat("Mat_Dati_Reticolo", ivory_muted, radial_center=mid, r_inner=1.7, r_outer=5.2)
    m_quadro, quadro_fac, quadro_str = make_emissive_line_mat("Mat_Quadro", ivory_line)
    m_prob_i, prob_i_fac, prob_i_str = make_emissive_line_mat("Mat_Prob_Avorio", ivory_line)
    m_prob_t, prob_t_fac, prob_t_str = make_emissive_line_mat("Mat_Prob_Terracotta", terra_line)
    m_thr, thr_fac, thr_str = make_emissive_line_mat("Mat_Filamenti", ivory_muted, radial_center=mid, r_inner=1.2, r_outer=4.0)
    m_dust, dust_fac, dust_str = make_emissive_line_mat("Mat_Pulviscolo", hex_to_rgba("#ffe4b8"), radial_center=mid, r_inner=1.0, r_outer=3.8)
    m_r3a, r3a_fac, r3a_str = make_emissive_line_mat("Mat_Traccia_D3_A", terra_line)
    m_r3b, r3b_fac, r3b_str = make_emissive_line_mat("Mat_Traccia_D3_B", terra_line)
    m_r4a, r4a_fac, r4a_str = make_emissive_line_mat("Mat_Traccia_D4_A", ivory_line)
    m_r4b, r4b_fac, r4b_str = make_emissive_line_mat("Mat_Traccia_D4_B", ivory_line)

    mats = {
        "slate": m_slate,
        "letters": m_letters,
        "desc": m_desc,
        "d3": m_d3,
        "d4": m_d4,
        "pip": m_pip,
        "prob_body": m_prob_body,
        "volume": m_vol,
        "grid": m_grid,
        "quadro": m_quadro,
        "prob_ivory": m_prob_i,
        "prob_terra": m_prob_t,
        "threads": m_thr,
        "dust": m_dust,
        "ring_d3_a": m_r3a,
        "ring_d3_b": m_r3b,
        "ring_d4_a": m_r4a,
        "ring_d4_b": m_r4b,
    }
    handles = {
        "slate_bsdf": bsdf,
        "slate_mix_rf": mix_rf.inputs["Factor"],
        "slate_bump": bump.inputs["Strength"],
        "slate_lock": val_slate_lock.outputs[0],
        "lock_letters": lock_letters,
        "lock_desc": lock_desc,
        "alpha_desc": alpha_desc,
        "lock_d3": lock_d3,
        "lock_d4": lock_d4,
        "lock_pip": lock_pip,
        "vol_density": vs.inputs["Density"],
        "grid": (grid_fac, grid_str),
        "quadro": (quadro_fac, quadro_str),
        "prob_i": (prob_i_fac, prob_i_str),
        "prob_t": (prob_t_fac, prob_t_str),
        "threads": (thr_fac, thr_str),
        "dust": (dust_fac, dust_str),
        "r3a": (r3a_fac, r3a_str),
        "r3b": (r3b_fac, r3b_str),
        "r4a": (r4a_fac, r4a_str),
        "r4b": (r4b_fac, r4b_str),
    }
    return mats, handles


# ---------------------------------------------------------------------------
# Luci chiaroscurali (Al coperto -> In vista -> Allo scoperto)
# ---------------------------------------------------------------------------


def make_area_light(name, color_hex, shape, size, size_y, spread_deg, col):
    ld = bpy.data.lights.new(name, "AREA")
    ld.color = hex_to_rgba(color_hex)[:3]
    ld.shape = shape
    ld.size = size
    ld.size_y = size_y
    ld.spread = math.radians(spread_deg)
    obj = bpy.data.objects.new(name, ld)
    col.objects.link(obj)
    return obj, ld


def orient_towards(obj, target: Vector):
    direction = target - obj.location
    if direction.length < 1e-6:
        return
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def build_lights(col_lights):
    key, key_d = make_area_light("Luce_Lama_Otturatore", "#ffe8c6", "RECTANGLE", 0.24, 5.2, 22.0, col_lights)
    rim, rim_d = make_area_light("Luce_Taglio_Fredda", "#7094c8", "RECTANGLE", 1.0, 5.8, 38.0, col_lights)
    fill, fill_d = make_area_light("Luce_Fill_Frontale", "#c8d2e4", "RECTANGLE", 3.6, 1.8, 85.0, col_lights)
    bounce, bounce_d = make_area_light("Luce_Riflesso_Terracotta", "#d94f2e", "DISK", 0.85, 0.85, 90.0, col_lights)
    zenit, zenit_d = make_area_light("Luce_Esposizione_Zenit", "#fffaf0", "RECTANGLE", 10.0, 5.5, 95.0, col_lights)
    zenit.location = (0.0, 0.0, 14.0)
    zenit.rotation_euler = (0.0, 0.0, 0.0)
    return {
        "key": (key, key_d),
        "rim": (rim, rim_d),
        "fill": (fill, fill_d),
        "bounce": (bounce, bounce_d),
        "zenit": (zenit, zenit_d),
    }


# ---------------------------------------------------------------------------
# Fisica analitica dei dadi (contatto esatto, zero compenetrazioni)
# ---------------------------------------------------------------------------


def rounded_cube_support_z(rot_mat: Matrix) -> float:
    return DIE_INNER * (abs(rot_mat[2][0]) + abs(rot_mat[2][1]) + abs(rot_mat[2][2])) + DIE_BEVEL


def animate_die(obj, cx, cy, yaw_final, z_drop_h, f_drop, f_hit1, f_hit2, f_hit3, f_settle, side_sign):
    p_start = (cx + side_sign * 0.48, cy + 0.30)
    p_h1 = (cx + side_sign * 0.13, cy + 0.075)
    p_h2 = (cx + side_sign * 0.028, cy + 0.016)
    p_end = (cx, cy)

    a_start = (side_sign * 5.2, -4.2, side_sign * 4.8)
    a_h1 = (side_sign * 0.52, -0.38, side_sign * 1.12)
    a_h2 = (-side_sign * 0.20, 0.14, -side_sign * 0.20)
    a_h3 = (side_sign * 0.055, -0.04, side_sign * 0.035)
    a_end = (0.0, 0.0, 0.0)

    def eval_angles(f):
        if f <= f_drop:
            return a_start
        if f <= f_hit1:
            t = (f - f_drop) / (f_hit1 - f_drop)
            return tuple(lerp(a_start[i], a_h1[i], t) for i in range(3))
        if f <= f_hit2:
            t = ease_out_cubic((f - f_hit1) / (f_hit2 - f_hit1))
            return tuple(lerp(a_h1[i], a_h2[i], t) for i in range(3))
        if f <= f_hit3:
            t = ease_out_cubic((f - f_hit2) / (f_hit3 - f_hit2))
            return tuple(lerp(a_h2[i], a_h3[i], t) for i in range(3))
        if f <= f_settle:
            t = smootherstep((f - f_hit3) / (f_settle - f_hit3))
            return tuple(lerp(a_h3[i], a_end[i], t) for i in range(3))
        return a_end

    def eval_xy(f):
        if f <= f_drop:
            return p_start
        if f <= f_hit1:
            t = (f - f_drop) / (f_hit1 - f_drop)
            return (lerp(p_start[0], p_h1[0], t), lerp(p_start[1], p_h1[1], t))
        if f <= f_hit2:
            t = (f - f_hit1) / (f_hit2 - f_hit1)
            return (lerp(p_h1[0], p_h2[0], t), lerp(p_h1[1], p_h2[1], t))
        if f <= f_hit3:
            t = (f - f_hit2) / (f_hit3 - f_hit2)
            return (lerp(p_h2[0], p_end[0], t), lerp(p_h2[1], p_end[1], t))
        return p_end

    prev_q = None
    for f in range(F_START, F_END + 1):
        rx, ry, rz = eval_angles(f)
        q = Euler((rx, ry, yaw_final + rz), "XYZ").to_quaternion()
        if prev_q is not None and q.dot(prev_q) < 0.0:
            q = -q
        prev_q = q
        z_sup = rounded_cube_support_z(q.to_matrix().to_4x4())

        x, y = eval_xy(f)
        if f < f_drop:
            z = z_drop_h + 0.5
        elif f <= f_hit1:
            t = (f - f_drop) / (f_hit1 - f_drop)
            z = z_sup + z_drop_h * (1.0 - t * t)
        elif f <= f_hit2:
            t = (f - f_hit1) / (f_hit2 - f_hit1)
            z = z_sup + 0.30 * 4.0 * t * (1.0 - t)
        elif f <= f_hit3:
            t = (f - f_hit2) / (f_hit3 - f_hit2)
            z = z_sup + 0.068 * 4.0 * t * (1.0 - t)
        else:
            z = z_sup

        flat_t = ramp(f, 146, 168)
        sz = lerp(1.0, 0.14, flat_t)
        if f >= f_settle:
            z = DIE_HALF * sz

        obj.location = (x, y, z)
        obj.rotation_quaternion = q
        obj.scale = (1.0, 1.0, sz)
        obj.keyframe_insert("location", frame=f)
        obj.keyframe_insert("rotation_quaternion", frame=f)
        obj.keyframe_insert("scale", frame=f)


# ---------------------------------------------------------------------------
# Camera continua senza singolarità allo zenit
# ---------------------------------------------------------------------------


def build_and_animate_camera(col_cam, mid):
    cd = bpy.data.cameras.new("Camera_Principale")
    cd.sensor_width = 36.0
    cd.clip_start = 0.05
    cd.clip_end = 120.0
    cd.dof.use_dof = True
    cam = bpy.data.objects.new("Camera_Principale", cd)
    col_cam.objects.link(cam)
    bpy.context.scene.camera = cam

    mx, my = mid
    # Waypoints: (frame, tx, ty, tz, dist, az_deg, el_deg, focal_mm, fstop)
    wps = [
        (1,   mx - 1.35, my - 0.32, 0.04, 2.15, -32.0, 11.5,  42.0,  2.6),
        (38,  mx - 0.36, my - 0.12, 0.09, 2.38, -18.0, 18.5,  45.0,  3.0),
        (60,  mx - 0.08, my - 0.03, 0.20, 2.54,  -8.0, 25.0,  47.0,  3.6),
        (74,  mx - 0.02, my - 0.02, 0.13, 2.56,  -2.0, 26.5,  48.0,  4.0),
        (90,  mx + 0.04, my - 0.01, 0.11, 2.68,  +4.5, 30.5,  50.0,  4.5),
        (108, mx + 0.01, my - 0.05, 0.09, 3.15,  +5.0, 38.0,  54.0,  5.6),
        (140, mx * 0.16, my * 0.16, 0.02, 12.2,  +1.5, 74.0,  84.0, 12.0),
        (168, 0.0,       0.0,       0.01, 26.0,   0.0, 90.0, 104.0, 22.0),
        (216, 0.0,       0.0,       0.01, 26.28,  0.0, 90.0, 104.0, 22.0),
    ]
    xs = [w[0] for w in wps]
    cols = list(zip(*wps))
    slopes = [pchip_slopes(xs, list(cols[k])) for k in range(1, 9)]

    prev_q = None
    cam.rotation_mode = "QUATERNION"

    for f in range(F_START, F_END + 1):
        tx, ty, tz, dist, az_deg, el_deg, focal, fstop = [
            pchip_eval(xs, list(cols[k]), slopes[k - 1], float(f)) for k in range(1, 9)
        ]

        # Micro-rinculo smorzato sugli impatti principali dei due dadi (f=70, f=82)
        for f_hit, amp in ((70.0, 0.009), (82.0, 0.0075)):
            dt = (f - f_hit) / FPS
            if 0.0 <= dt <= 0.42:
                tz -= amp * math.exp(-dt * 12.0) * math.sin(dt * 40.0)

        az, el = math.radians(az_deg), math.radians(el_deg)
        ca, sa = math.cos(az), math.sin(az)
        ce, se = math.cos(el), math.sin(el)

        target = Vector((tx, ty, tz))
        pos = target + Vector((sa * ce, -ca * ce, se)) * dist

        forward = Vector((-sa * ce, ca * ce, -se)).normalized()
        right = Vector((ca, sa, 0.0)).normalized()
        up = right.cross(forward).normalized()
        rot_mat = Matrix((
            (right.x, up.x, -forward.x, 0.0),
            (right.y, up.y, -forward.y, 0.0),
            (right.z, up.z, -forward.z, 0.0),
            (0.0, 0.0, 0.0, 1.0),
        ))
        q = rot_mat.to_quaternion()
        if prev_q is not None and q.dot(prev_q) < 0.0:
            q = -q
        prev_q = q

        cam.location = pos
        cam.rotation_quaternion = q
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_quaternion", frame=f)

        cd.lens = focal
        cd.dof.focus_distance = dist
        cd.dof.aperture_fstop = fstop
        cd.keyframe_insert("lens", frame=f)
        cd.dof.keyframe_insert("focus_distance", frame=f)
        cd.dof.keyframe_insert("aperture_fstop", frame=f)


# ---------------------------------------------------------------------------
# Animazione complessiva
# ---------------------------------------------------------------------------


def animate_all(letter_objs, desc_obj, d3_obj, d4_obj, d3_pos, d4_pos, sceno, lights, handles):
    # 1. Dadi 3D (visibili in caduta piena dentro l'inquadratura per ~10 fotogrammi prima dell'impatto!)
    animate_die(d3_obj, d3_pos[0], d3_pos[1], YAW_D3_FINAL, 0.96, 44, 70, 84, 92, 97, side_sign=-1)
    animate_die(d4_obj, d4_pos[0], d4_pos[1], YAW_D4_FINAL, 0.98, 56, 82, 96, 104, 109, side_sign=+1)

    # 2. Lettere di "esposizione" (onda scolpita dal centro i-z-i verso e..e, f=18..74)
    center_idx = 6.0
    for idx, lobj in enumerate(letter_objs):
        delay = abs(idx - center_idx) * 4.4
        f0 = 18.0 + delay
        f1 = f0 + 28.0
        for f in range(F_START, F_END + 1):
            t_rise = ramp(f, f0, f1)
            z_sculpt = lerp(-0.050, +0.012, t_rise)  # top fino a +0.056 m
            t_flat = ramp(f, 146, 168)
            z = lerp(z_sculpt, -0.028, t_flat)        # top = +0.016 m allo zenit
            lobj.location = (0.0, 0.0, z)
            lobj.keyframe_insert("location", frame=f)

    # 3. Descrittore "narrative rpg engine"
    for f in range(F_START, F_END + 1):
        td = ramp(f, 136, 162)
        desc_obj.location = (0.0, lerp(-0.045, 0.0, ease_out_cubic(td)), 0.008)
        desc_obj.keyframe_insert("location", frame=f)
        set_key_socket(handles["alpha_desc"], td, f)

    # 4. Plinti 2d6 (crescita in onda, picco sul 7 a 3+4=7, rientro pulito prima del lock-up)
    for b_obj, i, cnt, is_seven in sceno["prob_bars"]:
        dist_c = abs(i - 5)
        fi0 = 8.0 + dist_c * 2.8
        fi1 = fi0 + 28.0
        for f in range(F_START, F_END + 1):
            t_in = ease_out_quart(clamp01((f - fi0) / (fi1 - fi0)))
            t_out = 1.0 - ramp(f, 132, 156)
            s = max(0.0001, t_in * t_out)
            boost = 1.0 + (0.16 * pulse(f, 82, 98, 108, 132) if is_seven else 0.0)
            b_obj.scale = (1.0, s * boost, s * (1.25 if is_seven else 1.0))
            b_obj.keyframe_insert("scale", frame=f)

    # 5. Deriva leggera di pulviscolo e filamenti
    for f in range(F_START, F_END + 1):
        sceno["dust"].location = (0.0016 * f, 0.0007 * f, 0.0011 * f)
        sceno["dust"].keyframe_insert("location", frame=f)
        sceno["threads"].location = (0.0, 0.0, lerp(-0.16, 0.07, ramp(f, 6, 118)))
        sceno["threads"].keyframe_insert("location", frame=f)

    # 6. Onde "Traccia" all'impatto (f=70 e f=82)
    ring_cfg = {
        "D3": ((70, 118, 0.13, 2.05, "r3a", 6.5), (84, 120, 0.12, 1.10, "r3b", 2.8)),
        "D4": ((82, 130, 0.13, 2.05, "r4a", 5.2), (96, 132, 0.12, 1.10, "r4b", 2.4)),
    }
    for tag, ra, rb in sceno["rings"]:
        for robj, (fa, fb, r0, r1, hkey, peak) in zip((ra, rb), ring_cfg[tag]):
            fac_sock, str_sock = handles[hkey]
            for f in range(F_START, F_END + 1):
                if f < fa or f > fb:
                    rad, alpha = r0, 0.0
                else:
                    t = (f - fa) / (fb - fa)
                    rad = lerp(r0, r1, ease_out_quart(t))
                    alpha = ramp(f, fa, fa + 1.8) * ((1.0 - t) ** 1.9)
                robj.scale = (rad, rad, 1.0)
                robj.keyframe_insert("scale", frame=f)
                set_key_socket(fac_sock, alpha, f)
                set_key_socket(str_sock, peak * alpha, f)

    # 7. Materiali e crossfade cromatico finale
    vol_obj = sceno["vol"]
    for f in range(F_START, F_END + 1):
        t_matte = ramp(f, 102, 152)  # attenua i riflessi sull'ardesia durante la risalita
        t_lock = ramp(f, 148, 168)   # convergenza esatta sui colori ufficiali AgX-Punchy

        set_key_socket(handles["slate_mix_rf"], t_matte, f)
        set_key_socket(handles["slate_bsdf"].inputs["Specular IOR Level"], lerp(0.48, 0.015, t_matte), f)
        set_key_socket(handles["slate_bump"], lerp(0.022, 0.001, t_matte), f)
        set_key_socket(handles["slate_lock"], t_lock, f)

        set_key_socket(handles["lock_letters"], t_lock, f)
        set_key_socket(handles["lock_desc"], ramp(f, 140, 160), f)
        set_key_socket(handles["lock_d3"], t_lock, f)
        set_key_socket(handles["lock_d4"], t_lock, f)
        set_key_socket(handles["lock_pip"], t_lock, f)

        # Volume camera oscura (disattivato completamente da f=150 in poi)
        vol_d = 0.011 * pulse(f, 1, 22, 120, 148)
        set_key_socket(handles["vol_density"], vol_d, f)
        vol_obj.hide_render = (f >= 150)
        vol_obj.keyframe_insert("hide_render", frame=f)

        # Reticolo dati (sottile, inciso, sparisce prima del lock-up)
        g_vis = pulse(f, 4, 28, 130, 158)
        set_key_socket(handles["grid"][0], g_vis * 0.34, f)
        set_key_socket(handles["grid"][1], g_vis * 0.62, f)

        # Quadro (4 squadrette d'angolo + mirini) — abbraccia l'intero titolo a f=150..160 poi svanisce
        q_vis = pulse(f, 16, 42, 146, 166)
        q_boost = 1.0 + 0.65 * pulse(f, 84, 102, 128, 156)
        set_key_socket(handles["quadro"][0], q_vis * 0.72, f)
        set_key_socket(handles["quadro"][1], q_vis * 1.15 * q_boost, f)

        # Fili superiori delle barre 2d6
        p_vis = pulse(f, 8, 32, 130, 156)
        set_key_socket(handles["prob_i"][0], p_vis * 0.62, f)
        set_key_socket(handles["prob_i"][1], p_vis * 1.05, f)
        p7_boost = 1.0 + 1.45 * pulse(f, 82, 96, 106, 132)
        set_key_socket(handles["prob_t"][0], p_vis * 0.94, f)
        set_key_socket(handles["prob_t"][1], p_vis * 1.85 * p7_boost, f)

        # Filamenti verticali e pulviscolo finissimo
        th_vis = pulse(f, 8, 34, 118, 144)
        set_key_socket(handles["threads"][0], th_vis * 0.28, f)
        set_key_socket(handles["threads"][1], th_vis * 0.72, f)

        du_vis = pulse(f, 2, 22, 126, 150)
        set_key_socket(handles["dust"][0], du_vis * 0.34, f)
        set_key_socket(handles["dust"][1], du_vis * 1.05, f)

    # 8. Luci chiaroscurali controllate (zero bruciature!)
    key, key_d = lights["key"]
    rim, rim_d = lights["rim"]
    fill, fill_d = lights["fill"]
    bounce, bounce_d = lights["bounce"]
    zenit, zenit_d = lights["zenit"]
    mx, my = sceno["mid"]

    for f in range(F_START, F_END + 1):
        t_sweep = ramp(f, 1, 52)
        t_open = ramp(f, 106, 164)
        kx = lerp(lerp(-4.9, -2.55, t_sweep), -0.9, t_open)
        ky = lerp(lerp(1.35, 2.25, t_sweep), 0.75, t_open)
        kz = lerp(lerp(1.05, 2.65, t_sweep), 6.0, t_open)
        key.location = (kx, ky, kz)
        tgt_x = lerp(lerp(-1.55, mx, t_sweep), 0.0, t_open)
        orient_towards(key, Vector((tgt_x, lerp(0.05, my, t_sweep) * (1.0 - t_open), 0.08)))
        key.keyframe_insert("location", frame=f)
        key.keyframe_insert("rotation_euler", frame=f)

        k_e = lerp(65.0, 215.0, ramp(f, 1, 30)) * (1.0 - 0.85 * ramp(f, 126, 166))
        key_d.energy = k_e
        key_d.size = lerp(0.24, 2.2, t_open)
        key_d.spread = math.radians(lerp(22.0, 82.0, t_open))
        key_d.keyframe_insert("energy", frame=f)
        key_d.keyframe_insert("size", frame=f)
        key_d.keyframe_insert("spread", frame=f)

        # Rim light fredda
        rim.location = (4.1, 2.4, 1.85)
        orient_towards(rim, Vector((mx, my, 0.12)))
        rim.keyframe_insert("location", frame=f)
        rim.keyframe_insert("rotation_euler", frame=f)
        rim_d.energy = 88.0 * pulse(f, 4, 28, 124, 162)
        rim_d.keyframe_insert("energy", frame=f)

        # Fill frontale tenuissimo per rendere sempre leggibili le facce verticali dei dadi
        fill.location = (mx - 0.1, -2.9, 1.25)
        orient_towards(fill, Vector((mx, my, 0.10)))
        fill.keyframe_insert("location", frame=f)
        fill.keyframe_insert("rotation_euler", frame=f)
        fill_d.energy = 18.0 * pulse(f, 18, 44, 118, 152)
        fill_d.keyframe_insert("energy", frame=f)

        # Rimbalzo caldo terracotta discreto all'impatto del dado 3 (f=70)
        bounce.location = (d3_pos[0] - 0.25, d3_pos[1] - 0.62, 0.68)
        orient_towards(bounce, Vector((d3_pos[0], d3_pos[1], 0.08)))
        bounce.keyframe_insert("location", frame=f)
        bounce.keyframe_insert("rotation_euler", frame=f)
        bounce_d.energy = 8.5 * pulse(f, 67, 73, 88, 114)
        bounce_d.keyframe_insert("energy", frame=f)

        # Softbox zenitale controllato (accompagna la risalita senza sbiancare lo sfondo)
        zenit_d.energy = 210.0 * ramp(f, 104, 158) * (1.0 - 0.45 * ramp(f, 154, 170))
        zenit_d.keyframe_insert("energy", frame=f)


# ---------------------------------------------------------------------------
# Render Cycles GPU (CUDA) + Compositor Blender 5.2
# ---------------------------------------------------------------------------


def configure_render_and_compositor():
    scene = bpy.context.scene
    scene.frame_start = F_START
    scene.frame_end = F_END
    scene.render.fps = FPS
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.render.use_persistent_data = True

    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "CUDA"
    prefs.refresh_devices()
    has_gpu = False
    for d in prefs.devices:
        use_it = (d.type == "CUDA")
        d.use = use_it
        has_gpu = has_gpu or use_it
    scene.cycles.device = "GPU" if has_gpu else "CPU"
    scene.cycles.samples = 36
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.032
    scene.cycles.adaptive_min_samples = 12
    scene.cycles.use_animated_seed = True
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
        scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
        scene.cycles.denoising_use_gpu = has_gpu
    except Exception:
        pass
    scene.cycles.max_bounces = 5
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 1
    scene.cycles.volume_bounces = 0
    scene.cycles.transparent_max_bounces = 6
    scene.cycles.volume_step_rate = 6.0
    scene.cycles.volume_max_steps = 32
    scene.cycles.sample_clamp_indirect = 5.0

    scene.render.use_motion_blur = True
    scene.render.motion_blur_shutter = 0.42

    world = bpy.data.worlds.new("World_Esposizione")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = hex_to_rgba("#040508")
        bg.inputs["Strength"].default_value = 0.14

    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Punchy"
    scene.view_settings.exposure = 0.0

    # Compositor Blender 5.2
    ng = bpy.data.node_groups.new("Comp_Esposizione", "CompositorNodeTree")
    ng.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    scene.compositing_node_group = ng

    rl = ng.nodes.new("CompositorNodeRLayers")
    out = ng.nodes.new("NodeGroupOutput")

    glare = ng.nodes.new("CompositorNodeGlare")
    for mode in ("Fog Glow", "Bloom", "FOG_GLOW", "BLOOM"):
        try:
            glare.inputs["Type"].default_value = mode
            break
        except Exception:
            continue
    try:
        glare.inputs["Quality"].default_value = "High"
    except Exception:
        pass
    glare.inputs["Threshold"].default_value = 1.25
    glare.inputs["Size"].default_value = 0.68

    # Vignettatura morbida negli atti 3D, spenta sul fermo immagine finale per fedeltà #12141a
    mask = ng.nodes.new("CompositorNodeEllipseMask")
    mask.inputs["Position"].default_value = (0.5, 0.5)
    mask.inputs["Size"].default_value = (0.95, 0.88)

    blur = ng.nodes.new("CompositorNodeBlur")
    blur.inputs["Size"].default_value = (380.0, 240.0)
    blur.inputs["Extend Bounds"].default_value = True

    vig_mix = ng.nodes.new("ShaderNodeMix")
    vig_mix.data_type = "RGBA"
    vig_mix.blend_type = "MULTIPLY"

    fade_mix = ng.nodes.new("ShaderNodeMix")
    fade_mix.data_type = "RGBA"
    fade_mix.blend_type = "MIX"
    fade_mix.inputs["A"].default_value = (0.0, 0.0, 0.0, 1.0)

    for f in range(F_START, F_END + 1):
        t_lock = ramp(f, 146, 166)
        set_key_socket(glare.inputs["Strength"], lerp(0.18, 0.0, t_lock), f)
        set_key_socket(vig_mix.inputs["Factor"], lerp(0.42, 0.0, t_lock), f)
        vis = ramp(f, 1, 12) * (1.0 - ramp(f, 202, 216))
        set_key_socket(fade_mix.inputs["Factor"], vis, f)

    ng.links.new(rl.outputs["Image"], glare.inputs["Image"])
    ng.links.new(mask.outputs["Mask"], blur.inputs["Image"])
    ng.links.new(glare.outputs["Image"], vig_mix.inputs["A"])
    ng.links.new(blur.outputs["Image"], vig_mix.inputs["B"])
    ng.links.new(vig_mix.outputs["Result"], fade_mix.inputs["B"])
    ng.links.new(fade_mix.outputs["Result"], out.inputs["Image"])


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    col_logo = make_collection("01_Logo_Ufficiale")
    col_dice = make_collection("02_Dadi_3D")
    col_env = make_collection("03_Scenografia_Dati")
    col_lights = make_collection("04_Luci")
    col_cam = make_collection("05_Camera")
    col_ref = make_collection("99_Riferimenti_SVG")

    letter_objs, desc_obj, d3_pos, d4_pos, b_word = import_official_logo(col_logo, col_ref)
    mid = (0.5 * (d3_pos[0] + d4_pos[0]), 0.5 * (d3_pos[1] + d4_pos[1]))
    mats, handles = build_materials(mid)

    for lobj in letter_objs:
        lobj.data.materials.append(mats["letters"])
    desc_obj.data.materials.append(mats["desc"])

    d3_obj = build_precision_die(
        "Dado_03_Terracotta",
        {"+Z": 3, "-Z": 4, "+X": 2, "-X": 5, "+Y": 1, "-Y": 6},
        mats["d3"],
        mats["pip"],
        col_dice,
    )
    d4_obj = build_precision_die(
        "Dado_04_Avorio",
        {"+Z": 4, "-Z": 3, "+X": 5, "-X": 2, "+Y": 6, "-Y": 1},
        mats["d4"],
        mats["pip"],
        col_dice,
    )

    sceno = build_scenography(col_env, d3_pos, d4_pos, b_word, mats)
    lights = build_lights(col_lights)
    build_and_animate_camera(col_cam, mid)
    animate_all(letter_objs, desc_obj, d3_obj, d4_obj, d3_pos, d4_pos, sceno, lights, handles)
    configure_render_and_compositor()

    bpy.context.scene.frame_set(192)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
    print(f"[OK] Scena salvata in: {BLEND_OUT}")


if __name__ == "__main__":
    main()
