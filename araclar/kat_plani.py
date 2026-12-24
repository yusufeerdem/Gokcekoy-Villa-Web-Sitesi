"""Gökçekoy kat planlarını yukarıdan bakılan, mobilyalı 3B görsel olarak çizer (Blender, ücretsiz).
pip install bpy
python3 araclar/kat_plani.py gokce "Zemin kat" cikti.png [ornek=64] [px_metre=90]
Ölçüler js/planlar.js içinden, kapı, pencere ve eşya düzeni araclar/kat_plani_esya.py içinden gelir.
Konumlar metre: x sağa, y aşağı (deniz altta). Eşya dönüşü 0: sırtı yukarıda; 90: sağda; 180: aşağıda; 270: solda."""
import bpy, bmesh, json, math, os, random, subprocess, sys
from mathutils import Matrix
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = json.loads(subprocess.check_output(['node', '-e', "const s=require('fs').readFileSync(process.argv[1],'utf8');console.log(JSON.stringify(new Function(s+';return KAT_PLANLARI')()))", KOK + '/js/planlar.js']))
TIP, KAT, CIKTI = sys.argv[1:4]; ORNEK = int(sys.argv[4]) if len(sys.argv) > 4 else 64; PX = int(sys.argv[5]) if len(sys.argv) > 5 else 90
plan = P[TIP][KAT]; EN, BOY = plan['genislik'], plan['derinlik']; random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; M = Matrix.Identity(4)

# ---------- malzemeler ----------
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
_m = {}
def mal(ad, renk, puruz=.6, doku=None, olcek=1., metal=0., renk2=None):
    if ad in _m: return _m[ad]
    m = bpy.data.materials.new(ad); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = lin(renk); b.inputs['Roughness'].default_value = puruz; b.inputs['Metallic'].default_value = metal
    if doku:
        k = n.new('ShaderNodeTexCoord'); h = n.new('ShaderNodeMapping'); l.new(k.outputs['Object'], h.inputs[0])
        r2 = lin(renk2 or renk)
        if doku in ('parke', 'karo', 'deste'):
            g = n.new('ShaderNodeNewGeometry'); l.new(g.outputs['Position'], h.inputs[0])
            t = n.new('ShaderNodeTexBrick'); l.new(h.outputs[0], t.inputs['Vector'])
            t.inputs['Color1'].default_value = lin(renk); t.inputs['Color2'].default_value = r2; t.inputs['Scale'].default_value = 1
            if doku == 'parke': t.offset = .37; w, y, d = 1.5, .16, .004
            elif doku == 'deste': h.inputs['Rotation'].default_value[2] = math.pi / 2; w, y, d = 3, .13, .012
            else: t.offset = 0; w, y, d = .6, .6, .006
            t.inputs['Brick Width'].default_value = w; t.inputs['Row Height'].default_value = y; t.inputs['Mortar Size'].default_value = d; t.inputs['Mortar Smooth'].default_value = .3
            t.inputs['Mortar'].default_value = [x * (.45 if doku != 'karo' else .72) for x in lin(renk)[:3]] + [1]
            no = n.new('ShaderNodeTexNoise'); h2 = n.new('ShaderNodeMapping'); l.new(g.outputs['Position'], h2.inputs[0])
            h2.inputs['Scale'].default_value = (1.6, 26, 1) if doku == 'parke' else (26, 1.6, 1) if doku == 'deste' else (2.2, 2.2, 1)
            l.new(h2.outputs[0], no.inputs['Vector']); no.inputs['Detail'].default_value = 6
            v = n.new('ShaderNodeHueSaturation'); l.new(t.outputs['Color'], v.inputs['Color'])
            a = n.new('ShaderNodeMapRange'); l.new(no.outputs[0], a.inputs[0]); a.inputs['From Min'].default_value = .3; a.inputs['From Max'].default_value = .7
            f = .24 if doku != 'karo' else .1; a.inputs['To Min'].default_value = 1 - f; a.inputs['To Max'].default_value = 1 + f * .6
            l.new(a.outputs[0], v.inputs['Value']); l.new(v.outputs[0], b.inputs['Base Color'])
        else:
            no = n.new('ShaderNodeTexNoise'); l.new(h.outputs[0], no.inputs['Vector']); no.inputs['Detail'].default_value = 5
            if doku == 'ahsap': h.inputs['Scale'].default_value = (3 * olcek, 40 * olcek, 40 * olcek)
            elif doku == 'kumas': no.inputs['Scale'].default_value = 90 * olcek
            elif doku == 'hali': no.inputs['Scale'].default_value = 38 * olcek
            elif doku == 'tas': no.inputs['Scale'].default_value = 5 * olcek; no.inputs['Distortion'].default_value = 1.2
            x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'
            a = n.new('ShaderNodeMapRange'); l.new(no.outputs[0], a.inputs[0]); a.inputs['From Min'].default_value = .35; a.inputs['From Max'].default_value = .65
            l.new(a.outputs[0], x.inputs[0]); x.inputs[6].default_value = lin(renk); x.inputs[7].default_value = r2; l.new(x.outputs[2], b.inputs['Base Color'])
            if doku in ('kumas', 'hali'):
                bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35 if doku == 'kumas' else .7; bu.inputs['Distance'].default_value = .01; l.new(no.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal'])
    _m[ad] = m; return m
PARKE = mal('parke', '#C6A67E', .5, 'parke', renk2='#B6936A'); KARO = mal('karo', '#D6CAB6', .45, 'karo', renk2='#C6BBA8'); DESTE = mal('deste', '#A9825A', .6, 'deste', renk2='#97714B')
KESIT = mal('kesit', '#1A2F3B', .8); SIVA = mal('siva', '#F4F1EA', .9); BEYAZ = mal('beyaz', '#F4F2EC', .3); SERAMIK = mal('seramik', '#FAFAF8', .12)
MESE = mal('mese', '#C39763', .5, 'ahsap', renk2='#A97C4B'); KOYUM = mal('koyumese', '#8F6840', .5, 'ahsap', renk2='#7A5734')
YOSUN = mal('dolap', '#BE9566', .5, 'ahsap', renk2='#A98052'); YOSUNK = mal('zeytinkumas', '#85845F', .9, 'kumas', renk2='#747450'); GRI = mal('keten1', '#D3C8B6', .95, 'kumas', renk2='#C5B9A5'); GRIA = mal('keten2', '#E1D8C9', .95, 'kumas', renk2='#D4CAB9')
KETEN = mal('keten', '#F1EDE4', .95, 'kumas', renk2='#E6E1D6'); YASTIK = mal('yastik', '#FBF9F4', .95); HARDAL = mal('kiremit', '#B9714F', .95, 'kumas', renk2='#A56041')
HALI = mal('hali', '#D6CBB8', 1, 'hali', renk2='#BFB29C'); JUT = mal('jut', '#BFA680', 1, 'hali', renk2='#A68C66'); TAS = mal('tas', '#D9CFBF', .35, 'tas', renk2='#CABEAB')
SIYAH = mal('siyah', '#1E2120', .35); CAM = mal('cam', '#BFD4D6', .08); METAL = mal('metal', '#8E9391', .3, metal=.8); SU = mal('su', '#DCE8E8', .1)
SAKSI = mal('saksi', '#B4714C', .8); SAKSIB = mal('saksib', '#E3DED3', .8); TOPRAK = mal('toprak', '#3B2E22', 1); YAP = [mal(f'yap{i}', c, .6) for i, c in enumerate(('#4C6B3C', '#5F8048', '#3C5A33'))]
KITAP = [mal(f'kitap{i}', c, .8) for i, c in enumerate(('#C9B897', '#6F7F72', '#A86B45', '#E7E1D4', '#3F4C49', '#B9714F'))]

# ---------- temel parçalar (yerel: x sağ, y ileri/sırt, z yukarı) ----------
def ekle(me, m, duz=True):
    o = bpy.data.objects.new('p', me); me.materials.append(m); S.collection.objects.link(o); o.matrix_world = M.copy(); o.visible_shadow = m.name != 'cam'
    if duz:
        for p in me.polygons: p.use_smooth = True
    return o
def kutu(x, y, z, w, d, h, m, r=.015, seg=3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts); bmesh.ops.translate(bm, vec=(x, y, z + h / 2), verts=bm.verts)
    r = min(r, w * .49, d * .49, h * .49)
    if r > .001: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=r, segments=seg, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new('k'); bm.to_mesh(me); bm.free(); return ekle(me, m, r > .02)
def silindir(x, y, z, rx, h, m, ry=None, r=.01, ust=1.):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=1, radius2=ust, depth=1); bmesh.ops.scale(bm, vec=(rx, ry or rx, h), verts=bm.verts); bmesh.ops.translate(bm, vec=(x, y, z + h / 2), verts=bm.verts)
    e = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-5]
    if r: bmesh.ops.bevel(bm, geom=e, offset=min(r, h * .45), segments=3, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); return ekle(me, m, r > .02)
def yumusak(x, y, z, w, d, h, m, us=.45, a=0):
    """Yastık: köşeleri ince, ortası dolgun iki yüz; us=1 ise küre"""
    bm = bmesh.new()
    if us == 1:
        bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=.5); bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    else:
        N = 22; f = random.random() * 9
        for s in (1, -1):
            g = []
            for i in range(N + 1):
                g.append([])
                for j in range(N + 1):
                    u, v = 2 * i / N - 1, 2 * j / N - 1; k = ((1 - abs(u) ** 3) * (1 - abs(v) ** 3)) ** .5
                    g[-1].append(bm.verts.new((w / 2 * u * (1 - .07 * (1 - v * v)), d / 2 * v * (1 - .07 * (1 - u * u)), s * h / 2 * k * (1 + .05 * math.sin(5 * u + 3 * v + f)))))
            for i in range(N):
                for j in range(N): bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1])[::s])
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005)
    bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(a, 3, 'Z'), verts=bm.verts); bmesh.ops.translate(bm, vec=(x, y, z + h / 2), verts=bm.verts)
    me = bpy.data.meshes.new('y'); bm.to_mesh(me); bm.free(); return ekle(me, m)
def cukur(x, y, z, w, d, h, m, kenar=.07, derin=.35, oval=False, ic=None):
    """Küvet ve lavabo: içi oyuk gövde"""
    N = 64; us = 1. if oval else .28; p = lambda v, e: math.copysign(abs(v) ** e, v); bm = bmesh.new(); hal = []
    for (gw, gd, gz) in ((w, d, 0), (w, d, h - .015), (w - .02, d - .02, h), (w - 2 * kenar + .02, d - 2 * kenar + .02, h), (w - 2 * kenar, d - 2 * kenar, h - .02), (w - 2.7 * kenar, d - 2.7 * kenar, h - derin * .8), (w - 4.2 * kenar, d - 4.2 * kenar, h - derin)):
        hal.append([bm.verts.new((x + p(math.cos(2 * math.pi * i / N), us) * gw / 2, y + p(math.sin(2 * math.pi * i / N), us) * gd / 2, z + gz)) for i in range(N)])
    for a, b in zip(hal, hal[1:]):
        for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i]))
    bm.faces.new(hal[-1]); me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free(); ekle(me, m)
    silindir(x, y, z + h - derin, .022, .008, METAL, r=0)

# ---------- eşyalar: sırt +y, ön -y ----------
def kanepe(w=2., m=None, yas=(HARDAL, YOSUNK), L=0, d=.9):
    m = m or GRI; kutu(0, 0, .08, w, d, .28, m, .05); kutu(0, d / 2 - .11, .1, w, .22, .68, m, .08)
    for s in (-1, 1): kutu(s * (w / 2 - .09), -.01, .1, .18, d - .02, .5, m, .07)
    n = 3 if w > 2.3 else 2; ic = w - .36
    for i in range(n):
        cx = -ic / 2 + ic / n * (i + .5); kutu(cx, -.1, .33, ic / n - .012, d - .24, .16, GRIA if m is GRI else m, .055, 5); yumusak(cx, d / 2 - .27, .45, ic / n - .03, .2, .4, GRIA if m is GRI else m, .5)
    if L: kutu(L * (w / 2 - .45), -d / 2 - .4, .08, .9, .95, .28, m, .05); kutu(L * (w / 2 - .45), -d / 2 - .36, .33, .86, .98, .16, GRIA, .055, 5)
    for i, y in enumerate(yas): s = -1 if i == 0 else 1; yumusak(s * (ic / 2 - .22), d / 2 - .4, .5, .42, .17, .4, y, .5, s * -.35)
def koltuk(m=None, w=.78, yas=None):
    m = m or YOSUNK; kutu(0, 0, .1, w, .74, .26, m, .09, 5); kutu(0, .29, .15, w, .18, .62, m, .085, 5)
    for s in (-1, 1): kutu(s * (w / 2 - .07), .02, .15, .14, .66, .42, m, .065, 5)
    kutu(0, -.05, .34, w - .3, .56, .13, m, .06, 5)
    if yas: yumusak(0, .13, .46, .4, .16, .34, yas)
def sandalye(m=None, otur=None):
    m = m or MESE; kutu(0, 0, .42, .42, .42, .045, m, .02); kutu(0, -.01, .455, .37, .36, .03, otur or KETEN, .014)
    for i in range(7):
        t = (i - 3) / 3 * .75; kutu(math.sin(t) * .245, .02 + math.cos(t) * .2, .5, .085, .035, .3, m, .012)
def tabure(m=None): silindir(0, 0, .6, .17, .05, m or MESE, r=.015)
def masa(w, d, m=None, yuv=False, sus=True):
    m = m or MESE
    if yuv: silindir(0, 0, .7, w / 2, .04, m, r=.012); silindir(0, 0, .02, .2, .03, m)
    else: kutu(0, 0, .7, w, d, .04, m, .02)
    if sus: silindir(.02, 0, .74, .13, .05, SAKSIB, ust=1.2); silindir(.02, 0, .77, .1, .025, TOPRAK, r=0); yaprak(.02, 0, .8, .13, 26)
def yemek(w, d, ns, uc=0, m=None):
    """Dikdörtgen masa: iki uzun kenarda ns sandalye, uçlarda uc"""
    masa(w, d, m)
    for i in range(ns):
        x = -w / 2 + w / ns * (i + .5)
        for s in (1, -1): alt(sandalye, x, s * (d / 2 + .13), 0 if s > 0 else 180)
        for s in (1, -1): silindir(x, s * (d / 2 - .17), .74, .11, .012, SERAMIK)
    if uc:
        for s in (1, -1): alt(sandalye, s * (w / 2 + .13), 0, 90 if s > 0 else 270)
def sehpa(w=.8, d=.5, yuv=True, m=None):
    m = m or MESE
    if yuv: silindir(0, 0, .32, w / 2, .035, m, ry=d / 2, r=.012)
    else: kutu(0, 0, .32, w, d, .035, m, .02)
    kutu(-w * .17, .02, .355, .24, .17, .025, KITAP[3], .004); kutu(-w * .17, .03, .38, .2, .14, .02, KITAP[1], .004); silindir(w * .18, -.02, .355, .075, .05, SAKSIB, ust=1.25)
def yatak(w=1.6, m=None, ortu=None, yas=2, basm=None):
    m = m or MESE; L = 2.02
    kutu(0, 0, .1, w + .06, L + .02, .2, m, .02); kutu(0, L / 2 + .02, .1, w + .08, .06, .85, basm or m, .02); kutu(0, 0, .28, w, L, .2, YASTIK, .05)
    # yorgan: hafif kırışık
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=70, y_segments=60, size=.5); yw, yl = w + .1, L * .69; f = random.random() * 9
    for v in bm.verts:
        u, k = v.co.x * 2, v.co.y * 2; e = max(0, (abs(u) - .86) / .14) ** 2 + max(0, (-k - .9) / .1) ** 2
        z = .555 - .2 * min(e, 1) + .009 * math.sin(u * 9 + k * 5 + f) + .007 * math.sin(k * 13 - u * 6 + f * 2) + .006 * math.sin(u * 21 + f)
        v.co = (u * yw / 2, k * yl / 2 - L * .16, z)
    me = bpy.data.meshes.new('yor'); bm.to_mesh(me); bm.free(); ekle(me, KETEN); kutu(0, L * .185, .5, w + .06, .24, .075, YASTIK, .035, 5)
    o = ortu or YOSUNK; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=70, y_segments=24, size=.5)
    for v in bm.verts:
        u, k = v.co.x * 2, v.co.y * 2; z = .606 - .23 * max(0, (abs(u) - .86) / .14) ** 2 + .008 * math.sin(u * 9 + f) + .006 * math.sin(k * 7 + u * 3)
        v.co = (u * (w + .14) / 2, k * .27 - L * .3 + .02 * math.sin(u * 4), z)
    me = bpy.data.meshes.new('ort'); bm.to_mesh(me); bm.free(); ekle(me, o)
    g = w / yas
    for i in range(yas): yumusak(-w / 2 + g * (i + .5), L / 2 - .24, .46, min(g - .06, .72), .42, .2, YASTIK, .5)
    if yas > 1: yumusak(0, L / 2 - .47, .52, .5, .3, .17, o, .5)
def komodin():
    kutu(0, 0, .08, .44, .38, .42, MESE, .012); silindir(.05, .03, .5, .055, .12, SAKSIB); silindir(.05, .03, .6, .13, .17, YASTIK, ust=.8, r=.004); kutu(-.13, -.08, .5, .11, .15, .02, KITAP[1], .003)
def gardirop(w, d=.6, m=None):
    m = m or YOSUN; kutu(0, 0, 0, w, d, 1.02, m, .006); n = max(2, round(w / .55))
    for i in range(1, n): kutu(-w / 2 + w / n * i, -.01, 1.02, .008, d - .02, .003, SIYAH, 0)
    kutu(0, -d / 2 + .012, 1.02, w - .01, .012, .006, SIYAH, 0)
def kitaplik(w, d=.34, m=None):
    m = m or YOSUN; kutu(0, 0, 0, w, d, .82, m, .006); kutu(0, d / 2 - .015, .82, w, .03, .2, m, .004)
    for s in range(round(w / .75) + 1): kutu(-w / 2 + .012 + (w - .024) / round(w / .75) * s, 0, .82, .024, d, .2, m, .003)
    x = -w / 2 + .05
    while x < w / 2 - .06:
        if random.random() < .13: x += .16; continue
        g = random.uniform(.022, .05); kutu(x + g / 2, .02 + random.uniform(-.01, .01), .82, g - .003, random.uniform(.17, .23), random.uniform(.13, .18), random.choice(KITAP), .002); x += g
def tezgah(w, d=.6, evye=None, ocak=None, boy=None):
    """boy: sol uçta (x eksi) boy dolabı / buzdolabı genişliği; eksi değer sağda"""
    a, b = -w / 2, w / 2
    if boy:
        g = abs(boy); cx = a + g / 2 if boy > 0 else b - g / 2; kutu(cx, 0, 0, g, d, 1.05, YOSUN, .006); kutu(cx, -d / 2 + .012, 1.05, g - .02, .012, .004, SIYAH, 0)
        if g > .9: kutu(cx, 0, 1.05, .008, d - .02, .003, SIYAH, 0)
        if boy > 0: a += g
        else: b -= g
    kutu((a + b) / 2, .01, 0, b - a, d - .04, .86, YOSUN, .004); kutu((a + b) / 2, 0, .86, b - a, d, .035, TAS, .006)
    if evye is not None: cukur(evye, -.01, .86, .56, .42, .045, METAL, .025, .17); kutu(evye, .22, .9, .03, .03, .22, SIYAH, .01); kutu(evye, .14, 1.1, .025, .2, .025, SIYAH, .01)
    if ocak is not None:
        kutu(ocak, 0, .893, .58, .5, .01, SIYAH, .004)
        for sx in (-.14, .14):
            for sy in (-.12, .12): silindir(ocak + sx, sy, .903, .085 if sx * sy > 0 else .065, .003, METAL, r=0); silindir(ocak + sx, sy, .9045, .075 if sx * sy > 0 else .055, .003, SIYAH, r=0)
def dolapdizi(w): tezgah(w)
def banyodolabi(w=1.2, n=1, d=.5):
    kutu(0, .01, .25, w, d - .03, .55, YOSUN, .006); kutu(0, 0, .8, w, d, .04, TAS, .006)
    for i in range(n):
        x = -w / 2 + w / n * (i + .5); cukur(x, -.02, .84, .5, .34, .1, SERAMIK, .02, .09, True); kutu(x, .19, .84, .03, .03, .24, SIYAH, .01); kutu(x, .12, 1.06, .022, .15, .022, SIYAH, .008)
    silindir(w / 2 - .1, .1, .84, .03, .14, HARDAL); kutu(0, d / 2 - .01, .9, w * .7, .015, .5, CAM, .003)
def klozet():
    kutu(0, .24, 0, .42, .14, 1., TAS, .006); kutu(0, .24, 1., .2, .05, .008, SIYAH, .003)
    bm = bmesh.new(); N = 48
    def halka(k, z): return [bm.verts.new((math.cos(2 * math.pi * i / N) * .185 * k, -.07 + (math.sin(2 * math.pi * i / N) * (.27 if math.sin(2 * math.pi * i / N) < 0 else .22)) * k, z)) for i in range(N)]
    h = [halka(.8, .1), halka(1, .36), halka(1, .43), halka(.95, .45)]
    for a, b in zip(h, h[1:]):
        for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i]))
    bm.faces.new(h[-1]); me = bpy.data.meshes.new('kl'); bm.to_mesh(me); bm.free(); ekle(me, SERAMIK, False); kutu(0, .12, .43, .3, .06, .035, SERAMIK, .012)
def dus(w=1.1, d=1.05, cam='sol'):
    """Köşe duşu: sırtı +y ve +x (ya da -x) duvarda"""
    kutu(0, 0, .0, w, d, .025, TAS, .005); kutu(0, d / 2 - .12, .025, w * .6, .05, .006, SIYAH, .002); c = -1 if cam == 'sol' else 1
    kutu(0, -d / 2, .02, w, .02, 1.05, CAM, .003); kutu(c * w / 2, .0, .02, .02, d, 1.05, CAM, .003)
    kutu(0, -d / 2, 1.07, w, .026, .015, SIYAH, 0); kutu(c * w / 2, 0, 1.07, .026, d, .015, SIYAH, 0); silindir(-c * (w / 2 - .32), .05, .98, .13, .015, SIYAH); kutu(-c * (w / 2 - .15), .05, 1., .32, .022, .022, SIYAH, 0)
def kuvet(w=1.7, d=.72, oval=False):
    cukur(0, 0, 0, w, d, .56, SERAMIK, .06 if not oval else .05, .4, oval)
    if oval: kutu(0, d / 2 + .07, 0, .03, .03, .85, SIYAH, .01); kutu(0, d / 2 - .02, .84, .025, .2, .025, SIYAH, .01)
    else: kutu(w / 2 - .1, d / 2 - .05, .56, .16, .03, .05, SIYAH, .01); silindir(w / 2 - .32, 0, 1., .12, .015, SIYAH); kutu(w / 2 - .14, 0, 1.02, .34, .02, .02, SIYAH, 0)
def makine(): kutu(0, 0, 0, .6, .6, .85, BEYAZ, .02); kutu(0, -.26, .85, .56, .07, .006, METAL, .002); kutu(0, .02, .85, .5, .42, .004, SERAMIK, .002)
def yaprak(x, y, z, r, n=70):
    bm = [bmesh.new() for _ in YAP]
    for i in range(n):
        a = random.uniform(0, 2 * math.pi); e = random.random() ** .6; b = bm[i % 3]; L = r * random.uniform(.5, .8); g = L * .3; q = r * e * .55; c, s = math.cos(a), math.sin(a); z0 = z + (1 - e) * r * 1.1; al = -.35 * e
        v = [b.verts.new((x + c * (q + u) - s * t, y + s * (q + u) + c * t, z0 + u * al + h)) for u, t, h in ((0, 0, 0), (L * .45, g, .012), (L, 0, -.02), (L * .45, -g, .012))]; b.faces.new(v)
    for b, m in zip(bm, YAP): me = bpy.data.meshes.new('yp'); b.to_mesh(me); b.free(); ekle(me, m, False)
def bitki(r=.3, m=None): silindir(0, 0, 0, .15, .3, m or SAKSIB, ust=1.2); silindir(0, 0, .285, .155, .02, TOPRAK, r=0); yaprak(0, 0, .45, r)
def hali(w, d, m=None, yuv=False):
    if yuv: silindir(0, 0, .002, w / 2, .014, m or HALI, r=.004)
    else: kutu(0, 0, .002, w, d, .014, m or HALI, .004)
    if not yuv:
        for s in (-1, 1): kutu(0, s * (d / 2 - .07), .016, w - .1, .02, .002, JUT if m is not JUT else KETEN, 0)
def konsol(w=1.4, d=.4, tv=False):
    kutu(0, 0, .12, w, d, .42, MESE, .01); kutu(-w * .3, 0, .54, .2, .15, .04, KITAP[3], .003); silindir(w * .33, 0, .54, .07, .16, SAKSIB)
    if tv: kutu(0, .06, .56, min(w - .2, 1.2), .04, .5, SIYAH, .006)
def sifonyer(): kutu(0, 0, 0, 1., .45, .85, MESE, .01); silindir(-.3, 0, .85, .07, .14, SAKSIB); kutu(.2, 0, .85, .28, .18, .03, KITAP[1], .003); silindir(.32, .05, .85, .05, .1, HARDAL)
def calisma(w=1.3, d=.62, san=True):
    kutu(0, 0, .7, w, d, .035, MESE, .012); kutu(-.02, -.04, .735, .34, .23, .012, METAL, .005); kutu(-.02, .1, .735, .34, .012, .2, SIYAH, .003); silindir(w / 2 - .17, .12, .735, .07, .02, SIYAH); silindir(w / 2 - .17, .12, .9, .09, .07, HARDAL, ust=.6); kutu(-w / 2 + .18, .06, .735, .18, .24, .04, KITAP[2], .003)
    if san: alt(sandalye, 0, -d / 2 - .1, 180)
def portmanto(w):
    kutu(0, 0, 0, w * .34, .42, 1.04, YOSUN, .006); kutu(w * .34, 0, 0, w * .32, .42, 1.04, YOSUN, .006); kutu(-w * .34, 0, 0, w * .32, .42, .46, MESE, .008); kutu(-w * .34, .19, .46, w * .32, .03, .58, MESE, .003)
    kutu(-w * .34, -.02, .46, w * .29, .34, .05, GRIA, .02); kutu(w * .17, 0, 1.04, .008, .4, .003, SIYAH, 0); kutu(0, -.2, 1.04, w * .33, .01, .004, SIYAH, 0); kutu(w * .34, -.2, 1.04, w * .31, .01, .004, SIYAH, 0)
    for i in range(3): kutu(-w * .34 + (i - 1) * .13, .11, .62, .07, .16, .38, (GRI, HARDAL, YOSUNK)[i], .03)
def ada(w, d): kutu(0, 0, 0, w - .1, d - .2, .86, MESE, .006); kutu(0, 0, .86, w, d, .04, TAS, .01); silindir(-.3, .05, .9, .15, .06, SAKSIB, ust=1.3); [yumusak(-.3 + a, .05 + b, .92, .08, .08, .08, HARDAL, 1) for a, b in ((-.05, 0), (.05, .03), (0, -.05))]; kutu(.4, 0, .9, .36, .24, .02, KOYUM, .008)
def bistro(n=2, w=.65): masa(w, w, yuv=True); [alt(sandalye, math.sin(a) * (w / 2 + .17), math.cos(a) * (w / 2 + .17), math.degrees(a)) for a in ([math.pi / 2, -math.pi / 2] if n == 2 else [math.pi / 4 + i * math.pi / 2 for i in range(n)])]
def puf(): yumusak(0, 0, 0, .78, .78, .5, GRIA, 1)
def oyuncak(): kutu(0, 0, 0, .95, .32, .5, MESE, .01); [kutu(-.35 + i * .17, 0, .5, .1, .14, .1, KITAP[i], .01) for i in range(5)]
def tabureahsap(): kutu(0, 0, 0, .34, .26, .42, MESE, .012); kutu(0, 0, .42, .28, .2, .05, YASTIK, .02)
def ahsapkoltuk(): kutu(0, 0, .25, .68, .7, .06, MESE, .02); kutu(0, -.03, .31, .56, .58, .12, KETEN, .05, 5); kutu(0, .3, .3, .58, .14, .45, KETEN, .06, 5); [kutu(s * .32, 0, .3, .07, .7, .26, MESE, .02) for s in (-1, 1)]; yumusak(0, .15, .44, .38, .15, .3, HARDAL)

def alt(fn, x, y, don=0, *a, **k):
    global M; eski = M; M = M @ Matrix.Translation((x, y, 0)) @ Matrix.Rotation(-math.radians(don), 4, 'Z'); fn(*a, **k); M = eski
def koy(fn, x, y, don=0, *a, **k): alt(fn, x, -y, don, *a, **k)
def duvar(x0, y0, x1, y1, h=1.1, m=None): kutu((x0 + x1) / 2, -(y0 + y1) / 2, 0, abs(x1 - x0), abs(y1 - y0), h, SIVA, 0); kutu((x0 + x1) / 2, -(y0 + y1) / 2, h, abs(x1 - x0), abs(y1 - y0), .006, m or KESIT, 0)

# ---------- Gökçekoy'a özel: teras, havuz, merdiven, ağaç ----------
TERAS = mal('teras', '#D2C6B2', .6, 'karo', renk2='#C6B9A3'); HAVUZ = mal('havuz', '#3E9FAA', .06, 'tas', .35, renk2='#66BFC2'); KENAR = mal('kenar', '#EFE8DA', .5); CIM = mal('cim', '#8C9A63', 1, 'hali', renk2='#77864F')
ZEYTIN = [mal(f'zey{i}', c, .7) for i, c in enumerate(('#6F7D55', '#86926B', '#5C6A47'))]; BEGON = [mal(f'beg{i}', c, .7) for i, c in enumerate(('#B8306F', '#D0508A', '#6B7D48'))]; LAV = [mal(f'lav{i}', c, .8) for i, c in enumerate(('#7E74A8', '#9A90BE', '#76835A'))]
PORT = mal('portakal', '#DE8A2C', .5); SEMSIYE = mal('semsiye', '#E2D6C0', .9)
def yapraklar(r, h, renkler, n, boy=.16, taban=.6):
    bm = [bmesh.new() for _ in renkler]
    for i in range(n):
        a = random.uniform(0, 2 * math.pi); e = random.random() ** .55; z = h + (1 - e ** 2) * r * taban + random.uniform(-.05, .05); L = boy * random.uniform(.6, 1.2); g = L * .28; t = random.uniform(0, 2 * math.pi); c, s = math.cos(t), math.sin(t); q = r * e * (.9 + .06 * math.sin(a * 5 + h * 7) + .05 * math.sin(a * 8 + r * 9))
        b = bm[random.randrange(len(renkler)) if random.random() < .75 else 0]; v = [b.verts.new((math.cos(a) * q + c * u - s * w, math.sin(a) * q + s * u + c * w, z + k)) for u, w, k in ((-L / 2, 0, -.02), (0, g, .02), (L / 2, 0, -.03), (0, -g, .02))]; b.faces.new(v)
    for b, m in zip(bm, renkler): me = bpy.data.meshes.new('yp'); b.to_mesh(me); b.free(); ekle(me, m, False)
def zeytin(r=.9): silindir(0, 0, 0, .09, 1.1, KOYUM); yapraklar(r * .8, .85, ZEYTIN, int(900 * r * r)); yapraklar(r, 1., ZEYTIN, int(1500 * r * r))
def narenciye(r=.75):
    silindir(0, 0, 0, .07, .9, KOYUM); yapraklar(r, .8, YAP, int(1900 * r * r), .15)
    for i in range(16): a = random.uniform(0, 6.28); q = r * random.uniform(.15, .85); yumusak(math.cos(a) * q, math.sin(a) * q, 1. + (1 - (q / r) ** 2) * r * .6, .11, .11, .11, PORT, 1)
def begonvil(r=.42): silindir(0, 0, 0, .2, .4, SAKSI, ust=1.25); yapraklar(r, .5, BEGON, int(1700 * r * r), .11)
def lavanta(r=.3): yapraklar(r, .2, LAV, int(1500 * r * r), .1)
def kiler(w, d=.36):
    """Kiler rafı: kavanoz, sepet ve kutular"""
    kutu(0, 0, 0, w, d, .9, MESE, .006); x = -w / 2 + .14
    while x < w / 2 - .12:
        t = random.random()
        if t < .3: kutu(x + .07, 0, .9, .27, .26, .14, JUT, .03); x += .33
        elif t < .85: silindir(x, random.uniform(-.05, .05), .9, .055, .14, random.choice((SAKSIB, HARDAL, YOSUNK, CAM))); x += .15
        else: x += .12
def sezlong():
    kutu(0, 0, .18, .7, 1.95, .07, MESE, .015); kutu(0, -.28, .25, .62, 1.3, .1, KETEN, .04, 5); kutu(0, .66, .3, .62, .6, .1, KETEN, .04, 5); yumusak(0, .75, .38, .46, .24, .12, HARDAL)
def semsiye(r=1.05):
    silindir(0, 0, 0, .03, 2.2, MESE); bm = bmesh.new(); t = bm.verts.new((0, 0, 2.45)); h = [bm.verts.new((r * math.cos(math.pi / 4 * i + .39), r * math.sin(math.pi / 4 * i + .39), 2.05)) for i in range(8)]
    for i in range(8): bm.faces.new((t, h[i], h[(i + 1) % 8]))
    me = bpy.data.meshes.new('se'); bm.to_mesh(me); bm.free(); ekle(me, SEMSIYE, False)
def merdiven(x0, x1, yukari):
    """U merdiven: x0-x1 arası 2,2 m, derinlik 2,6 m; sahanlık arka duvarda"""
    g = (x1 - x0 - .08) / 2; n = 7; dy = 1.6 / n
    kutu((x0 + x1) / 2, -.5, 0, x1 - x0, 1., 1. if yukari else .02, MESE, .004)
    for k, xc in ((0, x0 + g / 2), (1, x1 - g / 2)):
        for i in range(n):
            y = 2.6 - dy * (i + .5); h = (.12 * (i + 1)) if k == 0 else 1.06; 
            if not yukari: h = .02 + .12 * (n - i) if k == 0 else .02
            kutu(xc, -y, 0, g, dy - .012, h, MESE if (i + k) % 2 else KOYUM, .004)
    kutu((x0 + x1) / 2, -1.8, 0, .05, 1.6, 1.09, SIVA, .004)
    xo = x0 + g / 2; kutu(xo, -1.75, 1.095, .035, 1., .006, SIYAH, 0); s = 1 if yukari else -1; bm = bmesh.new(); yy = -1.75 + s * .62; bm.faces.new([bm.verts.new(v) for v in ((xo - .13, yy - s * .16, 1.1), (xo + .13, yy - s * .16, 1.1), (xo, yy + s * .1, 1.1))]); me = bpy.data.meshes.new('ok'); bm.to_mesh(me); bm.free(); ekle(me, SIYAH, False)

# ---------- kabuk ----------
D, I = .3, .12
exec(open(__file__.replace('kat_plani.py', 'kat_plani_esya.py'), encoding='utf-8').read())
Y = YAPI[(TIP, KAT)]
def boslukla(a, b, kes):
    p = a
    for k0, k1 in sorted(kes):
        if k1 <= a or k0 >= b: continue
        if k0 > p: yield p, k0
        p = max(p, k1)
    if b > p + .01: yield p, b
for ad, x, y, e, b in plan['odalar']:
    tas = any(t in ad for t in ('anyo', 'WC', 'Çamaşır', 'çamaşır', 'Mutfak', 'Kiler', 'Antre')); kutu(x + e / 2, -(y + b / 2), -.05, e, b, .05, KARO if tas else PARKE, 0)
# iç duvarlar: oda kenarlarının birleşimi, kapı ve geçit boşluklarıyla
yat, dik = {}, {}
for _, x, y, e, b in plan['odalar']:
    for yy in (y, y + b):
        if .01 < yy < BOY - .01: yat.setdefault(round(yy, 3), []).append((x, x + e))
    for xx in (x, x + e):
        if .01 < xx < EN - .01: dik.setdefault(round(xx, 3), []).append((y, y + b))
def birlestir(L):
    o = []
    for a, b in sorted(L):
        if o and a <= o[-1][1] + .001: o[-1][1] = max(o[-1][1], b)
        else: o.append([a, b])
    return o
KES = {}
for t in Y['kapi'] + Y.get('gecit', []): KES.setdefault((t[0], round(t[1], 3)), []).append((t[2], t[3]))
for y, L in yat.items():
    for a0, b0 in birlestir(L):
        for a, b in boslukla(a0, b0, KES.get(('y', y), [])): duvar(a - (I / 2 if a == a0 and a0 > .1 else 0), y - I / 2, b + (I / 2 if b == b0 and b0 < EN - .1 else 0), y + I / 2)
for x, L in dik.items():
    for a0, b0 in birlestir(L):
        for a, b in boslukla(a0, b0, KES.get(('x', x), [])): duvar(x - I / 2, a, x + I / 2, b, 1.104)
# dış duvar ve pencereler: (kenar, başlangıç, bitiş, boydan boya mı)
def dis(kenar, uzun):
    PN = [p for p in Y['pencere'] if p[0] == kenar]; g = [Y['giris']] if kenar == 'ust' and Y.get('giris') else []
    yat_ = kenar in ('ust', 'alt'); o0, o1 = {'ust': (-D, 0), 'alt': (BOY, BOY + D), 'sol': (-D, 0), 'sag': (EN, EN + D)}[kenar]; om = (o0 + o1) / 2
    R = lambda a, b, p0, p1: (a, p0, b, p1) if yat_ else (p0, a, p1, b)
    def kut(a, b, z, kal, h, m):
        c = (a + b) / 2; kutu(c, -om, z, b - a, kal, h, m, 0) if yat_ else kutu(om, -c, z, kal, b - a, h, m, 0)
    for a, b in boslukla(-D if yat_ else 0, uzun + (D if yat_ else 0), [(p[1], p[2]) for p in PN] + g): duvar(*R(a, b, o0, o1))
    for _, a, b, boy in PN:
        if not boy: duvar(*R(a, b, o0, o1), .7, KENAR)
        else: kut(a, b, -.045, D, .05, KENAR)
        z = .03 if boy else .7; n = max(2, round((b - a) / (1.5 if boy else 1.)))
        kut(a, b, z, .07, .03, SIYAH); kut(a, b, 1.08, .07, .03, SIYAH); kut(a, b, z, .02, 1.08 - z, CAM)
        for i in range(n + 1):
            t = a + (b - a) / n * i; kut(max(a, t - .025), min(b, t + .025), z, .08, 1.115 - z, SIYAH)
dis('ust', EN); dis('alt', EN); dis('sol', BOY); dis('sag', BOY)
def kapi(hx, hy, ax, ay, bx_, by_, g):
    """Menteşe (hx,hy); açık kanat a yönünde, kapalı kanat b yönünde"""
    kutu(hx + ax * g / 2 + bx_ * .02, -(hy + ay * g / 2 + by_ * .02), 0, abs(ax) * g or .045, abs(ay) * g or .045, 1.08, KOYUM, .003); N = 40; bm = bmesh.new(); r = []
    for i in range(N + 1):
        t = math.pi / 2 * i / N; r.append([bm.verts.new((hx + (ax * math.cos(t) + bx_ * math.sin(t)) * q, -(hy + (ay * math.cos(t) + by_ * math.sin(t)) * q), .03)) for q in (g - .012, g + .006)])
    for p, q in zip(r, r[1:]): bm.faces.new((p[0], p[1], q[1], q[0]))
    me = bpy.data.meshes.new('yay'); bm.to_mesh(me); bm.free(); ekle(me, KESIT, False)
for eks, c, a, b, mente, yon in Y['kapi']:
    h, k = (a, 1) if mente == 'a' else (b, -1)
    if eks == 'y': kapi(h, c, 0, yon, k, 0, b - a); kutu((a + b) / 2, -c, -.045, b - a, I, .05, MESE, 0)
    else: kapi(c, h, yon, 0, 0, k, b - a); kutu(c, -(a + b) / 2, -.045, I, b - a, .05, MESE, 0)
if Y.get('giris'):
    a, b = Y['giris']; kutu((a + b) / 2, D / 2, -.045, b - a, D, .05, KENAR, 0); kapi(a, 0, 0, 1, 1, 0, b - a); kutu((a + b) / 2, D + .5, -.09, b - a + .9, 1., .06, TERAS, .01)
# dış alan
zemin = 'Zemin' in KAT; ALT = max(y + d for _, x, y, w, d, t in plan['dis']); SAG = max([EN] + [x + w for _, x, y, w, d, t in plan['dis']])
hv = next((d for d in plan['dis'] if d[5] == 'havuz'), None)
if hv:
    _, hx, hy, hw, hd, _ = hv; tasma = 'onsuz' in hv[0]; ic = 0 if tasma else .22; alt_y = hy + hd + (.12 if tasma else .45)
    par = [(0, BOY + D, EN, hy)] + ([(0, hy, hx, hy + hd)] if hx > .1 else []) + [(hx + hw, hy, EN, hy + hd)] + [(0, hy + hd, EN, alt_y)]
    for x0, y0, x1, y1 in par: kutu((x0 + x1) / 2, -(y0 + y1) / 2, -.12, x1 - x0, y1 - y0, .1, TERAS if not (tasma and y0 >= hy + hd) else KENAR, 0)
    kutu(hx + hw / 2, -(hy + hd / 2), -.3, hw, hd, .12 if not tasma else .24, HAVUZ, 0)
    for x0, y0, x1, y1 in ((hx, hy, hx + hw, hy + .22), (hx, hy + .22, hx + .22, hy + hd - ic), (hx + hw - .22, hy + .22, hx + hw, hy + hd - ic)) + (() if tasma else ((hx, hy + hd - .22, hx + hw, hy + hd),)): kutu((x0 + x1) / 2, -(y0 + y1) / 2, -.2, x1 - x0, y1 - y0, .21, KENAR, .02)
    for i in range(3): kutu(hx + .5 + i * .32, -(hy + hd / 2), -.17, .3, hd - .5, .02 - i * .006, mal(f'basamak{i}', ('#8FCFCF', '#77C3C6', '#61B5BC')[i], .1), 0)
    ALT = max(ALT, alt_y)
else:
    _, bx, by, bw, bd, _ = plan['dis'][0]; kutu(bx + bw / 2, -(by + D + (bd - D) / 2), -.12, bw, bd - D, .1, TERAS, 0)
    for x0, y0, x1, y1 in ((bx, by + bd - .06, bx + bw, by + bd), (bx, by + D, bx + .06, by + bd), (bx + bw - .06, by + D, bx + bw, by + bd)):
        kutu((x0 + x1) / 2, -(y0 + y1) / 2, 0, x1 - x0, y1 - y0, .95, CAM, 0); kutu((x0 + x1) / 2, -(y0 + y1) / 2, .95, max(.06, x1 - x0), max(.06, y1 - y0), .04, MESE, .004)
for _, x, y, w, d, t in plan['dis']:
    if t == 'bahce': kutu(x + w / 2, -(y + d / 2), -.12, w, d, .11, CIM, .02)

def yataklik(x, y, don, w=1.6, **k):
    """Çift kişilik yatak ve iki komodin; x,y yatağın ortası"""
    koy(yatak, x, y, don, w, **k); a = math.radians(don)
    for s in (-1, 1):
        u, v = s * (w / 2 + .32), -.82; koy(komodin, x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a), don)
Y['dose']()

# ---------- ışık, kamera, çizim ----------
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, .985, .96, 1); bg.inputs[1].default_value = .9
g = bpy.data.lights.new('g', 'SUN'); g.energy = 2.3; g.angle = math.radians(7); g.color = (1, .94, .85); go = bpy.data.objects.new('g', g); go.rotation_euler = (math.radians(-21), math.radians(-19), 0); S.collection.objects.link(go)
VX, VY = -.45, -1.15 if Y.get('giris') else -.45; VW, VH = SAG + .45 - VX, ALT + .15 - VY
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(VW, VH); co = bpy.data.objects.new('c', c); co.location = (VX + VW / 2, -(VY + VH / 2), 20); S.collection.objects.link(co); S.camera = co
r = S.render; r.engine = 'CYCLES'; S.cycles.samples = ORNEK; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.max_bounces = 5; S.cycles.use_adaptive_sampling = True
r.film_transparent = True; r.resolution_x = round(VW * PX); r.resolution_y = round(VH * PX); r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
S.view_settings.view_transform = 'Standard'; S.view_settings.exposure = -.12
r.filepath = os.path.abspath(CIKTI); bpy.ops.render.render(write_still=True); print('viewBox', round(VX, 3), round(VY, 3), round(VW, 3), round(VH, 3))
